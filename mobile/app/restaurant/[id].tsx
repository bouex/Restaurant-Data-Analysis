import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { api } from "../../src/api/client";
import { Bucket, Restaurant } from "../../src/api/types";
import { ScoreBadge } from "../../src/components/ScoreBadge";
import { bucketLabels, colors } from "../../src/theme";

interface Detail {
  restaurant: Restaurant;
  crowdScore: { average: number | null; count: number };
  myEntry: { score: number; bucket: Bucket } | null;
}

export default function RestaurantDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getRestaurant(id)
      .then((data) => !cancelled && setDetail(data as Detail))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading || !detail) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const { restaurant, crowdScore, myEntry } = detail;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.name}>{restaurant.name}</Text>
      <Text style={styles.address}>
        {restaurant.address}, {restaurant.city}
      </Text>
      {restaurant.cuisineTags.length > 0 && <Text style={styles.tags}>{restaurant.cuisineTags.join(" · ")}</Text>}

      <View style={styles.scoreRow}>
        <View style={styles.scoreBox}>
          <Text style={styles.scoreLabel}>Crowd score</Text>
          {crowdScore.average !== null ? (
            <>
              <ScoreBadge score={crowdScore.average} />
              <Text style={styles.raterCount}>{crowdScore.count} rater{crowdScore.count === 1 ? "" : "s"}</Text>
            </>
          ) : (
            <Text style={styles.raterCount}>Not ranked yet</Text>
          )}
        </View>

        {myEntry && (
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>Your score</Text>
            <ScoreBadge score={myEntry.score} bucket={myEntry.bucket} />
            <Text style={styles.raterCount}>{bucketLabels[myEntry.bucket]}</Text>
          </View>
        )}
      </View>

      {!myEntry && (
        <TouchableOpacity style={styles.button} onPress={() => router.push(`/rank/${restaurant.id}`)}>
          <Text style={styles.buttonText}>Rank it</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  name: { fontSize: 24, fontWeight: "700", color: colors.text },
  address: { fontSize: 14, color: colors.textMuted, marginTop: 6 },
  tags: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  scoreRow: { flexDirection: "row", gap: 24, marginTop: 24, marginBottom: 24 },
  scoreBox: { alignItems: "flex-start", gap: 6 },
  scoreLabel: { fontSize: 13, color: colors.textMuted },
  raterCount: { fontSize: 12, color: colors.textMuted },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
