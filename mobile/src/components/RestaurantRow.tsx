import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { Restaurant } from "../api/types";
import { colors } from "../theme";

export function RestaurantRow({
  restaurant,
  rightSlot,
  rank,
}: {
  restaurant: Restaurant;
  rightSlot?: React.ReactNode;
  rank?: number;
}) {
  const router = useRouter();
  return (
    <TouchableOpacity style={styles.row} onPress={() => router.push(`/restaurant/${restaurant.id}`)}>
      {rank !== undefined && <Text style={styles.rank}>{rank}</Text>}
      <View style={styles.info}>
        <Text style={styles.name}>{restaurant.name}</Text>
        <Text style={styles.meta}>
          {restaurant.city}
          {restaurant.cuisineTags.length ? ` · ${restaurant.cuisineTags[0]}` : ""}
        </Text>
      </View>
      {rightSlot}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: 12,
  },
  rank: { width: 24, textAlign: "center", fontWeight: "700", color: colors.textMuted },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "600", color: colors.text },
  meta: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
});
