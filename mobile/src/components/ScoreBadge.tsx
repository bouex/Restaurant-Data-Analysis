import { StyleSheet, Text, View } from "react-native";
import { Bucket } from "../api/types";
import { bucketColors } from "../theme";

export function ScoreBadge({ score, bucket }: { score: number; bucket?: Bucket }) {
  const color = bucket ? bucketColors[bucket] : "#555";
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.text}>{score.toFixed(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, minWidth: 44, alignItems: "center" },
  text: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
