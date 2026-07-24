'use client';

import { useMutation } from '@tanstack/react-query';

import { mediaService } from '@/features/media/services/media.service';

export function useUploadMedia() {
  return useMutation({
    mutationFn: (file: File) => mediaService.uploadMedia(file),
  });
}
