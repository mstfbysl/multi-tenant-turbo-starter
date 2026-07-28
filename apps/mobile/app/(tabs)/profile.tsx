import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../../src/providers/AuthProvider";

export default function ProfileScreen() {
  const { user, tenantSlug, branding, logout } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={[styles.brand, { color: branding.primary }]}>{branding.club_name}</Text>
      <Text style={styles.label}>Signed in as</Text>
      <Text style={styles.value}>{user?.name ?? "—"}</Text>
      <Text style={styles.value}>{user?.email}</Text>
      <Text style={styles.label}>Role</Text>
      <Text style={styles.value}>{user?.role}</Text>
      <Text style={styles.label}>Tenant</Text>
      <Text style={styles.value}>{tenantSlug}</Text>
      <Pressable
        style={[styles.button, { backgroundColor: branding.primary }]}
        onPress={() => void logout()}
      >
        <Text style={styles.buttonText}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#fff" },
  brand: { fontSize: 24, fontWeight: "800", marginBottom: 24 },
  label: { color: "#64748b", marginTop: 16, fontSize: 13, fontWeight: "600" },
  value: { fontSize: 16, marginTop: 4 },
  button: {
    marginTop: 32,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "700" },
});
