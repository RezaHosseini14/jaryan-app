import { LoginForm } from '@/features/auth/components/login-form';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface ILoginPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ILoginPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'auth.loginTitle'),
  };
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <LoginForm />
    </div>
  );
}
