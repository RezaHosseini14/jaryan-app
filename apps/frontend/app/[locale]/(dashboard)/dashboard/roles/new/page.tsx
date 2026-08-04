import { RoleFormPage } from '@/features/roles/components/role-form-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IDashboardNewRolePageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: IDashboardNewRolePageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardRoles.createTitle'),
  };
}

export default function DashboardNewRolePage() {
  return <RoleFormPage mode="create" />;
}
