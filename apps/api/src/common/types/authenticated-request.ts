import { Request } from "express";
import { Tenant } from "@prisma/client";
import { JwtPayload } from "@mts/types";

export interface AuthenticatedRequest extends Request {
  tenant: Tenant;
  user: JwtPayload;
}

export interface TenantRequest extends Request {
  tenant: Tenant;
}

export const TENANT_HEADER = "x-tenant-slug";
