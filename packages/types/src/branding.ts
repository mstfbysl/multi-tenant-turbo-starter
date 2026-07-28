import { z } from "zod";

/** Default / demo club branding. */
export const DEFAULT_BRANDING = {
  primary: "#2563EB",
  primary_dark: "#1D4ED8",
  primary_light: "#DBEAFE",
  secondary: "#0F172A",
  club_name: "Demo Club",
  splash_bg: "#2563EB",
  logo_url: null,
  font_family: "inter",
  deep_link_domain: null,
  app_scheme: null,
  social: null,
  address: null,
  maps_url: null,
} as const;

const LOGO_MAX_LENGTH = 3_000_000;

export const BrandingFontFamilySchema = z.enum(["inter", "system", "roboto", "open-sans"]);
export type BrandingFontFamily = z.infer<typeof BrandingFontFamilySchema>;

export const BRANDING_FONT_OPTIONS: Record<
  BrandingFontFamily,
  { label: string; css: string; expo: string | null }
> = {
  inter: {
    label: "Inter",
    css: "'Inter', -apple-system, BlinkMacSystemFont, 'Roboto', system-ui, sans-serif",
    expo: "Inter",
  },
  system: {
    label: "System default",
    css: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Roboto', system-ui, sans-serif",
    expo: null,
  },
  roboto: {
    label: "Roboto",
    css: "'Roboto', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
    expo: "Roboto",
  },
  "open-sans": {
    label: "Open Sans",
    css: "'Open Sans', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
    expo: "OpenSans",
  },
};

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a hex color like #2563EB");
const socialUrl = z.string().url().max(2048);

export const SocialLinksSchema = z
  .object({
    instagram: socialUrl.nullable().optional(),
    facebook: socialUrl.nullable().optional(),
    x: socialUrl.nullable().optional(),
    tiktok: socialUrl.nullable().optional(),
    youtube: socialUrl.nullable().optional(),
    website: socialUrl.nullable().optional(),
  })
  .strict();

export type SocialLinks = z.infer<typeof SocialLinksSchema>;

export const BrandingConfigSchema = z
  .object({
    primary: hexColor.optional(),
    primary_dark: hexColor.optional(),
    primary_light: hexColor.optional(),
    secondary: hexColor.optional(),
    club_name: z.string().min(1).max(120).optional(),
    splash_bg: hexColor.optional(),
    logo_url: z.string().max(LOGO_MAX_LENGTH).nullable().optional(),
    font_family: BrandingFontFamilySchema.optional(),
    social: SocialLinksSchema.nullable().optional(),
    address: z.string().max(255).nullable().optional(),
    maps_url: z.string().url().max(2048).nullable().optional(),
    deep_link_domain: z
      .string()
      .min(3)
      .max(253)
      .regex(/^[a-z0-9]+([-.][a-z0-9]+)*\.[a-z]{2,}$/i, "Must be a valid domain")
      .nullable()
      .optional(),
    app_scheme: z
      .string()
      .min(2)
      .max(32)
      .regex(/^[a-z][a-z0-9+.-]*$/, "Lowercase scheme, e.g. democlub")
      .nullable()
      .optional(),
  })
  .strict();

export type BrandingConfig = z.infer<typeof BrandingConfigSchema>;

export const UpdateBrandingRequestSchema = BrandingConfigSchema.partial();
export type UpdateBrandingRequest = z.infer<typeof UpdateBrandingRequestSchema>;

export type BrandingTokens = {
  primary: string;
  primary_dark: string;
  primary_light: string;
  secondary: string;
  club_name: string;
  splash_bg: string;
  logo_url: string | null;
  font_family: BrandingFontFamily;
  deep_link_domain: string | null;
  app_scheme: string | null;
  social: SocialLinks;
  address: string | null;
  maps_url: string | null;
};

function normalizeFontFamily(value: unknown): BrandingFontFamily {
  const parsed = BrandingFontFamilySchema.safeParse(value);
  return parsed.success ? parsed.data : DEFAULT_BRANDING.font_family;
}

export function resolveBranding(
  config?: BrandingConfig | Record<string, unknown> | null,
  tenantName?: string,
): BrandingTokens {
  const c = config as BrandingConfig | undefined;

  return {
    primary: c?.primary ?? DEFAULT_BRANDING.primary,
    primary_dark: c?.primary_dark ?? DEFAULT_BRANDING.primary_dark,
    primary_light: c?.primary_light ?? DEFAULT_BRANDING.primary_light,
    secondary: c?.secondary ?? DEFAULT_BRANDING.secondary,
    club_name: c?.club_name ?? tenantName ?? DEFAULT_BRANDING.club_name,
    splash_bg: c?.splash_bg ?? c?.primary ?? DEFAULT_BRANDING.splash_bg,
    logo_url: c?.logo_url ?? null,
    font_family: normalizeFontFamily(c?.font_family),
    deep_link_domain: c?.deep_link_domain ?? null,
    app_scheme: c?.app_scheme ?? null,
    social: c?.social ?? {},
    address: c?.address ?? null,
    maps_url: c?.maps_url ?? null,
  };
}

export function mergeBrandingConfig(
  current: BrandingConfig | Record<string, unknown>,
  patch: UpdateBrandingRequest,
): BrandingConfig {
  const validatedPatch = UpdateBrandingRequestSchema.parse(patch);
  const merged = { ...current, ...validatedPatch };

  for (const key of [
    "logo_url",
    "deep_link_domain",
    "app_scheme",
    "social",
    "address",
    "maps_url",
  ] as const) {
    if (validatedPatch[key] === null) {
      merged[key] = null;
    }
  }

  return merged as BrandingConfig;
}

export function buildDefaultBrandingConfig(
  clubName: string,
  overrides?: BrandingConfig,
): BrandingConfig {
  return BrandingConfigSchema.parse({
    ...DEFAULT_BRANDING,
    club_name: clubName,
    ...overrides,
  });
}
