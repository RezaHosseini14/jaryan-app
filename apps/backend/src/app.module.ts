import { join } from 'path';

import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { appConfig, jwtConfig, redisConfig } from './config/configuration';
import { encryptionConfig } from './config/encryption.config';
import { minioConfig } from './config/minio.config';
import { storageConfig } from './config/storage.config';
import { AuditLogsModule } from './features/audit-logs/audit-logs.module';
import { AuthModule } from './features/auth/auth.module';
import { EventsModule } from './features/events/events.module';
import { HealthModule } from './features/health/health.module';
import { InventoryModule } from './features/inventory/inventory.module';
import { MediaModule } from './features/media/media.module';
import { UsersModule } from './features/users/users.module';

import { GlobalExceptionFilter } from './shared/filters/global-exception.filter';
import { EncryptionMiddleware } from './shared/encryption/encryption.middleware';
import { EncryptionModule } from './shared/encryption/encryption.module';
import { EncryptionInterceptor } from './shared/encryption/encryption.interceptor';
import { JwtAuthGuard } from './shared/guards/jwt-auth.guard';
import { PermissionsGuard } from './shared/guards/permissions.guard';
import { RolesGuard } from './shared/guards/roles.guard';
import { OwnershipGuard } from './shared/guards/ownership.guard';
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor';
import { ResponseMappingInterceptor } from './shared/interceptors/response-mapping.interceptor';
import { PrismaModule } from './shared/prisma/prisma.module';
import { RedisModule } from './shared/redis/redis.module';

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
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    PrismaModule,
    RedisModule,
    EncryptionModule,
    AuthModule,
    AuditLogsModule,
    EventsModule,
    InventoryModule,
    MediaModule,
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
      useClass: PermissionsGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: OwnershipGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: EncryptionInterceptor,
    },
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
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(EncryptionMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
