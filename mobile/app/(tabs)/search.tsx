import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { api } from "../../src/api/client";
import { Restaurant } from "../../src/api/types";
import { RestaurantRow } from "../../src/components/RestaurantRow";
import { colors } from "../../src/theme";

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
      <TextInput
        style={styles.input}
        placeholder="Search restaurants, cafes, bars..."
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
      />

      {loading && <ActivityIndicator style={{ marginTop: 16 }} color={colors.primary} />}

      {!loading && searched && results.length === 0 && (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No matches for "{query}"</Text>
        </View>
      )}

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RestaurantRow restaurant={item} />}
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push({ pathname: "/add-restaurant", params: { name: query } })}
      >
        <Text style={styles.addButtonText}>+ Can't find it? Add a new place</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  input: {
    margin: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
  },
  empty: { alignItems: "center", marginTop: 24 },
  emptyText: { color: colors.textMuted },
  addButton: { padding: 16, alignItems: "center", borderTopWidth: 1, borderTopColor: colors.border },
  addButtonText: { color: colors.primary, fontWeight: "600" },
});
