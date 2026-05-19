import { GlassCard } from "@/components/ui/glass-card";
import { SavingsCard } from "@/components/savings-card";
import { PlaceCard } from "@/components/place-card";
import { useAuth } from "@/hooks/use-auth";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { router } from "expo-router";
import { Redirect } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";

function StatCard({ value, label, color }: { value: number; label: string; color: string }) {
  const colors = useColors();
  return (
    <GlassCard style={styles.statCard}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.muted }]}>{label}</Text>
    </GlassCard>
  );
}

export default function DashboardScreen() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const colors = useColors();

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = trpc.dashboard.getStats.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: places, isLoading: placesLoading, refetch: refetchPlaces } = trpc.places.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: activeGoals, isLoading: goalsLoading, refetch: refetchGoals } = trpc.savings.getActiveGoals.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (!authLoading && !isAuthenticated) {
    return <Redirect href="/login" />;
  }

  const isLoading = authLoading || statsLoading || placesLoading || goalsLoading;

  const handleRefresh = () => {
    refetchStats();
    refetchPlaces();
    refetchGoals();
  };

  const recentPlanned = places?.filter((p) => !p.isVisited).slice(0, 5) ?? [];
  const recentVisited = places?.filter((p) => p.isVisited).slice(0, 3) ?? [];

  const firstName = user?.name?.split(" ")[0] ?? "Путешественник";

  // Build a map of place ID -> goal for quick lookup
  const goalsMap = new Map(
    (activeGoals ?? []).map((g) => [g.placeId, g])
  );

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && !authLoading}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.muted }]}>Привет,</Text>
            <Text style={[styles.userName, { color: colors.foreground }]}>{firstName} 👋</Text>
          </View>
          <Text style={styles.compassEmoji}>🧭</Text>
        </View>

        {/* Stats */}
        {isLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />
        ) : (
          <View style={styles.statsRow}>
            <StatCard value={stats?.total ?? 0} label="Всего мест" color={colors.foreground} />
            <StatCard value={stats?.planned ?? 0} label="Запланировано" color={colors.primary} />
            <StatCard value={stats?.visited ?? 0} label="Посещено" color={colors.success} />
          </View>
        )}

        {/* Active savings goals */}
        {(activeGoals?.length ?? 0) > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              💰 Активные накопления
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {activeGoals!.map((goal) => {
                const place = places?.find((p) => p.id === goal.placeId);
                if (!place) return null;
                return (
                  <SavingsCard
                    key={goal.id}
                    placeId={place.id}
                    placeName={place.name}
                    placeType={place.placeType}
                    savedAmount={parseFloat(goal.savedAmount as string)}
                    targetAmount={parseFloat(goal.targetAmount as string)}
                    currency={goal.currency}
                  />
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Planned places */}
        {recentPlanned.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              ✈️ Запланированные места
            </Text>
            {recentPlanned.map((place) => {
              const goal = goalsMap.get(place.id);
              const totalCost =
                parseFloat(place.costTransport ?? "0") +
                parseFloat(place.costAccommodation ?? "0") +
                parseFloat(place.costTickets ?? "0") +
                parseFloat(place.costOther ?? "0");
              return (
                <PlaceCard
                  key={place.id}
                  id={place.id}
                  name={place.name}
                  country={place.country}
                  city={place.city}
                  placeType={place.placeType}
                  isVisited={place.isVisited}
                  totalCost={totalCost}
                  savedAmount={goal ? parseFloat(goal.savedAmount as string) : 0}
                  targetAmount={goal ? parseFloat(goal.targetAmount as string) : 0}
                  hasGoal={!!goal}
                />
              );
            })}
          </View>
        )}

        {/* Visited places */}
        {recentVisited.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              ✅ Недавно посещённые
            </Text>
            {recentVisited.map((place) => (
              <PlaceCard
                key={place.id}
                id={place.id}
                name={place.name}
                country={place.country}
                city={place.city}
                placeType={place.placeType}
                isVisited={place.isVisited}
              />
            ))}
          </View>
        )}

        {/* Empty state */}
        {!isLoading && (places?.length ?? 0) === 0 && (
          <GlassCard style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🗺️</Text>
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              Начни своё путешествие!
            </Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              Добавь первое место мечты и начни копить на него
            </Text>
          </GlassCard>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  greeting: {
    fontSize: 15,
    lineHeight: 22,
  },
  userName: {
    fontSize: 26,
    fontWeight: "800",
    lineHeight: 34,
  },
  compassEmoji: {
    fontSize: 36,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
    marginVertical: 8,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 8,
    gap: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    textAlign: "center",
    lineHeight: 15,
  },
  section: {
    marginTop: 20,
    gap: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  horizontalList: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  emptyCard: {
    margin: 20,
    alignItems: "center",
    gap: 12,
    paddingVertical: 32,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
});
