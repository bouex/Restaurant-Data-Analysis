import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { api } from "../src/api/client";
import { Region } from "../src/api/types";
import { Button } from "../src/components/Button";
import { TextField } from "../src/components/TextField";
import { colors, radius, spacing } from "../src/theme";

const REGIONS: { value: Region; label: string }[] = [
  { value: "BEIRUT", label: "Beirut" },
  { value: "MOUNT_LEBANON", label: "Mount Lebanon" },
  { value: "NORTH", label: "North" },
  { value: "SOUTH", label: "South" },
  { value: "BEKAA", label: "Bekaa" },
];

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
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.xl }}>
      <Text style={styles.title}>Add a new place</Text>
      <Text style={styles.subtitle}>Help fill in the map for everyone else.</Text>

      <TextField placeholder="Name" value={name} onChangeText={setName} />
      <TextField placeholder="Address" value={address} onChangeText={setAddress} />
      <TextField placeholder="City / area" value={city} onChangeText={setCity} />
      <TextField placeholder="Cuisine tags (comma separated)" value={cuisines} onChangeText={setCuisines} />

      <Text style={styles.label}>REGION</Text>
      <View style={styles.regionRow}>
        {REGIONS.map((r) => (
          <TouchableOpacity
            key={r.value}
            style={[styles.regionChip, region === r.value && styles.regionChipActive]}
            onPress={() => setRegion(r.value)}
            activeOpacity={0.8}
          >
            <Text style={[styles.regionText, region === r.value && styles.regionTextActive]}>{r.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      <Button label="Add place" onPress={handleSubmit} loading={submitting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: 22, fontWeight: "800", color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: spacing.xs, marginBottom: spacing.xl },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: colors.textFaint,
    marginBottom: spacing.sm,
  },
  regionRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginBottom: spacing.xl },
  regionChip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  regionChipActive: { backgroundColor: colors.primary },
  regionText: { color: colors.text, fontWeight: "600", fontSize: 13 },
  regionTextActive: { color: "#fff" },
  error: { color: colors.disliked, marginBottom: spacing.md, textAlign: "center" },
});
