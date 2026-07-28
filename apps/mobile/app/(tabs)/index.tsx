import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ApiError, createBooking, listResources } from "../../src/lib/api";
import { useAuth } from "../../src/providers/AuthProvider";

export default function ResourcesScreen() {
  const { branding } = useAuth();
  const queryClient = useQueryClient();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["resources"],
    queryFn: listResources,
  });

  const book = useMutation({
    mutationFn: async (resourceId: string) => {
      const start = new Date();
      start.setMinutes(0, 0, 0);
      start.setHours(start.getHours() + 1);
      const end = new Date(start);
      end.setHours(end.getHours() + 1);
      return createBooking({
        resourceId,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
    },
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {error instanceof ApiError ? error.message : "Failed to load resources"}
        </Text>
        <Pressable onPress={() => void refetch()}>
          <Text style={{ color: branding.primary, fontWeight: "600" }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={data ?? []}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <Text style={styles.header}>Bookable resources for this club</Text>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.name}>{item.name}</Text>
          {item.description ? <Text style={styles.desc}>{item.description}</Text> : null}
          <Text style={styles.price}>{(item.basePrice / 100).toFixed(2)}</Text>
          <Pressable
            style={[styles.button, { backgroundColor: branding.primary }]}
            onPress={() => book.mutate(item.id)}
            disabled={book.isPending}
          >
            <Text style={styles.buttonText}>
              {book.isPending ? "Booking…" : "Book next hour"}
            </Text>
          </Pressable>
          {book.isError && book.variables === item.id ? (
            <Text style={styles.error}>
              {book.error instanceof ApiError ? book.error.message : "Booking failed"}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  list: { padding: 16, gap: 12 },
  header: { fontSize: 16, color: "#64748b", marginBottom: 8 },
  card: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  name: { fontSize: 18, fontWeight: "700" },
  desc: { color: "#64748b", marginTop: 4 },
  price: { marginTop: 8, fontWeight: "600" },
  button: {
    marginTop: 12,
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  error: { color: "#dc2626", marginTop: 8 },
});
