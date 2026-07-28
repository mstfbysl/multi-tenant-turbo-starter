import { z } from "zod";
import { BrandingConfigSchema } from "./branding";

export { BrandingConfigSchema } from "./branding";
export type { BrandingConfig } from "./branding";

export const TenantSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  brandingConfig: BrandingConfigSchema,
  requireBookingApproval: z.boolean().default(false),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Tenant = z.infer<typeof TenantSchema>;

export const OnboardTenantRequestSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(63)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
  name: z.string().min(2).max(120),
  brandingConfig: BrandingConfigSchema.optional(),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export type OnboardTenantRequest = z.infer<typeof OnboardTenantRequestSchema>;

export const CreateTenantRequestSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(63)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with hyphens"),
  name: z.string().min(2).max(120),
  brandingConfig: BrandingConfigSchema.optional(),
});

export type CreateTenantRequest = z.infer<typeof CreateTenantRequestSchema>;
