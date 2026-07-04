import { EmptyState } from '@/components/ui/empty-state';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IArticlesPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: IArticlesPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'articles.title'),
  };
}

export default async function ArticlesPage({ params }: IArticlesPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);
  const t = (key: string) => translate(dictionary, key);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">{t('articles.title')}</h1>
      <p className="mt-2 text-muted-foreground">{t('articles.subtitle')}</p>
      <EmptyState
        title={t('articles.emptyTitle')}
        description={t('articles.emptyDescription')}
      />
    </div>
  );
}
