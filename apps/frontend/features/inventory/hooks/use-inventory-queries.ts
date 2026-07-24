'use client';

import { useQuery } from '@tanstack/react-query';

import type {
  IAssetCategoryListQuery,
  IAssetListQuery,
  IAssetTransferListQuery,
  IWarehouseListQuery,
} from '@jaryan/shared';

import { useAuthSession } from '@/features/auth/hooks/use-auth-session';
import { inventoryKeys } from '@/features/inventory/hooks/inventory-keys';
import { inventoryService } from '@/features/inventory/services/inventory.service';

export function useWarehouses(query: IWarehouseListQuery, isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: inventoryKeys.warehouseList(query),
    queryFn: () => inventoryService.listWarehouses(query),
    enabled: isSessionReady && isAuthenticated && isEnabled,
    placeholderData: (previousData) => previousData,
  });
}

export function useAssetCategories(query: IAssetCategoryListQuery, isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: inventoryKeys.categoryList(query),
    queryFn: () => inventoryService.listCategories(query),
    enabled: isSessionReady && isAuthenticated && isEnabled,
    placeholderData: (previousData) => previousData,
  });
}

export function useAssets(query: IAssetListQuery, isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: inventoryKeys.assetList(query),
    queryFn: () => inventoryService.listAssets(query),
    enabled: isSessionReady && isAuthenticated && isEnabled,
    placeholderData: (previousData) => previousData,
  });
}

export function useAsset(id: string | null) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: inventoryKeys.assetDetail(id ?? ''),
    queryFn: () => inventoryService.getAssetById(id ?? ''),
    enabled: isSessionReady && isAuthenticated && Boolean(id),
  });
}

export function useAssetTransfers(query: IAssetTransferListQuery, isEnabled = true) {
  const { isSessionReady, isAuthenticated } = useAuthSession();

  return useQuery({
    queryKey: inventoryKeys.transfers(query),
    queryFn: () => inventoryService.listTransfers(query),
    enabled: isSessionReady && isAuthenticated && isEnabled,
    placeholderData: (previousData) => previousData,
  });
}
