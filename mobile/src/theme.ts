export const colors = {
  bg: "#FAF7F2",
  surface: "#FFFFFF",
  surfaceMuted: "#F3EEE6",
  border: "#EBE4D8",
  text: "#201E1B",
  textMuted: "#8B8378",
  textFaint: "#B4AC9E",
  primary: "#C1440E",
  primaryDark: "#9E3609",
  primarySoft: "#FBEAE0",
  liked: "#2F9E52",
  likedSoft: "#E6F6EA",
  fine: "#C9890A",
  fineSoft: "#FCF1DC",
  disliked: "#D6483C",
  dislikedSoft: "#FBE7E5",
  overlay: "rgba(32, 30, 27, 0.45)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
};

export const shadow = {
  sm: {
    shadowColor: "#20140A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: "#20140A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;

export type Bucket = "LIKED" | "FINE" | "DISLIKED";

export const bucketColors: Record<Bucket, string> = {
  LIKED: colors.liked,
  FINE: colors.fine,
  DISLIKED: colors.disliked,
};

export const bucketSoftColors: Record<Bucket, string> = {
  LIKED: colors.likedSoft,
  FINE: colors.fineSoft,
  DISLIKED: colors.dislikedSoft,
};

export const bucketLabels: Record<Bucket, string> = {
  LIKED: "Liked it",
  FINE: "It was fine",
  DISLIKED: "Didn't like it",
};

export const bucketEmoji: Record<Bucket, string> = {
  LIKED: "😍",
  FINE: "🙂",
  DISLIKED: "😕",
};
