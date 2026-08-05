import { StyleSheet, Text, View } from "react-native";
import { Bucket, colors } from "../theme";

function colorForScore(score: number): string {
  if (score >= 6.9) return colors.liked;
  if (score >= 3.4) return colors.fine;
  return colors.disliked;
}

export function ScoreBadge({ score, bucket, size = 40 }: { score: number; bucket?: Bucket; size?: number }) {
  const color = bucket ? { LIKED: colors.liked, FINE: colors.fine, DISLIKED: colors.disliked }[bucket] : colorForScore(score);

  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[styles.text, { fontSize: size * 0.36 }]}>{score.toFixed(1)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: "center", justifyContent: "center" },
  text: { color: "#fff", fontWeight: "800" },
});
