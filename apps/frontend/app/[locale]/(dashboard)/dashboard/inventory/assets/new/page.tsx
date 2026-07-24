import { AssetFormPage } from '@/features/inventory/components/asset-form-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface INewAssetPageProps {
  readonly params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: INewAssetPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardInventory.createAssetTitle'),
  };
}

export default function NewAssetPage() {
  return <AssetFormPage mode="create" />;
}
