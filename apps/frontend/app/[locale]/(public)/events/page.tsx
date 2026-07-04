import { PublicEventsPage } from '@/features/events/components/public-events-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IEventsPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: IEventsPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'events.title'),
  };
}

export default function EventsPage() {
  return <PublicEventsPage />;
}
