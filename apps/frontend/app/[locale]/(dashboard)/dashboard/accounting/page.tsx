import { EmptyState } from '@/components/ui/empty-state';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IDashboardAccountingPageProps {
  readonly params: Promise<{ locale: string }>;
}

export default async function DashboardAccountingPage({ params }: IDashboardAccountingPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);
  const t = (key: string) => translate(dictionary, key);

  return (
    <div>
      <h1 className="text-2xl font-bold">{t('dashboard.accountingPageTitle')}</h1>
      <p className="mt-1 text-muted-foreground">{t('dashboard.accountingPageSubtitle')}</p>
      <EmptyState
        title={t('dashboard.accountingEmptyTitle')}
        description={t('dashboard.accountingEmptyDescription')}
      />
    </div>
  );
}
