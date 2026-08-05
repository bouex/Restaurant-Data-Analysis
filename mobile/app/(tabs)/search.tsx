import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { api } from "../../src/api/client";
import { Restaurant } from "../../src/api/types";
import { EmptyState } from "../../src/components/EmptyState";
import { RestaurantRow } from "../../src/components/RestaurantRow";
import { colors, radius, spacing } from "../../src/theme";

export default function Search() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const { restaurants } = await api.searchRestaurants({ query: trimmed });
        setResults(restaurants);
      } finally {
        setLoading(false);
        setSearched(true);
      }
    }, 350);
    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={colors.textFaint} />
        <TextInput
          style={styles.input}
          placeholder="Search restaurants, cafes, bars..."
          placeholderTextColor={colors.textFaint}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />
      </View>

      {loading && <ActivityIndicator style={{ marginTop: spacing.lg }} color={colors.primary} />}

      {!loading && searched && results.length === 0 && (
        <EmptyState emoji="🔎" title={`No matches for "${query}"`} subtitle="Try a different spelling, or add it below." />
      )}

      {!loading && !searched && (
        <EmptyState emoji="🍽️" title="Find a place" subtitle="Search by name to see if it's already on Lebanon Eats." />
      )}

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingVertical: spacing.sm }}
        renderItem={({ item }) => <RestaurantRow restaurant={item} />}
      />

      <TouchableOpacity
        style={styles.addButton}
        activeOpacity={0.8}
        onPress={() => router.push({ pathname: "/add-restaurant", params: { name: query } })}
      >
        <Ionicons name="add-circle" size={20} color={colors.primary} />
        <Text style={styles.addButtonText}>Can't find it? Add a new place</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    margin: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 16, color: colors.text },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  addButtonText: { color: colors.primary, fontWeight: "700" },
});
