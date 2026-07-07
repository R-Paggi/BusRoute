import { useState } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../api/AuthContext";
import { colors, radius, spacing } from "../theme/tokens";
import Button from "../components/Button";

export default function AccountScreen() {
  const { user, login, register, logout } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("demo@busroute.com");
  const [password, setPassword] = useState("123456");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ padding: spacing.lg }}>
          <Text style={styles.title}>Olá, {user.name.split(" ")[0]}</Text>
          <Text style={styles.subtitle}>{user.email}</Text>
          <Button label="Sair da conta" variant="ghost" onPress={logout} style={{ marginTop: spacing.lg }} />
        </View>
      </SafeAreaView>
    );
  }

  async function handleSubmit() {
    setLoading(true);
    setError("");
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch {
      setError(
        mode === "login"
          ? "E-mail ou senha inválidos."
          : "Não foi possível criar a conta. O e-mail já pode estar em uso."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ padding: spacing.lg }}>
        <Text style={styles.title}>{mode === "login" ? "Entrar" : "Criar conta"}</Text>

        {mode === "register" && (
          <View style={styles.field}>
            <Text style={styles.label}>Nome</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} />
          </View>
        )}
        <View style={styles.field}>
          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Senha</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <Button
          label={loading ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}
          onPress={handleSubmit}
          loading={loading}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          label={mode === "login" ? "Não tenho conta ainda" : "Já tenho conta"}
          variant="ghost"
          onPress={() => setMode(mode === "login" ? "register" : "login")}
          style={{ marginTop: spacing.md }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: 22, fontWeight: "700", color: colors.ink, marginBottom: spacing.sm },
  subtitle: { color: colors.inkSoft, marginBottom: spacing.md },
  field: { marginBottom: spacing.md },
  label: { fontWeight: "600", color: colors.inkSoft, marginBottom: 6, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 12,
    fontSize: 15,
    backgroundColor: colors.surface,
  },
  error: { color: colors.error, marginTop: spacing.sm },
});
