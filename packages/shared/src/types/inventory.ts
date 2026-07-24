export type AssetStatus =
  | 'available'
  | 'borrowed'
  | 'damaged'
  | 'lost'
  | 'archived';

export type WarehouseSortField = 'createdAt' | 'updatedAt' | 'name' | 'code';

export type AssetCategorySortField = 'createdAt' | 'updatedAt' | 'name';

export type AssetSortField =
  | 'createdAt'
  | 'updatedAt'
  | 'name'
  | 'code'
  | 'status'
  | 'purchaseDate';

export interface IInventoryUserSummary {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
}

export interface IWarehouse {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly address: string | null;
  readonly description: string | null;
  readonly managerId: string | null;
  readonly manager: IInventoryUserSummary | null;
  readonly isActive: boolean;
  readonly assetCount?: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface IWarehouseListQuery {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly isActive?: boolean;
  readonly sortBy?: WarehouseSortField;
  readonly order?: 'asc' | 'desc';
}

export interface ICreateWarehouseInput {
  readonly name: string;
  readonly code: string;
  readonly address?: string | null;
  readonly description?: string | null;
  readonly managerId?: string | null;
  readonly isActive?: boolean;
}

export interface IUpdateWarehouseInput {
  readonly name?: string;
  readonly code?: string;
  readonly address?: string | null;
  readonly description?: string | null;
  readonly managerId?: string | null;
  readonly isActive?: boolean;
}

export interface IAssetCategory {
  readonly id: string;
  readonly name: string;
  readonly description: string | null;
  readonly assetCount?: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface IAssetCategoryListQuery {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly sortBy?: AssetCategorySortField;
  readonly order?: 'asc' | 'desc';
}

export interface ICreateAssetCategoryInput {
  readonly name: string;
  readonly description?: string | null;
}

export interface IUpdateAssetCategoryInput {
  readonly name?: string;
  readonly description?: string | null;
}

export interface IAssetCategorySummary {
  readonly id: string;
  readonly name: string;
}

export interface IWarehouseSummary {
  readonly id: string;
  readonly name: string;
  readonly code: string;
}

export interface IAsset {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly categoryId: string;
  readonly category: IAssetCategorySummary;
  readonly status: AssetStatus;
  readonly warehouseId: string;
  readonly warehouse: IWarehouseSummary;
  readonly responsibleUserId: string | null;
  readonly responsibleUser: IInventoryUserSummary | null;
  readonly photoId: string | null;
  readonly purchaseDate: string | null;
  readonly purchasePrice: string | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface IAssetListQuery {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly status?: AssetStatus;
  readonly warehouseId?: string;
  readonly categoryId?: string;
  readonly responsibleUserId?: string;
  readonly sortBy?: AssetSortField;
  readonly order?: 'asc' | 'desc';
}

export interface ICreateAssetInput {
  readonly code: string;
  readonly name: string;
  readonly categoryId: string;
  readonly status?: AssetStatus;
  readonly warehouseId: string;
  readonly responsibleUserId?: string | null;
  readonly photoId?: string | null;
  readonly purchaseDate?: string | null;
  readonly purchasePrice?: string | null;
}

export interface IUpdateAssetInput {
  readonly code?: string;
  readonly name?: string;
  readonly categoryId?: string;
  readonly status?: AssetStatus;
  readonly warehouseId?: string;
  readonly responsibleUserId?: string | null;
  readonly photoId?: string | null;
  readonly purchaseDate?: string | null;
  readonly purchasePrice?: string | null;
}

export interface IAssetTransfer {
  readonly id: string;
  readonly assetId: string;
  readonly fromWarehouseId: string;
  readonly fromWarehouse: IWarehouseSummary;
  readonly toWarehouseId: string;
  readonly toWarehouse: IWarehouseSummary;
  readonly transferredById: string;
  readonly transferredBy: IInventoryUserSummary;
  readonly reason: string | null;
  readonly transferredAt: string;
  readonly createdAt: string;
}

export interface ITransferAssetInput {
  readonly toWarehouseId: string;
  readonly reason?: string | null;
}

export interface IAssetTransferListQuery {
  readonly page?: number;
  readonly limit?: number;
  readonly assetId?: string;
  readonly warehouseId?: string;
}
