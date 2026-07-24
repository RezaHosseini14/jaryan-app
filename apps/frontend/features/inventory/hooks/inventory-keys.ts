import type {
  IAssetCategoryListQuery,
  IAssetListQuery,
  IAssetTransferListQuery,
  IWarehouseListQuery,
} from '@jaryan/shared';

export const inventoryKeys = {
  all: ['inventory'] as const,
  warehouses: () => [...inventoryKeys.all, 'warehouses'] as const,
  warehouseList: (query: IWarehouseListQuery) =>
    [...inventoryKeys.warehouses(), 'list', query] as const,
  warehouseDetail: (id: string) => [...inventoryKeys.warehouses(), 'detail', id] as const,
  categories: () => [...inventoryKeys.all, 'categories'] as const,
  categoryList: (query: IAssetCategoryListQuery) =>
    [...inventoryKeys.categories(), 'list', query] as const,
  categoryDetail: (id: string) => [...inventoryKeys.categories(), 'detail', id] as const,
  assets: () => [...inventoryKeys.all, 'assets'] as const,
  assetList: (query: IAssetListQuery) => [...inventoryKeys.assets(), 'list', query] as const,
  assetDetail: (id: string) => [...inventoryKeys.assets(), 'detail', id] as const,
  transfers: (query: IAssetTransferListQuery) =>
    [...inventoryKeys.all, 'transfers', query] as const,
};
