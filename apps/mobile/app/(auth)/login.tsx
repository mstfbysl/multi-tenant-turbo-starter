import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Link, Redirect } from "expo-router";
import { ApiError, login } from "../../src/lib/api";
import { useAuth } from "../../src/providers/AuthProvider";

export default function LoginScreen() {
  const { user, tenantSlug, branding, applySession } = useAuth();
  const [email, setEmail] = useState("member@example.com");
  const [password, setPassword] = useState("member1234");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Redirect href="/(tabs)" />;

  async function onSubmit() {
    setLoading(true);
    setError(null);
    try {
      const auth = await login({ email, password }, tenantSlug);
      await applySession(auth.accessToken, auth.tenant.slug);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.brand, { color: branding.primary }]}>{branding.club_name}</Text>
      <Text style={styles.title}>Member sign in</Text>
      <Text style={styles.sub}>Tenant: {tenantSlug}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
      />
      <TextInput
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
      />
      <Pressable
        style={[styles.button, { backgroundColor: branding.primary }]}
        onPress={() => void onSubmit()}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign in</Text>
        )}
      </Pressable>
      <Link href="/(auth)/register" style={styles.link}>
        Create an account
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  brand: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  title: { fontSize: 22, fontWeight: "700" },
  sub: { color: "#64748b", marginBottom: 20 },
  error: { color: "#dc2626", marginBottom: 12 },
  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  button: {
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 4,
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  link: { marginTop: 18, textAlign: "center", color: "#2563eb", fontWeight: "600" },
});
