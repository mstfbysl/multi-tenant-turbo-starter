import { Tabs } from "expo-router";
import { useAuth } from "../../src/providers/AuthProvider";

export default function TabsLayout() {
  const { branding } = useAuth();

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#fff" },
        headerTintColor: branding.secondary,
        tabBarActiveTintColor: branding.primary,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Resources" }} />
      <Tabs.Screen name="bookings" options={{ title: "My bookings" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
