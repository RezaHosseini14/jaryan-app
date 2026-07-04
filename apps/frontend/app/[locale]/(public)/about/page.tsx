import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IAboutPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: IAboutPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'about.title'),
  };
}

export default async function AboutPage({ params }: IAboutPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);
  const t = (key: string) => translate(dictionary, key);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">{t('about.title')}</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">{t('about.description')}</p>
    </div>
  );
}
