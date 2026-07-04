import { EventFormPage } from '@/features/events/components/event-form-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IEditEventPageProps {
  readonly params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: IEditEventPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardEvents.editTitle'),
  };
}

export default async function EditEventPage({ params }: IEditEventPageProps) {
  const { id } = await params;

  return <EventFormPage mode="edit" eventId={id} />;
}
