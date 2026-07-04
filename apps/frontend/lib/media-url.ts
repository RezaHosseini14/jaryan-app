const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export function resolveMediaContentUrl(mediaId: string): string {
  return `${API_URL.replace(/\/$/, '')}/media/${mediaId}/content`;
}

/** @deprecated Use resolveMediaContentUrl with media id instead. */
export function resolveMediaUrl(path: string): string {
  const mediaBaseUrl =
    process.env.NEXT_PUBLIC_MEDIA_URL ??
    API_URL.replace(/\/api\/v1\/?$/, '');

  return `${mediaBaseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}
