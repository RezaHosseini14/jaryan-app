import { join } from 'path';

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { appConfig, jwtConfig, redisConfig } from './config/configuration';
import { encryptionConfig } from './config/encryption.config';
import { minioConfig } from './config/minio.config';
import { storageConfig } from './config/storage.config';
import { AuditLogsModule } from './features/audit-logs/audit-logs.module';
import { AuthModule } from './features/auth/auth.module';
import { DashboardModule } from './features/dashboard/dashboard.module';
import { EventsModule } from './features/events/events.module';
import { HealthModule } from './features/health/health.module';
import { InventoryModule } from './features/inventory/inventory.module';
import { MediaModule } from './features/media/media.module';
import { RolesModule } from './features/roles/roles.module';
import { UsersModule } from './features/users/users.module';

import { GlobalExceptionFilter } from './shared/filters/global-exception.filter';
import { EncryptionModule } from './shared/encryption/encryption.module';
import { JwtAuthGuard } from './shared/guards/jwt-auth.guard';
import { CaslGuard } from './shared/guards/casl.guard';
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor';
import { ResponseMappingInterceptor } from './shared/interceptors/response-mapping.interceptor';
import { PrismaModule } from './shared/prisma/prisma.module';
import { RedisModule } from './shared/redis/redis.module';

const isProduction = process.env.NODE_ENV === 'production';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        join(__dirname, '../.env'),
        join(process.cwd(), '.env'),
        join(process.cwd(), '../../.env'),
      ],
      load: [appConfig, jwtConfig, redisConfig, minioConfig, storageConfig, encryptionConfig],
    }),
    ThrottlerModule.forRoot({
      skipIf: () => !isProduction,
      throttlers: [
        {
          ttl: 60_000,
          limit: 100,
        },
      ],
    }),
    PrismaModule,
    RedisModule,
    EncryptionModule,
    AuthModule,
    AuditLogsModule,
    DashboardModule,
    EventsModule,
    InventoryModule,
    MediaModule,
    RolesModule,
    UsersModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: CaslGuard,
    },
    ...(isProduction
      ? [
          {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
          },
        ]
      : []),
    // EncryptionInterceptor intentionally unwired — re-enable with EncryptionMiddleware when needed.
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseMappingInterceptor,
    },
  ],
})
export class AppModule {}
