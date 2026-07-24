import { InventoryPage } from '@/features/inventory/components/inventory-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IDashboardInventoryPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: IDashboardInventoryPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardInventory.titlePage'),
  };
}

export default function DashboardInventoryPage() {
  return <InventoryPage />;
}
