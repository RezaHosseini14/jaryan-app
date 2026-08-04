import { RoleFormPage } from '@/features/roles/components/role-form-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IDashboardEditRolePageProps {
  readonly params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: IDashboardEditRolePageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardRoles.editTitle'),
  };
}

export default async function DashboardEditRolePage({ params }: IDashboardEditRolePageProps) {
  const { id } = await params;

  return <RoleFormPage mode="edit" roleId={id} />;
}
