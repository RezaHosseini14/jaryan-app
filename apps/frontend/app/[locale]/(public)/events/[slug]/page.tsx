import { PublicEventDetailPage } from '@/features/events/components/public-event-detail-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IPublicEventDetailRouteProps {
  readonly params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: IPublicEventDetailRouteProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'events.title'),
  };
}

export default async function PublicEventDetailRoute({
  params,
}: IPublicEventDetailRouteProps) {
  const { slug } = await params;

  return <PublicEventDetailPage slug={slug} />;
}
