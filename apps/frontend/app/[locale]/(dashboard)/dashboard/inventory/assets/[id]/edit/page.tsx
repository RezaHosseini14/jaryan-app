import { AssetFormPage } from '@/features/inventory/components/asset-form-page';
import { isLocale, type TLocale } from '@/lib/i18n/config';
import { getDictionary, translate } from '@/lib/i18n/get-dictionary';

interface IEditAssetPageProps {
  readonly params: Promise<{ locale: string; id: string }>;
}

export async function generateMetadata({ params }: IEditAssetPageProps) {
  const { locale: localeParam } = await params;
  const locale = (isLocale(localeParam) ? localeParam : 'fa') as TLocale;
  const dictionary = await getDictionary(locale);

  return {
    title: translate(dictionary, 'dashboardInventory.editAssetTitle'),
  };
}

export default async function EditAssetPage({ params }: IEditAssetPageProps) {
  const { id } = await params;

  return <AssetFormPage mode="edit" assetId={id} />;
}
