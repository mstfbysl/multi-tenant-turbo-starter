import type { ConfigContext, ExpoConfig } from "expo/config";

const tenantSlug =
  process.env.TENANT_SLUG ?? process.env.EXPO_PUBLIC_DEFAULT_CLUB_SLUG ?? "demo";
const appName = process.env.TENANT_APP_NAME ?? "Club App";
const bundleId = process.env.TENANT_BUNDLE_ID ?? "com.example.clubkit";
const scheme = process.env.TENANT_APP_SCHEME ?? "clubkit";
const primaryColor = process.env.TENANT_PRIMARY ?? "#2563EB";
const splashBackground = process.env.TENANT_SPLASH_BG ?? primaryColor;
const iconBackground = process.env.TENANT_ICON_BG ?? splashBackground;
const easProjectSlug = process.env.EAS_PROJECT_SLUG ?? "multi-tenant-turbo-starter";
const easProjectId = process.env.EAS_PROJECT_ID ?? "00000000-0000-0000-0000-000000000000";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: appName,
  slug: easProjectSlug,
  version: "1.0.0",
  orientation: "portrait",
  scheme,
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  newArchEnabled: true,
  ios: {
    supportsTablet: false,
    bundleIdentifier: bundleId,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      NSAppTransportSecurity: {
        NSAllowsLocalNetworking: true,
      },
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: iconBackground,
    },
    package: bundleId,
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-build-properties",
      {
        android: {
          usesCleartextTraffic: true,
        },
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    tenantSlug,
    eas: {
      projectId: easProjectId,
    },
  },
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: splashBackground,
  },
});
