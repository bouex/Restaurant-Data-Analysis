export const colors = {
  background: "#FFFFFF",
  surface: "#F5F3EF",
  border: "#E4E0D8",
  text: "#1C1B19",
  textMuted: "#77726A",
  primary: "#C1440E",
  liked: "#2E7D32",
  fine: "#B8860B",
  disliked: "#B3261E",
};

export const bucketColors: Record<"LIKED" | "FINE" | "DISLIKED", string> = {
  LIKED: colors.liked,
  FINE: colors.fine,
  DISLIKED: colors.disliked,
};

export const bucketLabels: Record<"LIKED" | "FINE" | "DISLIKED", string> = {
  LIKED: "Liked",
  FINE: "It was fine",
  DISLIKED: "Didn't like it",
};
