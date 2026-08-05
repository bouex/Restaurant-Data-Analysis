import { useCallback, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { api } from "../../src/api/client";
import { ActivityEvent } from "../../src/api/types";
import { colors } from "../../src/theme";

function describe(event: ActivityEvent): string {
  if (event.type === "RANKED_RESTAURANT") {
    return `ranked ${event.restaurant?.name ?? "a restaurant"}`;
  }
  return `started following ${event.targetUser?.name ?? "someone"}`;
}

export default function Feed() {
  const router = useRouter();
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      api
        .feed()
        .then(({ events: data }) => !cancelled && setEvents(data))
        .finally(() => !cancelled && setLoading(false));
      return () => {
        cancelled = true;
      };
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (events.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>No activity yet.</Text>
        <Text style={styles.emptySubtext}>Follow people from their profile to see what they're ranking.</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={events}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.row}
          onPress={() => {
            if (item.type === "RANKED_RESTAURANT" && item.restaurant) {
              router.push(`/restaurant/${item.restaurant.id}`);
            } else {
              router.push(`/user/${item.actorId}`);
            }
          }}
        >
          <Text style={styles.text}>
            <Text style={styles.name} onPress={() => router.push(`/user/${item.actorId}`)}>
              {item.actor.name}
            </Text>{" "}
            {describe(item)}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: 20 },
  emptyText: { fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 6 },
  emptySubtext: { fontSize: 14, color: colors.textMuted, textAlign: "center" },
  row: { padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  text: { fontSize: 15, color: colors.text },
  name: { fontWeight: "700" },
});
