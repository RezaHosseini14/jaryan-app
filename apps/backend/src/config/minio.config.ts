import { registerAs } from '@nestjs/config';

export const minioConfig = registerAs('minio', () => ({
  endpoint: process.env.MINIO_ENDPOINT ?? 'localhost',
  port: parseInt(process.env.MINIO_PORT ?? '9000', 10),
  accessKey: process.env.MINIO_ACCESS_KEY ?? 'jaryan',
  secretKey: process.env.MINIO_SECRET_KEY ?? 'jaryan-secret-key',
  bucket: process.env.MINIO_BUCKET ?? 'jaryan-media',
  useSsl: process.env.MINIO_USE_SSL === 'true',
}));
