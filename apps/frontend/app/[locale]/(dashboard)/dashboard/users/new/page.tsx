import { UserFormPage } from '@/features/users/components/user-form-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface ICreateUserPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ICreateUserPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardUsers.createTitle'),
  };
}

export default function CreateUserPage() {
  return <UserFormPage mode="create" />;
}
