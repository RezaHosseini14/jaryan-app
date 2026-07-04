export interface IAuditLogUser {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
}

export interface IAuditLog {
  readonly id: string;
  readonly action: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly userId: string | null;
  readonly changes: Record<string, unknown> | null;
  readonly ipAddress: string | null;
  readonly createdAt: string;
  readonly user: IAuditLogUser | null;
}

export interface IAuditLogListQuery {
  readonly page?: number;
  readonly limit?: number;
  readonly action?: string;
  readonly entityType?: string;
  readonly userId?: string;
  readonly search?: string;
  readonly from?: string;
  readonly to?: string;
}
