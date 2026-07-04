import { EventFormPage } from '@/features/events/components/event-form-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface ICreateEventPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: ICreateEventPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardEvents.createTitle'),
  };
}

export default function CreateEventPage() {
  return <EventFormPage mode="create" />;
}
