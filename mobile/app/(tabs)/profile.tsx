import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { api } from "../../src/api/client";
import { PublicUser } from "../../src/api/types";
import { colors } from "../../src/theme";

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
      <Text style={styles.name}>{user.name}</Text>
      <Text style={styles.username}>@{user.username}</Text>

      {stats && (
        <View style={styles.statsRow}>
          <Text style={styles.stat}>{stats.followerCount} followers</Text>
          <Text style={styles.stat}>{stats.followingCount} following</Text>
        </View>
      )}

      <Text style={styles.sectionLabel}>Find people</Text>
      <TextInput style={styles.input} placeholder="Search by name or username" value={query} onChangeText={setQuery} />

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.userRow} onPress={() => router.push(`/user/${item.id}`)}>
            <Text style={styles.userName}>{item.name}</Text>
            <Text style={styles.userUsername}>@{item.username}</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.logoutButton} onPress={logout}>
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  name: { fontSize: 22, fontWeight: "700", color: colors.text },
  username: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 20, marginTop: 12, marginBottom: 24 },
  stat: { fontSize: 14, color: colors.text },
  sectionLabel: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12, marginBottom: 12 },
  userRow: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  userName: { fontSize: 15, fontWeight: "600", color: colors.text },
  userUsername: { fontSize: 13, color: colors.textMuted },
  logoutButton: { marginTop: "auto", padding: 16, alignItems: "center" },
  logoutText: { color: colors.disliked, fontWeight: "600" },
});
