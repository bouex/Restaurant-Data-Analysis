import { useState } from "react";
import { Link } from "expo-router";
import { KeyboardAvoidingView, Platform, StyleSheet, Text } from "react-native";
import { useAuth } from "../../src/auth/AuthContext";
import { Button } from "../../src/components/Button";
import { TextField } from "../../src/components/TextField";
import { colors, spacing } from "../../src/theme";

export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      await register({ name: name.trim(), username: username.trim(), email: email.trim(), password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Text style={styles.title}>Create your account</Text>
      <Text style={styles.subtitle}>Start building your list of Lebanon's best.</Text>

      <TextField placeholder="Name" value={name} onChangeText={setName} />
      <TextField placeholder="Username" autoCapitalize="none" value={username} onChangeText={setUsername} />
      <TextField placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextField placeholder="Password (min 8 characters)" secureTextEntry value={password} onChangeText={setPassword} />

      {error && <Text style={styles.error}>{error}</Text>}

      <Button label="Sign up" onPress={handleSubmit} loading={submitting} style={{ marginTop: spacing.xs }} />

      <Link href="/(auth)/login" style={styles.link}>
        <Text style={styles.linkText}>Already have an account? <Text style={styles.linkAccent}>Log in</Text></Text>
      </Link>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: spacing.xl, backgroundColor: colors.bg },
  title: { fontSize: 26, fontWeight: "800", color: colors.text, textAlign: "center" },
  subtitle: { fontSize: 14, color: colors.textMuted, textAlign: "center", marginTop: spacing.xs, marginBottom: spacing.xl },
  error: { color: colors.disliked, marginBottom: spacing.md, textAlign: "center", fontSize: 14 },
  link: { marginTop: spacing.xl },
  linkText: { textAlign: "center", color: colors.textMuted, fontSize: 14 },
  linkAccent: { color: colors.primary, fontWeight: "700" },
});
