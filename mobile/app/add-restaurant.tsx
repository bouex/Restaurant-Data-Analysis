import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { api } from "../src/api/client";
import { Region } from "../src/api/types";
import { colors } from "../src/theme";

const REGIONS: Region[] = ["BEIRUT", "MOUNT_LEBANON", "NORTH", "SOUTH", "BEKAA"];

export default function AddRestaurant() {
  const router = useRouter();
  const params = useLocalSearchParams<{ name?: string }>();
  const [name, setName] = useState(params.name ?? "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [region, setRegion] = useState<Region>("BEIRUT");
  const [cuisines, setCuisines] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!name.trim() || !address.trim() || !city.trim()) {
      setError("Name, address, and city are required");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const { restaurant } = await api.createRestaurant({
        name: name.trim(),
        address: address.trim(),
        city: city.trim(),
        region,
        lat: 0,
        lng: 0,
        cuisineTags: cuisines
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
        priceLevel: null,
        phone: null,
      });
      router.replace(`/restaurant/${restaurant.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>Add a new place</Text>

      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Address" value={address} onChangeText={setAddress} />
      <TextInput style={styles.input} placeholder="City / area" value={city} onChangeText={setCity} />
      <TextInput style={styles.input} placeholder="Cuisine tags (comma separated)" value={cuisines} onChangeText={setCuisines} />

      <Text style={styles.label}>Region</Text>
      <View style={styles.regionRow}>
        {REGIONS.map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.regionChip, region === r && styles.regionChipActive]}
            onPress={() => setRegion(r)}
          >
            <Text style={[styles.regionText, region === r && styles.regionTextActive]}>{r.replace("_", " ")}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Add place</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: 22, fontWeight: "700", color: colors.text, marginBottom: 20 },
  label: { fontSize: 14, color: colors.textMuted, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    fontSize: 16,
  },
  regionRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 },
  regionChip: { borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
  regionChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  regionText: { color: colors.text },
  regionTextActive: { color: "#fff" },
  button: { backgroundColor: colors.primary, borderRadius: 10, padding: 16, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  error: { color: colors.disliked, marginBottom: 12, textAlign: "center" },
});
