import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { api } from "../../src/api/client";
import { Bucket, Restaurant } from "../../src/api/types";
import { Avatar } from "../../src/components/Avatar";
import { Button } from "../../src/components/Button";
import { ScoreBadge } from "../../src/components/ScoreBadge";
import { bucketLabels, colors, radius, shadow, spacing } from "../../src/theme";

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
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <View style={styles.headerCard}>
        <Avatar name={restaurant.name} photoUrl={restaurant.photoUrl} size={72} square />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{restaurant.name}</Text>
          <Text style={styles.address}>
            {restaurant.address}, {restaurant.city}
          </Text>
          {restaurant.cuisineTags.length > 0 && <Text style={styles.tags}>{restaurant.cuisineTags.join(" · ")}</Text>}
        </View>
      </View>

      <View style={styles.scoreRow}>
        <View style={styles.scoreBox}>
          <Text style={styles.scoreLabel}>CROWD SCORE</Text>
          {crowdScore.average !== null ? (
            <>
              <ScoreBadge score={crowdScore.average} size={52} />
              <Text style={styles.raterCount}>
                {crowdScore.count} rater{crowdScore.count === 1 ? "" : "s"}
              </Text>
            </>
          ) : (
            <Text style={styles.raterCount}>Not ranked yet</Text>
          )}
        </View>

        {myEntry && (
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>YOUR SCORE</Text>
            <ScoreBadge score={myEntry.score} bucket={myEntry.bucket} size={52} />
            <Text style={styles.raterCount}>{bucketLabels[myEntry.bucket]}</Text>
          </View>
        )}
      </View>

      {!myEntry && <Button label="Rank it" onPress={() => router.push(`/rank/${restaurant.id}`)} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  headerCard: {
    flexDirection: "row",
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadow.sm,
  },
  name: { fontSize: 21, fontWeight: "800", color: colors.text },
  address: { fontSize: 13, color: colors.textMuted, marginTop: spacing.xs },
  tags: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  scoreRow: {
    flexDirection: "row",
    gap: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    ...shadow.sm,
  },
  scoreBox: { alignItems: "flex-start", gap: spacing.sm },
  scoreLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6, color: colors.textFaint },
  raterCount: { fontSize: 12, color: colors.textMuted },
});
