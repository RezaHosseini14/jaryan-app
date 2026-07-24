import { normalizeMediaFilename } from '@jaryan/shared';

export function formatMediaDisplayName(originalName: string): string {
  return normalizeMediaFilename(originalName);
}
