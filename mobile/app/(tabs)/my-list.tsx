import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ActivityIndicator, SectionList, StyleSheet, Text, View } from "react-native";
import { api } from "../../src/api/client";
import { Bucket, RankedLists } from "../../src/api/types";
import { EmptyState } from "../../src/components/EmptyState";
import { RestaurantRow } from "../../src/components/RestaurantRow";
import { ScoreBadge } from "../../src/components/ScoreBadge";
import { bucketColors, bucketLabels, colors, spacing } from "../../src/theme";

const BUCKETS: Bucket[] = ["LIKED", "FINE", "DISLIKED"];

export default function MyList() {
  const [lists, setLists] = useState<RankedLists | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      setLoading(true);
      api
        .myRankings()
        .then(({ lists: data }) => !cancelled && setLists(data))
        .finally(() => !cancelled && setLoading(false));
      return () => {
        cancelled = true;
      };
    }, [])
  );

  if (loading || !lists) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const sections = BUCKETS.filter((b) => lists[b].length > 0).map((bucket) => ({
    bucket,
    title: bucketLabels[bucket],
    data: lists[bucket],
  }));

  if (sections.length === 0) {
    return <EmptyState emoji="📋" title="You haven't ranked anything yet" subtitle="Head to Search to add the first place." />;
  }

  return (
    <SectionList
      style={styles.container}
      contentContainerStyle={{ paddingVertical: spacing.md }}
      sections={sections}
      keyExtractor={(item) => item.id}
      renderSectionHeader={({ section }) => (
        <View style={styles.sectionHeader}>
          <View style={[styles.dot, { backgroundColor: bucketColors[section.bucket] }]} />
          <Text style={styles.sectionTitle}>
            {section.title} · {section.data.length}
          </Text>
        </View>
      )}
      renderItem={({ item, index }) => (
        <RestaurantRow restaurant={item.restaurant} rank={index + 1} rightSlot={<ScoreBadge score={item.score} bucket={item.bucket} />} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  sectionTitle: { fontWeight: "800", color: colors.text, fontSize: 15 },
});
