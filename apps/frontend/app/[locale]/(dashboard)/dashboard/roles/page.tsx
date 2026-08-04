import { RolesPage } from '@/features/roles/components/roles-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IDashboardRolesPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: IDashboardRolesPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardRoles.titlePage'),
  };
}

export default function DashboardRolesPage() {
  return <RolesPage />;
}
