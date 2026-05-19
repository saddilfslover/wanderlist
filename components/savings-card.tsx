import { GlassCard } from "@/components/ui/glass-card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useColors } from "@/hooks/use-colors";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface SavingsCardProps {
  placeId: number;
  placeName: string;
  placeType: string;
  savedAmount: number;
  targetAmount: number;
  currency?: string;
}

const PLACE_TYPE_ICONS: Record<string, string> = {
  city: "🏙️", cafe: "☕", landmark: "🗿", nature: "🌿",
  beach: "🏖️", museum: "🏛️", other: "📍",
};

function formatCurrency(amount: number, currency = "RUB"): string {
  const symbol = currency === "RUB" ? "₽" : currency === "USD" ? "$" : currency === "EUR" ? "€" : currency;
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}М ${symbol}`;
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(0)}К ${symbol}`;
  return `${amount.toFixed(0)} ${symbol}`;
}

export function SavingsCard({ placeId, placeName, placeType, savedAmount, targetAmount, currency = "RUB" }: SavingsCardProps) {
  const colors = useColors();
  const progress = targetAmount > 0 ? savedAmount / targetAmount : 0;
  const remaining = Math.max(0, targetAmount - savedAmount);
  const isCompleted = progress >= 1;

  return (
    <Pressable
      onPress={() => router.push(`/savings/${placeId}`)}
      style={({ pressed }) => [{ opacity: pressed ? 0.75 : 1 }]}
    >
      <GlassCard style={styles.card} elevated>
        <View style={styles.header}>
          <Text style={styles.icon}>{PLACE_TYPE_ICONS[placeType] ?? "📍"}</Text>
          <View style={styles.titleBlock}>
            <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
              {placeName}
            </Text>
            <Text style={[styles.percent, { color: isCompleted ? colors.success : colors.primary }]}>
              {isCompleted ? "🎉 Цель достигнута!" : `${Math.round(progress * 100)}% накоплено`}
            </Text>
          </View>
        </View>

        <ProgressBar
          progress={progress}
          height={8}
          color={isCompleted ? colors.success : colors.primary}
          glowColor={isCompleted ? colors.success + "60" : colors.primary + "60"}
        />

        <View style={styles.amounts}>
          <View>
            <Text style={[styles.amountLabel, { color: colors.muted }]}>Накоплено</Text>
            <Text style={[styles.amountValue, { color: colors.foreground }]}>
              {formatCurrency(savedAmount, currency)}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[styles.amountLabel, { color: colors.muted }]}>
              {isCompleted ? "Цель" : "Осталось"}
            </Text>
            <Text style={[styles.amountValue, { color: isCompleted ? colors.success : colors.warning }]}>
              {isCompleted ? formatCurrency(targetAmount, currency) : formatCurrency(remaining, currency)}
            </Text>
          </View>
        </View>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 240,
    gap: 12,
    marginRight: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  icon: {
    fontSize: 26,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
  },
  percent: {
    fontSize: 12,
    fontWeight: "600",
  },
  amounts: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  amountLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  amountValue: {
    fontSize: 14,
    fontWeight: "700",
  },
});
