import { GlassCard } from "@/components/ui/glass-card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useColors } from "@/hooks/use-colors";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

const PLACE_TYPE_LABELS: Record<string, string> = {
  city: "Город",
  cafe: "Кафе",
  landmark: "Достопримечательность",
  nature: "Природа",
  beach: "Пляж",
  museum: "Музей",
  other: "Другое",
};

const PLACE_TYPE_ICONS: Record<string, string> = {
  city: "🏙️",
  cafe: "☕",
  landmark: "🗿",
  nature: "🌿",
  beach: "🏖️",
  museum: "🏛️",
  other: "📍",
};

interface PlaceCardProps {
  id: number;
  name: string;
  country?: string | null;
  city?: string | null;
  placeType: string;
  isVisited: boolean;
  totalCost?: number;
  savedAmount?: number;
  targetAmount?: number;
  hasGoal?: boolean;
}

function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}М ₽`;
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(0)}К ₽`;
  return `${amount.toFixed(0)} ₽`;
}

export function PlaceCard({
  id,
  name,
  country,
  city,
  placeType,
  isVisited,
  totalCost = 0,
  savedAmount = 0,
  targetAmount = 0,
  hasGoal = false,
}: PlaceCardProps) {
  const colors = useColors();
  const progress = targetAmount > 0 ? savedAmount / targetAmount : 0;
  const location = [city, country].filter(Boolean).join(", ");

  return (
    <Pressable
      onPress={() => router.push(`/place/${id}`)}
      style={({ pressed }) => [{ opacity: pressed ? 0.75 : 1 }]}
    >
      <GlassCard style={styles.card}>
        {/* Header row */}
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Text style={styles.typeIcon}>{PLACE_TYPE_ICONS[placeType] ?? "📍"}</Text>
          </View>
          <View style={styles.titleBlock}>
            <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
              {name}
            </Text>
            {location ? (
              <Text style={[styles.location, { color: colors.muted }]} numberOfLines={1}>
                {location}
              </Text>
            ) : null}
          </View>
          <View style={[styles.badge, { backgroundColor: isVisited ? colors.success + "25" : colors.primary + "25" }]}>
            <Text style={[styles.badgeText, { color: isVisited ? colors.success : colors.primary }]}>
              {isVisited ? "✓ Посещено" : PLACE_TYPE_LABELS[placeType] ?? "Место"}
            </Text>
          </View>
        </View>

        {/* Cost & savings */}
        {hasGoal && targetAmount > 0 ? (
          <View style={styles.savingsBlock}>
            <View style={styles.savingsRow}>
              <Text style={[styles.savingsLabel, { color: colors.muted }]}>Накоплено</Text>
              <Text style={[styles.savingsValue, { color: colors.foreground }]}>
                {formatCurrency(savedAmount)}{" "}
                <Text style={{ color: colors.muted }}>/ {formatCurrency(targetAmount)}</Text>
              </Text>
            </View>
            <ProgressBar
              progress={progress}
              height={6}
              color={progress >= 1 ? colors.success : colors.primary}
              glowColor={progress >= 1 ? colors.success + "60" : colors.primary + "60"}
            />
          </View>
        ) : totalCost > 0 ? (
          <View style={styles.costRow}>
            <Text style={[styles.savingsLabel, { color: colors.muted }]}>Оценочная стоимость</Text>
            <Text style={[styles.costValue, { color: colors.warning }]}>
              {formatCurrency(totalCost)}
            </Text>
          </View>
        ) : null}
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 6,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#FFFFFF10",
    alignItems: "center",
    justifyContent: "center",
  },
  typeIcon: {
    fontSize: 22,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
  location: {
    fontSize: 13,
    lineHeight: 18,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  savingsBlock: {
    gap: 8,
  },
  savingsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  savingsLabel: {
    fontSize: 12,
  },
  savingsValue: {
    fontSize: 13,
    fontWeight: "600",
  },
  costRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  costValue: {
    fontSize: 14,
    fontWeight: "700",
  },
});
