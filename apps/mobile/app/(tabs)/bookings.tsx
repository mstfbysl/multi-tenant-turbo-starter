import { useQuery } from "@tanstack/react-query";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { listMyBookings } from "../../src/lib/api";

export default function BookingsScreen() {
  const { data, isLoading } = useQuery({
    queryKey: ["bookings"],
    queryFn: listMyBookings,
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={data ?? []}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={<Text style={styles.empty}>No bookings yet.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.name}>{item.resource?.name ?? item.resourceId}</Text>
          <Text style={styles.meta}>
            {new Date(item.startTime).toLocaleString()} →{" "}
            {new Date(item.endTime).toLocaleTimeString()}
          </Text>
          <Text style={styles.status}>{item.status}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16 },
  empty: { color: "#64748b", textAlign: "center", marginTop: 40 },
  card: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  name: { fontSize: 17, fontWeight: "700" },
  meta: { color: "#64748b", marginTop: 6 },
  status: { marginTop: 8, fontWeight: "600", textTransform: "capitalize" },
});
