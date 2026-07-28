import { z } from "zod";
import { RoleSchema } from "./role";
import { TenantSchema } from "./tenant";

export const UserNameSchema = z.string().trim().min(1).max(120);

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const RegisterRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: UserNameSchema,
});

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

export const AuthUserSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  email: z.string().email(),
  role: RoleSchema,
  tenantId: z.string(),
});

export type AuthUser = z.infer<typeof AuthUserSchema>;

export const AuthResponseSchema = z.object({
  accessToken: z.string(),
  user: AuthUserSchema,
  tenant: TenantSchema.pick({
    id: true,
    slug: true,
    name: true,
    brandingConfig: true,
  }),
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export const MeResponseSchema = z.object({
  user: AuthUserSchema,
  tenant: TenantSchema.pick({
    id: true,
    slug: true,
    name: true,
    brandingConfig: true,
  }),
});

export type MeResponse = z.infer<typeof MeResponseSchema>;

export const JwtPayloadSchema = z.object({
  sub: z.string(),
  email: z.string().email(),
  tenantId: z.string(),
  tenantSlug: z.string(),
  role: RoleSchema,
});

export type JwtPayload = z.infer<typeof JwtPayloadSchema>;
