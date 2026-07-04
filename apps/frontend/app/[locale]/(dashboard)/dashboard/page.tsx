import { DashboardOverviewPage } from '@/features/dashboard/components/dashboard-overview-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IDashboardPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: IDashboardPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboard.title'),
  };
}

export default function DashboardPage() {
  return <DashboardOverviewPage />;
}
