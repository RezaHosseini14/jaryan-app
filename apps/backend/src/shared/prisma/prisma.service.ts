import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';

const DATABASE_CONNECT_TIMEOUT_MS = 8_000;
const DATABASE_STARTUP_ATTEMPTS = 2;
const DATABASE_STARTUP_RETRY_DELAY_MS = 1_000;
const DATABASE_RECONNECT_INITIAL_DELAY_MS = 3_000;
const DATABASE_RECONNECT_MAX_DELAY_MS = 60_000;
const QUERY_RETRY_ATTEMPTS = 4;
const QUERY_RETRY_BASE_DELAY_MS = 500;
const TRANSIENT_PRISMA_CODES = new Set(['P1001', 'P1002', 'P1008', 'P1017', 'P2024']);

const TRANSIENT_MESSAGE_PATTERNS = [
  /server has closed the connection/i,
  /can't reach database server/i,
  /connection reset/i,
  /connection timed out/i,
  /connection refused/i,
  /econnreset/i,
  /econnrefused/i,
  /etimedout/i,
  /broken pipe/i,
  /socket hang up/i,
  /db_terminate/i,
  /too many connections/i,
  /timed out fetching a new connection/i,
  /engine is not yet connected/i,
  /response from the engine was empty/i,
] as const;

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'string') {
    return error;
  }

  return '';
}

function isTransientPrismaError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientInitializationError) {
    return true;
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    TRANSIENT_PRISMA_CODES.has(error.code)
  ) {
    return true;
  }

  if (error instanceof Prisma.PrismaClientUnknownRequestError) {
    return TRANSIENT_MESSAGE_PATTERNS.some((pattern) => pattern.test(error.message));
  }

  const message = getErrorMessage(error);
  return TRANSIENT_MESSAGE_PATTERNS.some((pattern) => pattern.test(message));
}

function buildDatasourceUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) {
    return undefined;
  }

  try {
    const url = new URL(rawUrl);

    if (!url.searchParams.has('connection_limit')) {
      url.searchParams.set('connection_limit', '5');
    }

    if (!url.searchParams.has('connect_timeout')) {
      url.searchParams.set('connect_timeout', '10');
    }

    if (!url.searchParams.has('pool_timeout')) {
      url.searchParams.set('pool_timeout', '20');
    }

    if (!url.searchParams.has('socket_timeout')) {
      url.searchParams.set('socket_timeout', '30');
    }

    return url.toString();
  } catch {
    return rawUrl;
  }
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const datasourceUrl = buildDatasourceUrl(process.env.DATABASE_URL);

    super(
      datasourceUrl
        ? {
            datasources: {
              db: {
                url: datasourceUrl,
              },
            },
          }
        : undefined,
    );

    const logger = this.logger;
    const baseClient = this;
    let isDestroyed = false;
    let isConnected = false;
    let reconnectDelayMs = DATABASE_RECONNECT_INITIAL_DELAY_MS;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let lastReconnectWarningAt = 0;
    let reconnectLock: Promise<boolean> | null = null;

    const connectWithTimeout = async (): Promise<void> => {
      await Promise.race([
        baseClient.$connect(),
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
    };

    const forceReconnect = async (): Promise<boolean> => {
      if (reconnectLock) {
        return reconnectLock;
      }

      reconnectLock = (async () => {
        try {
          try {
            await baseClient.$disconnect();
          } catch {
            // pool already dead
          }

          await connectWithTimeout();
          isConnected = true;
          reconnectDelayMs = DATABASE_RECONNECT_INITIAL_DELAY_MS;
          return true;
        } catch {
          isConnected = false;
          return false;
        } finally {
          reconnectLock = null;
        }
      })();

      return reconnectLock;
    };

    const tryConnect = async (attempts: number, isSilent = false): Promise<boolean> => {
      for (let attempt = 1; attempt <= attempts; attempt += 1) {
        if (isDestroyed) {
          return false;
        }

        const connected = await forceReconnect();
        if (connected) {
          if (attempt > 1 && !isSilent) {
            logger.log(`Database connected on attempt ${attempt}`);
          }
          return true;
        }

        if (!isSilent) {
          logger.warn(`Database connect attempt ${attempt}/${attempts} failed`);
        }

        if (attempt < attempts) {
          await delay(DATABASE_STARTUP_RETRY_DELAY_MS);
        }
      }

      return false;
    };

    const clearReconnectTimer = (): void => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const scheduleReconnect = (): void => {
      if (isDestroyed || isConnected || reconnectTimer) {
        return;
      }

      reconnectTimer = setTimeout(() => {
        reconnectTimer = null;
        void (async () => {
          if (isDestroyed || isConnected) {
            return;
          }

          const connected = await forceReconnect();
          if (connected) {
            logger.log('Database reconnected');
            return;
          }

          const now = Date.now();
          if (now - lastReconnectWarningAt >= 30_000) {
            lastReconnectWarningAt = now;
            logger.warn(
              'Database still unreachable — retrying in background. Check DATABASE_URL / firewall.',
            );
          }

          reconnectDelayMs = Math.min(
            Math.floor(reconnectDelayMs * 1.5),
            DATABASE_RECONNECT_MAX_DELAY_MS,
          );
          scheduleReconnect();
        })();
      }, reconnectDelayMs);
    };

    const extended = this.$extends({
      query: {
        $allOperations: async ({ args, query }) => {
          let lastError: unknown;

          for (let attempt = 1; attempt <= QUERY_RETRY_ATTEMPTS; attempt += 1) {
            try {
              if (reconnectLock) {
                await reconnectLock;
              }

              const result = await query(args);
              isConnected = true;
              return result;
            } catch (error) {
              lastError = error;

              if (!isTransientPrismaError(error)) {
                throw error;
              }

              isConnected = false;

              if (attempt === QUERY_RETRY_ATTEMPTS) {
                scheduleReconnect();
                throw error;
              }

              const message = getErrorMessage(error) || 'unknown database error';
              logger.warn(
                `Transient DB error on query (attempt ${attempt}/${QUERY_RETRY_ATTEMPTS}): ${message}`,
              );

              await delay(QUERY_RETRY_BASE_DELAY_MS * attempt);
              await forceReconnect();
            }
          }

          throw lastError;
        },
      },
    });

    Object.defineProperties(extended, {
      onModuleInit: {
        value: async () => {
          const connected = await tryConnect(DATABASE_STARTUP_ATTEMPTS);
          if (connected) {
            return;
          }

          logger.warn(
            'Database unreachable at startup — API will keep running and reconnect in background.',
          );
          scheduleReconnect();
        },
        configurable: true,
      },
      onModuleDestroy: {
        value: async () => {
          isDestroyed = true;
          clearReconnectTimer();
          await baseClient.$disconnect();
        },
        configurable: true,
      },
      logger: {
        value: logger,
        configurable: true,
      },
    });

    return extended as unknown as PrismaService;
  }

  async onModuleInit(): Promise<void> {
    // Bound on the extended client in the constructor.
  }

  async onModuleDestroy(): Promise<void> {
    // Bound on the extended client in the constructor.
  }
}

async function delay(ms: number): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}
