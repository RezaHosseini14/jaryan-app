export interface IPaginatedResponse<TItem> {
  readonly items: ReadonlyArray<TItem>;
  readonly page: number;
  readonly limit: number;
  readonly totalItems: number;
  readonly totalPages: number;
}
