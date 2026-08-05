import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { api } from "../../src/api/client";
import { PublicUser } from "../../src/api/types";
import { Avatar } from "../../src/components/Avatar";
import { TextField } from "../../src/components/TextField";
import { colors, radius, shadow, spacing } from "../../src/theme";

export default function Profile() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<{ followerCount: number; followingCount: number } | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PublicUser[]>([]);

  useEffect(() => {
    if (!user) return;
    api.getUser(user.id).then(({ followerCount, followingCount }) => setStats({ followerCount, followingCount }));
  }, [user]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const timeout = setTimeout(() => {
      api.searchUsers(trimmed).then(({ users }) => setResults(users.filter((u) => u.id !== user?.id)));
    }, 350);
    return () => clearTimeout(timeout);
  }, [query]);

  if (!user) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Avatar name={user.name} photoUrl={user.avatarUrl} size={64} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.username}>@{user.username}</Text>
          {stats && (
            <View style={styles.statsRow}>
              <Text style={styles.stat}>
                <Text style={styles.statNumber}>{stats.followerCount}</Text> followers
              </Text>
              <Text style={styles.stat}>
                <Text style={styles.statNumber}>{stats.followingCount}</Text> following
              </Text>
            </View>
          )}
        </View>
      </View>

      <Text style={styles.sectionLabel}>FIND PEOPLE</Text>
      <TextField placeholder="Search by name or username" value={query} onChangeText={setQuery} style={{ marginHorizontal: spacing.lg }} />

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: spacing.lg }}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.userRow} activeOpacity={0.8} onPress={() => router.push(`/user/${item.id}`)}>
            <Avatar name={item.name} photoUrl={item.avatarUrl} size={36} />
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.userUsername}>@{item.username}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.logoutButton} onPress={logout} activeOpacity={0.7}>
        <Ionicons name="log-out-outline" size={18} color={colors.disliked} />
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    margin: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    ...shadow.sm,
  },
  name: { fontSize: 19, fontWeight: "800", color: colors.text },
  username: { fontSize: 13, color: colors.textMuted, marginTop: 1 },
  statsRow: { flexDirection: "row", gap: spacing.lg, marginTop: spacing.sm },
  stat: { fontSize: 13, color: colors.textMuted },
  statNumber: { color: colors.text, fontWeight: "700" },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: colors.textFaint,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  userRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.sm },
  userName: { fontSize: 15, fontWeight: "700", color: colors.text },
  userUsername: { fontSize: 13, color: colors.textMuted },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    padding: spacing.lg,
  },
  logoutText: { color: colors.disliked, fontWeight: "700" },
});
