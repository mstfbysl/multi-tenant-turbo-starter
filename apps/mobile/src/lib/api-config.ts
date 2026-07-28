import Constants from "expo-constants";

export function getApiUrl(): string {
  return process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3001";
}

export function getDefaultClubSlug(): string {
  const extra = Constants.expoConfig?.extra as { tenantSlug?: string } | undefined;
  return (
    process.env.EXPO_PUBLIC_DEFAULT_CLUB_SLUG ??
    extra?.tenantSlug ??
    "demo"
  );
}
