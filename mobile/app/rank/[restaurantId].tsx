import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { api } from "../../src/api/client";
import { Bucket, Restaurant, StartRankingResult } from "../../src/api/types";
import { Avatar } from "../../src/components/Avatar";
import { bucketColors, bucketEmoji, bucketLabels, colors, radius, shadow, spacing } from "../../src/theme";

const BUCKETS: Bucket[] = ["LIKED", "FINE", "DISLIKED"];

export default function RankFlow() {
  const { restaurantId } = useLocalSearchParams<{ restaurantId: string }>();
  const router = useRouter();

  const [newRestaurant, setNewRestaurant] = useState<Restaurant | null>(null);
  const [compareRestaurant, setCompareRestaurant] = useState<Restaurant | null>(null);
  const [session, setSession] = useState<StartRankingResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getRestaurant(restaurantId).then(({ restaurant }) => setNewRestaurant(restaurant));
  }, [restaurantId]);

  useEffect(() => {
    if (session && !session.done) {
      api.getRestaurant(session.compareRestaurantId).then(({ restaurant }) => setCompareRestaurant(restaurant));
    }
  }, [session]);

  useEffect(() => {
    if (session?.done) {
      router.replace(`/restaurant/${restaurantId}`);
    }
  }, [session]);

  async function pickBucket(bucket: Bucket) {
    setError(null);
    setSubmitting(true);
    try {
      const result = await api.startRanking({ restaurantId, bucket });
      setSession(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  async function pickWinner(winner: "new" | "existing") {
    if (!session || session.done) return;
    setError(null);
    setSubmitting(true);
    try {
      const result = await api.compareRanking({ sessionToken: session.sessionToken, winner });
      setSession(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (!newRestaurant) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>How was</Text>
        <Text style={styles.restaurantName}>{newRestaurant.name}?</Text>
        <View style={{ marginTop: spacing.xl }}>
          {BUCKETS.map((bucket) => (
            <TouchableOpacity
              key={bucket}
              style={styles.bucketButton}
              onPress={() => pickBucket(bucket)}
              disabled={submitting}
              activeOpacity={0.8}
            >
              <View style={[styles.bucketDot, { backgroundColor: bucketColors[bucket] }]}>
                <Text style={styles.bucketEmoji}>{bucketEmoji[bucket]}</Text>
              </View>
              <Text style={styles.bucketText}>{bucketLabels[bucket]}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {submitting && <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />}
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  }

  if (session.done || !compareRestaurant) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.compareTitle}>Which did you prefer?</Text>
      <View style={styles.compareRow}>
        <TouchableOpacity style={styles.compareCard} onPress={() => pickWinner("new")} disabled={submitting} activeOpacity={0.85}>
          <Avatar name={newRestaurant.name} photoUrl={newRestaurant.photoUrl} size={56} square />
          <Text style={styles.compareText} numberOfLines={2}>
            {newRestaurant.name}
          </Text>
        </TouchableOpacity>

        <View style={styles.vsBadge}>
          <Text style={styles.vsText}>VS</Text>
        </View>

        <TouchableOpacity style={styles.compareCard} onPress={() => pickWinner("existing")} disabled={submitting} activeOpacity={0.85}>
          <Avatar name={compareRestaurant.name} photoUrl={compareRestaurant.photoUrl} size={56} square />
          <Text style={styles.compareText} numberOfLines={2}>
            {compareRestaurant.name}
          </Text>
        </TouchableOpacity>
      </View>
      {submitting && <ActivityIndicator color={colors.primary} style={{ marginTop: spacing.lg }} />}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: spacing.xl, justifyContent: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  title: { fontSize: 20, fontWeight: "600", color: colors.textMuted, textAlign: "center" },
  restaurantName: { fontSize: 26, fontWeight: "800", color: colors.text, textAlign: "center", marginTop: 2 },
  bucketButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadow.sm,
  },
  bucketDot: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  bucketEmoji: { fontSize: 20 },
  bucketText: { fontSize: 16, fontWeight: "700", color: colors.text },
  compareTitle: { fontSize: 19, fontWeight: "800", color: colors.text, textAlign: "center", marginBottom: spacing.xl },
  compareRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  compareCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    minHeight: 160,
    ...shadow.sm,
  },
  compareText: { fontSize: 16, fontWeight: "700", color: colors.text, textAlign: "center" },
  vsBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  vsText: { fontSize: 11, fontWeight: "800", color: colors.primary },
  error: { color: colors.disliked, marginTop: spacing.lg, textAlign: "center" },
});
