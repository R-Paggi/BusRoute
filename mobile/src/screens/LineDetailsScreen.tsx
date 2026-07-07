import { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import { apiRequest } from "../api/client";
import { useAuth } from "../api/AuthContext";
import { colors, radius, spacing } from "../theme/tokens";
import Button from "../components/Button";
import { RootStackParamList } from "../navigation/RootNavigator";

interface LineDetails {
  id: string;
  code: string;
  name: string;
  agency: string;
  accessible: boolean;
  price: number;
  stops: { stop: { id: string; name: string; neighborhood: string } }[];
  schedules: { id: string; departureTime: string }[];
}

type LineDetailsRoute = RouteProp<RootStackParamList, "LineDetails">;

export default function LineDetailsScreen() {
  const { params } = useRoute<LineDetailsRoute>();
  const { token, user } = useAuth();
  const [line, setLine] = useState<LineDetails | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteError, setFavoriteError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"PIX" | "CARTAO">("PIX");
  const [purchaseStatus, setPurchaseStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );

  useEffect(() => {
    apiRequest<LineDetails>(`/lines/${params.lineId}`).then(setLine);
  }, [params.lineId]);

  useEffect(() => {
    if (!token) return;
    apiRequest<{ line: { id: string } }[]>("/favorites", { token }).then((favs) => {
      setIsFavorite(favs.some((f) => f.line.id === params.lineId));
    });
  }, [token, params.lineId]);

  async function toggleFavorite() {
    if (!token) return;
    setFavoriteError("");
    try {
      if (isFavorite) {
        await apiRequest(`/favorites/${params.lineId}`, { method: "DELETE", token });
        setIsFavorite(false);
      } else {
        await apiRequest("/favorites", {
          method: "POST",
          token,
          body: { lineId: params.lineId },
        });
        setIsFavorite(true);
      }
    } catch {
      setFavoriteError("Limite de 10 linhas favoritas atingido.");
    }
  }

  async function handlePurchase() {
    if (!token) return;
    setPurchaseStatus("loading");
    try {
      await apiRequest("/tickets", {
        method: "POST",
        token,
        body: { lineId: params.lineId, paymentMethod },
      });
      setPurchaseStatus("done");
    } catch {
      setPurchaseStatus("error");
    }
  }

  if (!line) {
    return (
      <View style={styles.center}>
        <Text>Carregando linha...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.code}>{line.code}</Text>
      <Text style={styles.name}>{line.name}</Text>
      <Text style={styles.meta}>
        {line.agency} · R$ {line.price.toFixed(2)} {line.accessible && "· ♿ adaptado"}
      </Text>

      {user && (
        <Button
          label={isFavorite ? "★ Remover dos favoritos" : "☆ Favoritar"}
          variant="ghost"
          onPress={toggleFavorite}
          style={{ marginTop: spacing.md, marginBottom: spacing.xs }}
        />
      )}
      {favoriteError ? <Text style={styles.error}>{favoriteError}</Text> : null}

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Itinerário</Text>
        {line.stops.map((s, i) => (
          <Text key={s.stop.id} style={styles.stopLine}>
            {i + 1}. {s.stop.name} — {s.stop.neighborhood}
          </Text>
        ))}
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Horários de saída</Text>
        <View style={styles.board}>
          {line.schedules.map((s) => (
            <View key={s.id} style={styles.boardChip}>
              <Text style={styles.boardTime}>{s.departureTime}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Comprar passagem</Text>
        {!user && <Text style={styles.empty}>Entre na sua conta para comprar a passagem.</Text>}
        {user && purchaseStatus !== "done" && (
          <>
            <View style={styles.paymentRow}>
              <Button
                label="PIX"
                variant={paymentMethod === "PIX" ? "primary" : "ghost"}
                onPress={() => setPaymentMethod("PIX")}
                style={{ flex: 1 }}
              />
              <Button
                label="Cartão"
                variant={paymentMethod === "CARTAO" ? "primary" : "ghost"}
                onPress={() => setPaymentMethod("CARTAO")}
                style={{ flex: 1 }}
              />
            </View>
            <Button
              label={
                purchaseStatus === "loading" ? "Processando..." : `Pagar R$ ${line.price.toFixed(2)}`
              }
              onPress={handlePurchase}
              loading={purchaseStatus === "loading"}
              style={{ marginTop: spacing.md }}
            />
            {purchaseStatus === "error" && (
              <Text style={styles.error}>Não foi possível concluir o pagamento (simulação).</Text>
            )}
          </>
        )}
        {purchaseStatus === "done" && (
          <Text style={styles.success}>Passagem comprada! Veja na aba "Passagens".</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  code: { fontWeight: "700", color: colors.primary, fontSize: 13 },
  name: { fontSize: 20, fontWeight: "700", color: colors.ink, marginTop: 4 },
  meta: { color: colors.inkSoft, marginTop: 4, marginBottom: spacing.sm },
  error: { color: colors.error, fontSize: 13, marginBottom: spacing.sm },
  success: { color: colors.success, fontWeight: "700" },
  empty: { color: colors.inkSoft, fontStyle: "italic" },
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  panelTitle: { fontWeight: "700", color: colors.ink, marginBottom: spacing.sm },
  stopLine: { color: colors.ink, fontSize: 14, marginBottom: 4 },
  board: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    backgroundColor: colors.primaryDark,
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  boardChip: {
    backgroundColor: "rgba(0,0,0,0.25)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 4,
  },
  boardTime: { color: colors.accent, fontWeight: "700", fontSize: 13 },
  paymentRow: { flexDirection: "row", gap: spacing.sm },
});
