import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { api } from "../../src/api/client";
import { Bucket, Restaurant, StartRankingResult } from "../../src/api/types";
import { bucketLabels, colors } from "../../src/theme";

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
        <Text style={styles.title}>How was {newRestaurant.name}?</Text>
        {BUCKETS.map((bucket) => (
          <TouchableOpacity key={bucket} style={styles.bucketButton} onPress={() => pickBucket(bucket)} disabled={submitting}>
            <Text style={styles.bucketText}>{bucketLabels[bucket]}</Text>
          </TouchableOpacity>
        ))}
        {submitting && <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />}
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  }

  if (session.done) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!compareRestaurant) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Which did you prefer?</Text>
      <View style={styles.compareRow}>
        <TouchableOpacity style={styles.compareCard} onPress={() => pickWinner("new")} disabled={submitting}>
          <Text style={styles.compareText}>{newRestaurant.name}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.compareCard} onPress={() => pickWinner("existing")} disabled={submitting}>
          <Text style={styles.compareText}>{compareRestaurant.name}</Text>
        </TouchableOpacity>
      </View>
      {submitting && <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, justifyContent: "center" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  title: { fontSize: 20, fontWeight: "700", color: colors.text, textAlign: "center", marginBottom: 24 },
  bucketButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 18,
    alignItems: "center",
    marginBottom: 12,
  },
  bucketText: { fontSize: 16, fontWeight: "600", color: colors.text },
  compareRow: { flexDirection: "row", gap: 12 },
  compareCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 140,
  },
  compareText: { fontSize: 17, fontWeight: "700", color: colors.text, textAlign: "center" },
  error: { color: colors.disliked, marginTop: 16, textAlign: "center" },
});
