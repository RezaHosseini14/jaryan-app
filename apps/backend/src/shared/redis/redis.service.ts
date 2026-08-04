import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private client: Redis;
  private readonly redisUrl: string;
  private readonly logger = new Logger(RedisService.name);
  private connectLock: Promise<boolean> | null = null;

  constructor(private readonly configService: ConfigService) {
    this.redisUrl =
      this.configService.get<string>('redis.url') ??
      process.env.REDIS_URL ??
      'redis://localhost:6379';

    this.client = this.createClient();
  }

  getClient(): Redis {
    return this.client;
  }

  async ensureReady(): Promise<boolean> {
    if (this.client.status === 'ready') {
      return true;
    }

    if (this.connectLock) {
      return this.connectLock;
    }

    this.connectLock = this.connectOrRecreate();
    try {
      return await this.connectLock;
    } finally {
      this.connectLock = null;
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client.status === 'wait') {
      this.client.disconnect();
      return;
    }

    try {
      await this.client.quit();
    } catch {
      this.client.disconnect();
    }
  }

  private createClient(): Redis {
    const client = new Redis(this.redisUrl, {
      lazyConnect: true,
      connectTimeout: 2_000,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: (attempt) => (attempt > 5 ? null : Math.min(attempt * 200, 2_000)),
    });

    client.on('error', (error: Error) => {
      this.logger.warn(`Redis connection error: ${error.message}`);
    });

    return client;
  }

  private async connectOrRecreate(): Promise<boolean> {
    if (this.client.status === 'end' || this.client.status === 'close') {
      try {
        this.client.disconnect(false);
      } catch {
        // already closed
      }
      this.client = this.createClient();
    }

    if (this.client.status === 'ready') {
      return true;
    }

    try {
      if (this.client.status === 'wait') {
        await this.client.connect();
      } else if (this.client.status === 'connecting' || this.client.status === 'reconnecting') {
        await new Promise<void>((resolve, reject) => {
          const onReady = () => {
            cleanup();
            resolve();
          };
          const onError = (error: Error) => {
            cleanup();
            reject(error);
          };
          const cleanup = () => {
            this.client.off('ready', onReady);
            this.client.off('error', onError);
          };

          this.client.once('ready', onReady);
          this.client.once('error', onError);
        });
      }

      return this.client.status === 'ready';
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'unknown redis error';
      this.logger.warn(`Redis connect failed: ${message}`);
      return false;
    }
  }
}
