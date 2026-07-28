import {
  AuthResponseSchema,
  BookingSchema,
  CreateBookingRequest,
  LoginRequest,
  MeResponseSchema,
  RegisterRequest,
  ResourceSchema,
  TenantSchema,
  type AuthResponse,
  type Booking,
  type MeResponse,
  type Resource,
  type Tenant,
} from "@mts/types";
import { z } from "zod";
import { getApiUrl, getDefaultClubSlug } from "./api-config";
import { getStoredTenantSlug, getStoredToken } from "./auth-storage";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  /** Pass `false` to omit the tenant header (public tenant-less routes). */
  tenantSlug?: string | false;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  if (options.tenantSlug !== false) {
    const tenantSlug =
      options.tenantSlug ?? getStoredTenantSlug() ?? getDefaultClubSlug();
    if (tenantSlug) {
      headers["x-tenant-slug"] = tenantSlug;
    }
  }

  const response = await fetch(`${getApiUrl()}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof data?.message === "string"
        ? data.message
        : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export async function fetchTenant(slug: string): Promise<Tenant> {
  return TenantSchema.parse(await request(`/tenants/${slug}`, { tenantSlug: false }));
}

export async function login(body: LoginRequest, tenantSlug: string): Promise<AuthResponse> {
  return AuthResponseSchema.parse(
    await request("/auth/login", { method: "POST", body, tenantSlug }),
  );
}

export async function register(
  body: RegisterRequest,
  tenantSlug: string,
): Promise<AuthResponse> {
  return AuthResponseSchema.parse(
    await request("/auth/register", { method: "POST", body, tenantSlug }),
  );
}

export async function getMe(): Promise<MeResponse> {
  return MeResponseSchema.parse(
    await request("/auth/me", { token: getStoredToken() }),
  );
}

export async function listResources(): Promise<Resource[]> {
  return z.array(ResourceSchema).parse(await request("/resources"));
}

export async function listMyBookings(): Promise<Booking[]> {
  return z
    .array(BookingSchema)
    .parse(await request("/bookings?scope=mine", { token: getStoredToken() }));
}

export async function createBooking(body: CreateBookingRequest): Promise<Booking> {
  return BookingSchema.parse(
    await request("/bookings", {
      method: "POST",
      body,
      token: getStoredToken(),
    }),
  );
}
