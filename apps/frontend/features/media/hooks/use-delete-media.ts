'use client';

import { useMutation } from '@tanstack/react-query';

import { mediaService } from '@/features/media/services/media.service';

export function useDeleteMedia() {
  return useMutation({
    mutationFn: (mediaId: string) => mediaService.deleteMedia(mediaId),
  });
}
