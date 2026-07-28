import {
  AuthResponseSchema,
  BookingSchema,
  LoginRequest,
  MeResponseSchema,
  OnboardTenantRequest,
  ResourceSchema,
  TenantSchema,
  UpdateBrandingRequest,
  CreateResourceRequest,
  type AuthResponse,
  type Booking,
  type MeResponse,
  type Resource,
  type Tenant,
} from "@mts/types";
import { z } from "zod";
import { getStoredTenantSlug, getStoredToken } from "./auth-storage";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  tenantSlug?: string | null;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  if (options.tenantSlug) {
    headers["x-tenant-slug"] = options.tenantSlug;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof data?.message === "string"
        ? data.message
        : Array.isArray(data?.message)
          ? data.message.join(", ")
          : `Request failed with status ${response.status}`;

    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

async function parse<S extends z.ZodTypeAny>(
  schema: S,
  data: unknown,
): Promise<z.infer<S>> {
  return schema.parse(data);
}

function session() {
  return {
    token: getStoredToken(),
    tenantSlug: getStoredTenantSlug(),
  };
}

export async function adminLogin(
  tenantSlug: string,
  body: LoginRequest,
): Promise<AuthResponse> {
  const data = await request("/auth/admin/login", {
    method: "POST",
    body,
    tenantSlug,
  });
  return parse(AuthResponseSchema, data);
}

export async function onboardTenant(body: OnboardTenantRequest): Promise<AuthResponse> {
  const data = await request("/tenants/onboard", { method: "POST", body });
  return parse(AuthResponseSchema, data);
}

export async function getMe(): Promise<MeResponse> {
  const { token, tenantSlug } = session();
  const data = await request("/auth/me", { token, tenantSlug });
  return parse(MeResponseSchema, data);
}

export async function getTenant(slug: string): Promise<Tenant> {
  const data = await request(`/tenants/${slug}`);
  return parse(TenantSchema, data);
}

export async function updateBranding(patch: UpdateBrandingRequest): Promise<Tenant> {
  const { token, tenantSlug } = session();
  const data = await request("/tenants/branding", {
    method: "PATCH",
    body: patch,
    token,
    tenantSlug,
  });
  return parse(TenantSchema, data);
}

export async function listResources(): Promise<Resource[]> {
  const { token, tenantSlug } = session();
  const data = await request("/resources", { token, tenantSlug });
  return parse(z.array(ResourceSchema), data);
}

export async function createResource(body: CreateResourceRequest): Promise<Resource> {
  const { token, tenantSlug } = session();
  const data = await request("/resources", {
    method: "POST",
    body,
    token,
    tenantSlug,
  });
  return parse(ResourceSchema, data);
}

export async function listBookings(): Promise<Booking[]> {
  const { token, tenantSlug } = session();
  const data = await request("/bookings?scope=tenant", { token, tenantSlug });
  return parse(z.array(BookingSchema), data);
}
