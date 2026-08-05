import { ReactNode } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { Restaurant } from "../api/types";
import { Avatar } from "./Avatar";
import { colors, radius, shadow, spacing } from "../theme";

export function RestaurantRow({
  restaurant,
  rightSlot,
  rank,
}: {
  restaurant: Restaurant;
  rightSlot?: ReactNode;
  rank?: number;
}) {
  const router = useRouter();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.card}
      onPress={() => router.push(`/restaurant/${restaurant.id}`)}
    >
      {rank !== undefined && (
        <View style={styles.rankBadge}>
          <Text style={styles.rankText}>{rank}</Text>
        </View>
      )}
      <Avatar name={restaurant.name} photoUrl={restaurant.photoUrl} size={48} square />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {restaurant.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {restaurant.city}
          {restaurant.cuisineTags.length ? ` · ${restaurant.cuisineTags[0]}` : ""}
        </Text>
      </View>
      {rightSlot}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    gap: spacing.md,
    ...shadow.sm,
  },
  rankBadge: {
    width: 22,
    alignItems: "center",
  },
  rankText: { fontWeight: "800", color: colors.textFaint, fontSize: 15 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "700", color: colors.text },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
});
