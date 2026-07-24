export function normalizeSubmittedOriginalNames(
  value: string | ReadonlyArray<string> | undefined,
): string[] {
  if (!value) {
    return [];
  }

  if (typeof value === 'string') {
    return [value];
  }

  return [...value];
}

export function collectUploadedFiles(uploadedFiles?: {
  readonly file?: ReadonlyArray<Express.Multer.File>;
  readonly files?: ReadonlyArray<Express.Multer.File>;
}): ReadonlyArray<Express.Multer.File> {
  return [...(uploadedFiles?.files ?? []), ...(uploadedFiles?.file ?? [])];
}
