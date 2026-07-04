import { UserFormPage } from '@/features/users/components/user-form-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IEditUserPageProps {
  readonly params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: IEditUserPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardUsers.editTitle'),
  };
}

export default async function EditUserPage({ params }: IEditUserPageProps) {
  const { id } = await params;

  return <UserFormPage mode="edit" userId={id} />;
}
