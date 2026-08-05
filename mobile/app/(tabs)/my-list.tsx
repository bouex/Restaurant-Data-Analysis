import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ActivityIndicator, SectionList, StyleSheet, Text, View } from "react-native";
import { api } from "../../src/api/client";
import { Bucket, RankedLists } from "../../src/api/types";
import { RestaurantRow } from "../../src/components/RestaurantRow";
import { ScoreBadge } from "../../src/components/ScoreBadge";
import { bucketLabels, colors } from "../../src/theme";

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
    title: bucketLabels[bucket],
    data: lists[bucket],
  }));

  if (sections.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>You haven't ranked anything yet.</Text>
        <Text style={styles.emptySubtext}>Head to Search to add the first place.</Text>
      </View>
    );
  }

  return (
    <SectionList
      style={styles.container}
      sections={sections}
      keyExtractor={(item) => item.id}
      renderSectionHeader={({ section }) => (
        <Text style={styles.sectionHeader}>
          {section.title} ({section.data.length})
        </Text>
      )}
      renderItem={({ item, index }) => (
        <RestaurantRow restaurant={item.restaurant} rank={index + 1} rightSlot={<ScoreBadge score={item.score} bucket={item.bucket} />} />
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: 20 },
  emptyText: { fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 6 },
  emptySubtext: { fontSize: 14, color: colors.textMuted },
  sectionHeader: {
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontWeight: "700",
    color: colors.text,
  },
});
