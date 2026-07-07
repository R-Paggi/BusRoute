import { useCallback, useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { apiRequest } from "../api/client";
import { useAuth } from "../api/AuthContext";
import { colors, radius, spacing } from "../theme/tokens";

interface Ticket {
  id: string;
  price: number;
  paymentMethod: "PIX" | "CARTAO";
  status: "PAGO" | "CANCELADO";
  purchasedAt: string;
  line: { code: string; name: string };
}

export default function TicketsScreen() {
  const { token } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (token) apiRequest<Ticket[]>("/tickets", { token }).then(setTickets);
    }, [token])
  );

  if (!token) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.empty}>Entre na sua conta na aba "Conta" para ver suas passagens.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <FlatList
        contentContainerStyle={{ padding: spacing.lg }}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Minhas passagens</Text>
            <Text style={styles.subtitle}>Histórico das últimas 30 viagens.</Text>
            {tickets.length === 0 && (
              <Text style={styles.empty}>Nenhuma passagem comprada ainda.</Text>
            )}
          </View>
        }
        data={tickets}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.line}>
                {item.line.code} · {item.line.name}
              </Text>
              <Text style={styles.date}>
                {new Date(item.purchasedAt).toLocaleString("pt-BR")} · {item.paymentMethod}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.price}>R$ {item.price.toFixed(2)}</Text>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: item.status === "PAGO" ? "#E4F1E8" : "#F6E4E2" },
                ]}
              >
                <Text
                  style={{
                    color: item.status === "PAGO" ? colors.success : colors.error,
                    fontWeight: "700",
                    fontSize: 10,
                  }}
                >
                  {item.status}
                </Text>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  title: { fontSize: 20, fontWeight: "700", color: colors.ink },
  subtitle: { color: colors.inkSoft, marginTop: 4, marginBottom: spacing.md, fontSize: 12 },
  empty: { color: colors.inkSoft, fontStyle: "italic", textAlign: "center" },
  card: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  line: { fontWeight: "700", color: colors.ink },
  date: { color: colors.inkSoft, fontSize: 12, marginTop: 2 },
  price: { fontWeight: "700", color: colors.ink },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, marginTop: 4 },
});
