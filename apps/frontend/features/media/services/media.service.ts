import type { IApiResponse, IMedia, IMediaUploadBatchData } from '@jaryan/shared';

import { apiClient } from '@/services/api-client';

export interface IUploadMediaBatchItemResult {
  readonly file: File;
  readonly media?: IMedia;
  readonly error?: unknown;
}

export interface IUploadMediaBatchResult {
  readonly results: ReadonlyArray<IUploadMediaBatchItemResult>;
  readonly succeeded: ReadonlyArray<IMedia>;
  readonly failedCount: number;
}

function buildUploadFormData(files: ReadonlyArray<File>): FormData {
  const formData = new FormData();

  for (const file of files) {
    formData.append('files', file);
    formData.append('originalNames', file.name);
  }

  return formData;
}

function mapUploadBatchResponse(
  files: ReadonlyArray<File>,
  data: IMediaUploadBatchData,
): IUploadMediaBatchResult {
  const results: IUploadMediaBatchItemResult[] = files.map((file, index) => {
    const item = data.items[index];

    if (item?.media) {
      return {
        file,
        media: item.media,
      };
    }

    return {
      file,
      error: new Error(item?.message ?? 'Upload failed'),
    };
  });

  return {
    results,
    succeeded: data.succeeded,
    failedCount: data.failures.length,
  };
}

export const mediaService = {
  async uploadMedia(file: File, onUploadProgress?: (progressPercent: number) => void): Promise<IMedia> {
    const batchResult = await this.uploadMediaBatch([file], onUploadProgress);
    const uploadedMedia = batchResult.succeeded[0];

    if (uploadedMedia) {
      return uploadedMedia;
    }

    const firstFailure = batchResult.results.find((item) => item.error !== undefined);
    throw firstFailure?.error ?? new Error('Upload failed');
  },

  async uploadMediaBatch(
    files: ReadonlyArray<File>,
    onUploadProgress?: (progressPercent: number) => void,
  ): Promise<IUploadMediaBatchResult> {
    if (files.length === 0) {
      return {
        results: [],
        succeeded: [],
        failedCount: 0,
      };
    }

    const formData = buildUploadFormData(files);

    const response = await apiClient.post<IApiResponse<IMediaUploadBatchData>>(
      '/media/upload',
      formData,
      {
        timeout: 0,
        onUploadProgress: (event) => {
          if (!onUploadProgress || !event.total) {
            return;
          }

          onUploadProgress(Math.round((event.loaded / event.total) * 100));
        },
      },
    );

    return mapUploadBatchResponse(files, response.data.data);
  },

  async deleteMedia(mediaId: string): Promise<void> {
    await apiClient.delete<IApiResponse<null>>(`/media/${mediaId}`);
  },
};
