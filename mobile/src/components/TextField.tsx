import { StyleSheet, TextInput, TextInputProps } from "react-native";
import { colors, radius, spacing } from "../theme";

export function TextField({ style, ...props }: TextInputProps) {
  return <TextInput placeholderTextColor={colors.textFaint} style={[styles.input, style]} {...props} />;
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 15,
    marginBottom: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
});
