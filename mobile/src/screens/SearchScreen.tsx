import { useState } from "react";
import { View, Text, TextInput, StyleSheet, FlatList, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { apiRequest } from "../api/client";
import { colors, spacing, radius } from "../theme/tokens";
import Button from "../components/Button";
import LineCard from "../components/LineCard";
import { RootStackParamList } from "../navigation/RootNavigator";

interface Suggestion {
  lineId: string;
  code: string;
  name: string;
  agency: string;
  accessible: boolean;
  boardingStop: string;
  alightingStop: string;
  estimatedMinutes: number;
}

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function SearchScreen() {
  const navigation = useNavigation<Nav>();
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [results, setResults] = useState<Suggestion[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch() {
    if (!origin || !destination) return;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        origin,
        destination,
        ...(accessibleOnly ? { accessible: "true" } : {}),
      });
      const data = await apiRequest<{ suggestions: Suggestion[] }>(`/routes/search?${params}`);
      setResults(data.suggestions);
    } catch {
      setError("Não foi possível buscar rotas agora. Verifique a conexão com a API.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <FlatList
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View>
            <Text style={styles.eyebrow}>PARA ONDE VAMOS HOJE?</Text>
            <Text style={styles.title}>
              Encontre o ônibus certo, <Text style={styles.titleAccent}>sem adivinhação.</Text>
            </Text>

            <View style={styles.field}>
              <Text style={styles.label}>Origem</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Terminal Central"
                value={origin}
                onChangeText={setOrigin}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Destino</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Universidade Federal"
                value={destination}
                onChangeText={setDestination}
              />
            </View>
            <View style={styles.switchRow}>
              <Switch value={accessibleOnly} onValueChange={setAccessibleOnly} />
              <Text style={styles.switchLabel}>Somente veículos adaptados (PCD)</Text>
            </View>
            <Button label={loading ? "Buscando..." : "Buscar rotas"} onPress={handleSearch} loading={loading} />
            {error ? <Text style={styles.error}>{error}</Text> : null}

            {results !== null && (
              <Text style={styles.resultsTitle}>
                {results.length} {results.length === 1 ? "linha encontrada" : "linhas encontradas"}
              </Text>
            )}
            {results !== null && results.length === 0 && (
              <Text style={styles.empty}>Nenhuma linha atende esse trajeto ainda.</Text>
            )}
          </View>
        }
        data={results ?? []}
        keyExtractor={(item) => item.lineId}
        renderItem={({ item }) => (
          <LineCard
            code={item.code}
            name={item.name}
            meta={`${item.boardingStop} → ${item.alightingStop} · ${item.agency}${
              item.accessible ? " · ♿" : ""
            }`}
            rightLabel={`${item.estimatedMinutes} min`}
            onPress={() => navigation.navigate("LineDetails", { lineId: item.lineId })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  eyebrow: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.ink,
    marginBottom: spacing.lg,
    lineHeight: 32,
  },
  titleAccent: { color: colors.primary },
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
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  switchLabel: { color: colors.inkSoft, fontSize: 13 },
  error: { color: colors.error, marginTop: spacing.sm },
  resultsTitle: {
    fontWeight: "700",
    fontSize: 18,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    color: colors.ink,
  },
  empty: { color: colors.inkSoft, fontStyle: "italic" },
});
