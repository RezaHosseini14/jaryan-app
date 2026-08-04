import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const DATABASE_CONNECT_TIMEOUT_MS = 10_000;

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit(): Promise<void> {
    try {
      await Promise.race([
        this.$connect(),
        new Promise<never>((_, reject) => {
          setTimeout(() => {
            reject(
              new Error(
                `Database connection timed out after ${DATABASE_CONNECT_TIMEOUT_MS}ms. Check DATABASE_URL / network.`,
              ),
            );
          }, DATABASE_CONNECT_TIMEOUT_MS);
        }),
      ]);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown database connection error';
      this.logger.error(message);
      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
