import { Image, StyleSheet, Text, View } from "react-native";
import { colors, radius } from "../theme";

const PALETTE = ["#C1440E", "#2F9E52", "#3D6FB4", "#C9890A", "#8B5CF6", "#D6483C"];

function colorFor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

export function Avatar({
  name,
  photoUrl,
  size = 44,
  square = false,
}: {
  name: string;
  photoUrl?: string | null;
  size?: number;
  square?: boolean;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const borderRadius = square ? radius.md : size / 2;

  if (photoUrl) {
    return (
      <Image
        source={{ uri: photoUrl }}
        style={{ width: size, height: size, borderRadius, backgroundColor: colors.surfaceMuted }}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius, backgroundColor: colorFor(name || "?") },
      ]}
    >
      <Text style={[styles.initial, { fontSize: size * 0.42 }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: "center", justifyContent: "center" },
  initial: { color: "#fff", fontWeight: "700" },
});
