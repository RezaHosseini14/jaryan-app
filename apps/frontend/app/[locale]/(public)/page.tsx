import Link from 'next/link';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';
import { withLocale } from '@/lib/i18n/paths';

interface IHomePageProps {
  readonly params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: IHomePageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);
  const t = (key: string) => translate(dictionary, key);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <section className="text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{t('home.title')}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          {t('home.subtitle')}
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            href={withLocale(locale, '/events')}
            className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover"
          >
            {t('home.browseEvents')}
          </Link>
          <Link
            href={withLocale(locale, '/articles')}
            className="inline-flex h-10 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-foreground hover:bg-accent-hover"
          >
            {t('home.readArticles')}
          </Link>
        </div>
      </section>

      <section className="mt-16 grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>{t('home.eventsTitle')}</CardTitle>
            <CardDescription>{t('home.eventsDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href={withLocale(locale, '/events')}
              className="inline-flex h-8 items-center justify-center rounded-md border border-border px-3 text-sm hover:bg-muted"
            >
              {t('home.viewEvents')}
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('home.articlesTitle')}</CardTitle>
            <CardDescription>{t('home.articlesDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href={withLocale(locale, '/articles')}
              className="inline-flex h-8 items-center justify-center rounded-md border border-border px-3 text-sm hover:bg-muted"
            >
              {t('home.viewArticles')}
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t('home.aboutTitle')}</CardTitle>
            <CardDescription>{t('home.aboutDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href={withLocale(locale, '/about')}
              className="inline-flex h-8 items-center justify-center rounded-md border border-border px-3 text-sm hover:bg-muted"
            >
              {t('home.learnMore')}
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
