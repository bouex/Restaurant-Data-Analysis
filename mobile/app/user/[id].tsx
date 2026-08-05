import { useCallback, useState } from "react";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, SectionList, StyleSheet, Text, View } from "react-native";
import { api } from "../../src/api/client";
import { Bucket, PublicUser, RankedLists } from "../../src/api/types";
import { Avatar } from "../../src/components/Avatar";
import { Button } from "../../src/components/Button";
import { EmptyState } from "../../src/components/EmptyState";
import { RestaurantRow } from "../../src/components/RestaurantRow";
import { ScoreBadge } from "../../src/components/ScoreBadge";
import { bucketColors, bucketLabels, colors, radius, shadow, spacing } from "../../src/theme";

const BUCKETS: Bucket[] = ["LIKED", "FINE", "DISLIKED"];

export default function UserProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [profile, setProfile] = useState<{ user: PublicUser; followerCount: number; followingCount: number; isFollowing: boolean } | null>(
    null
  );
  const [lists, setLists] = useState<RankedLists | null>(null);
  const [loading, setLoading] = useState(true);
  const [followBusy, setFollowBusy] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.getUser(id), api.userRankings(id)])
      .then(([userData, rankingsData]) => {
        setProfile(userData);
        setLists(rankingsData.lists);
      })
      .finally(() => setLoading(false));
  }, [id]);

  useFocusEffect(load);

  async function toggleFollow() {
    if (!profile) return;
    setFollowBusy(true);
    try {
      if (profile.isFollowing) {
        await api.unfollow(id);
      } else {
        await api.follow(id);
      }
      setProfile({ ...profile, isFollowing: !profile.isFollowing, followerCount: profile.followerCount + (profile.isFollowing ? -1 : 1) });
    } finally {
      setFollowBusy(false);
    }
  }

  if (loading || !profile || !lists) {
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

  return (
    <SectionList
      style={styles.container}
      contentContainerStyle={{ paddingBottom: spacing.xl }}
      sections={sections}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <Avatar name={profile.user.name} photoUrl={profile.user.avatarUrl} size={64} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{profile.user.name}</Text>
              <Text style={styles.username}>@{profile.user.username}</Text>
              <View style={styles.statsRow}>
                <Text style={styles.stat}>
                  <Text style={styles.statNumber}>{profile.followerCount}</Text> followers
                </Text>
                <Text style={styles.stat}>
                  <Text style={styles.statNumber}>{profile.followingCount}</Text> following
                </Text>
              </View>
            </View>
          </View>
          <Button
            label={profile.isFollowing ? "Following" : "Follow"}
            variant={profile.isFollowing ? "secondary" : "primary"}
            onPress={toggleFollow}
            loading={followBusy}
            style={{ marginTop: spacing.lg }}
          />
        </View>
      }
      ListEmptyComponent={<EmptyState emoji="🍽️" title="No rankings yet" />}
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
  header: {
    backgroundColor: colors.surface,
    margin: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    ...shadow.sm,
  },
  headerTop: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  name: { fontSize: 19, fontWeight: "800", color: colors.text },
  username: { fontSize: 13, color: colors.textMuted, marginTop: 1 },
  statsRow: { flexDirection: "row", gap: spacing.lg, marginTop: spacing.sm },
  stat: { fontSize: 13, color: colors.textMuted },
  statNumber: { color: colors.text, fontWeight: "700" },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  sectionTitle: { fontWeight: "800", color: colors.text, fontSize: 15 },
});
