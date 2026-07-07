import { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { apiRequest } from "../api/client";
import { colors, radius, spacing } from "../theme/tokens";

interface Position {
  id: string;
  lat: number;
  lng: number;
  line: { code: string; name: string };
}

const REFRESH_MS = 15_000;
const MAP_SIZE = 280;

export default function TrackingScreen() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    let mounted = true;
    async function fetchPositions() {
      const data = await apiRequest<Position[]>("/tracking");
      if (mounted) {
        setPositions(data);
        setLastRefresh(new Date());
      }
    }
    fetchPositions();
    const interval = setInterval(fetchPositions, REFRESH_MS);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={{ padding: spacing.lg }}>
        <Text style={styles.title}>Rastreamento em tempo real</Text>
        <Text style={styles.subtitle}>
          Posição simulada, atualizada a cada 15s · {lastRefresh.toLocaleTimeString("pt-BR")}
        </Text>

        <View style={styles.map}>
          {positions.map((pos) => {
            const left = ((pos.lng + 49.3) / 0.1) * MAP_SIZE;
            const top = ((pos.lat + 25.47) / 0.09) * MAP_SIZE;
            return (
              <View
                key={pos.id}
                style={[
                  styles.busDot,
                  { left: Math.min(Math.max(left, 0), MAP_SIZE - 40), top: Math.min(Math.max(top, 0), MAP_SIZE - 30) },
                ]}
              >
                <Text style={styles.busEmoji}>🚌</Text>
                <Text style={styles.busLabel}>{pos.line.code}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <FlatList
        contentContainerStyle={{ paddingHorizontal: spacing.lg }}
        data={positions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowCode}>{item.line.code}</Text>
            <Text style={styles.rowName}>{item.line.name}</Text>
            <Text style={styles.rowCoords}>
              {item.lat.toFixed(4)}, {item.lng.toFixed(4)}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  title: { fontSize: 20, fontWeight: "700", color: colors.ink },
  subtitle: { color: colors.inkSoft, marginTop: 4, marginBottom: spacing.md, fontSize: 12 },
  map: {
    width: "100%",
    height: MAP_SIZE,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  busDot: { position: "absolute", alignItems: "center" },
  busEmoji: { fontSize: 20 },
  busLabel: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: "700",
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.xs,
  },
  rowCode: { fontWeight: "700", color: colors.primary, minWidth: 56 },
  rowName: { color: colors.ink, flex: 1, fontSize: 13 },
  rowCoords: { color: colors.inkSoft, fontSize: 11 },
});
