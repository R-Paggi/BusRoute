import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors, radius, spacing } from "../theme/tokens";

interface LineCardProps {
  code: string;
  name: string;
  meta: string;
  rightLabel?: string;
  onPress: () => void;
}

export default function LineCard({ code, name, meta, rightLabel, onPress }: LineCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.codeBadge}>
        <Text style={styles.codeText}>{code}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.meta}>{meta}</Text>
      </View>
      {rightLabel && <Text style={styles.rightLabel}>{rightLabel}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  codeBadge: {
    backgroundColor: colors.primary,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radius.sm,
  },
  codeText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
  body: {
    flex: 1,
  },
  name: {
    fontWeight: "700",
    color: colors.ink,
    marginBottom: 2,
  },
  meta: {
    color: colors.inkSoft,
    fontSize: 12,
  },
  rightLabel: {
    color: colors.primary,
    fontWeight: "700",
  },
});
