export interface IShareContent {
  readonly title: string;
  readonly text?: string;
  readonly url: string;
}

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function shareContent(content: IShareContent): Promise<ShareResult> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: content.title,
        text: content.text,
        url: content.url,
      });
      return 'shared';
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  if (!navigator.clipboard?.writeText) {
    return 'failed';
  }

  try {
    await navigator.clipboard.writeText(content.url);
    return 'copied';
  } catch {
    return 'failed';
  }
}
