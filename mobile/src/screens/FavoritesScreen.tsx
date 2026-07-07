import { useCallback, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { apiRequest } from "../api/client";
import { useAuth } from "../api/AuthContext";
import { colors, spacing } from "../theme/tokens";
import LineCard from "../components/LineCard";
import { RootStackParamList } from "../navigation/RootNavigator";

interface Favorite {
  id: string;
  line: { id: string; code: string; name: string; agency: string };
}

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function FavoritesScreen() {
  const { token } = useAuth();
  const navigation = useNavigation<Nav>();
  const [favorites, setFavorites] = useState<Favorite[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (token) apiRequest<Favorite[]>("/favorites", { token }).then(setFavorites);
    }, [token])
  );

  if (!token) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.empty}>Entre na sua conta na aba "Conta" para ver seus favoritos.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <View style={{ padding: spacing.lg }}>
        <Text style={styles.title}>Linhas favoritas</Text>
        <Text style={styles.subtitle}>Até 10 linhas · alertas de atraso priorizados.</Text>
        {favorites.length === 0 && (
          <Text style={styles.empty}>Você ainda não tem linhas favoritas.</Text>
        )}
        {favorites.map((fav) => (
          <LineCard
            key={fav.id}
            code={fav.line.code}
            name={fav.line.name}
            meta={fav.line.agency}
            onPress={() => navigation.navigate("LineDetails", { lineId: fav.line.id })}
          />
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  title: { fontSize: 20, fontWeight: "700", color: colors.ink },
  subtitle: { color: colors.inkSoft, marginTop: 4, marginBottom: spacing.md, fontSize: 12 },
  empty: { color: colors.inkSoft, fontStyle: "italic", textAlign: "center" },
});
