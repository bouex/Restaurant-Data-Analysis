import { useCallback, useState } from "react";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, SectionList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { api } from "../../src/api/client";
import { Bucket, PublicUser, RankedLists } from "../../src/api/types";
import { RestaurantRow } from "../../src/components/RestaurantRow";
import { ScoreBadge } from "../../src/components/ScoreBadge";
import { bucketLabels, colors } from "../../src/theme";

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
    title: bucketLabels[bucket],
    data: lists[bucket],
  }));

  return (
    <SectionList
      style={styles.container}
      sections={sections}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.name}>{profile.user.name}</Text>
          <Text style={styles.username}>@{profile.user.username}</Text>
          <View style={styles.statsRow}>
            <Text style={styles.stat}>{profile.followerCount} followers</Text>
            <Text style={styles.stat}>{profile.followingCount} following</Text>
          </View>
          <TouchableOpacity style={[styles.followButton, profile.isFollowing && styles.followingButton]} onPress={toggleFollow} disabled={followBusy}>
            <Text style={[styles.followText, profile.isFollowing && styles.followingText]}>
              {profile.isFollowing ? "Following" : "Follow"}
            </Text>
          </TouchableOpacity>
        </View>
      }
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
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  header: { padding: 20 },
  name: { fontSize: 22, fontWeight: "700", color: colors.text },
  username: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 20, marginTop: 12, marginBottom: 16 },
  stat: { fontSize: 14, color: colors.text },
  followButton: { backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 10, alignItems: "center" },
  followingButton: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  followText: { color: "#fff", fontWeight: "600" },
  followingText: { color: colors.text },
  sectionHeader: {
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontWeight: "700",
    color: colors.text,
  },
});
