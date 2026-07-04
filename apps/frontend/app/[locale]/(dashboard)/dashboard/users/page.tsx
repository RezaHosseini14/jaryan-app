import { UsersPage } from '@/features/users/components/users-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IDashboardUsersPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: IDashboardUsersPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardUsers.titlePage'),
  };
}

export default function DashboardUsersPage() {
  return <UsersPage />;
}
