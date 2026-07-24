import type { MediaType } from './event';

export interface IMedia {
  readonly id: string;
  readonly filename: string;
  readonly originalName: string;
  readonly mimeType: string;
  readonly size: number;
  readonly extension: string;
  readonly path: string;
  readonly type: MediaType;
  readonly uploadedById: string;
  readonly duration: number | null;
  readonly width: number | null;
  readonly height: number | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface IMediaUploadFailure {
  readonly originalName: string;
  readonly message: string;
}

export interface IMediaUploadItemResult {
  readonly originalName: string;
  readonly media: IMedia | null;
  readonly message: string | null;
}

export interface IMediaUploadBatchData {
  readonly items: ReadonlyArray<IMediaUploadItemResult>;
  readonly succeeded: ReadonlyArray<IMedia>;
  readonly failures: ReadonlyArray<IMediaUploadFailure>;
}
