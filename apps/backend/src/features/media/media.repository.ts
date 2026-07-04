import { Injectable } from '@nestjs/common';
import type { Media, MediaType } from '@prisma/client';

import { PrismaService } from '@/shared/prisma/prisma.service';

export interface ICreateMediaRecordInput {
  readonly filename: string;
  readonly originalName: string;
  readonly mimeType: string;
  readonly size: number;
  readonly extension: string;
  readonly path: string;
  readonly type: MediaType;
  readonly uploadedById: string;
}

@Injectable()
export class MediaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: ICreateMediaRecordInput): Promise<Media> {
    return this.prisma.media.create({ data: input });
  }

  async findById(id: string): Promise<Media | null> {
    return this.prisma.media.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });
  }

  async findManyByIds(ids: ReadonlyArray<string>): Promise<ReadonlyArray<Media>> {
    if (ids.length === 0) {
      return [];
    }

    return this.prisma.media.findMany({
      where: {
        id: { in: [...ids] },
        deletedAt: null,
      },
    });
  }
}
