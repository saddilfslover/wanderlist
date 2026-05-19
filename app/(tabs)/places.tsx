import { PlaceCard } from "@/components/place-card";
import { useAuth } from "@/hooks/use-auth";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { router, Redirect } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type FilterType = "all" | "planned" | "visited";

const FILTERS: { key: FilterType; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "planned", label: "Запланированные" },
  { key: "visited", label: "Посещённые" },
];

export default function PlacesScreen() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");

  const { data: places, isLoading, refetch } = trpc.places.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: activeGoals } = trpc.savings.getActiveGoals.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (!authLoading && !isAuthenticated) {
    return <Redirect href="/login" />;
  }

  const goalsMap = new Map(
    (activeGoals ?? []).map((g) => [g.placeId, g])
  );

  const filtered = useMemo(() => {
    let list = places ?? [];
    if (filter === "planned") list = list.filter((p) => !p.isVisited);
    if (filter === "visited") list = list.filter((p) => p.isVisited);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.country?.toLowerCase().includes(q) ||
          p.city?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [places, filter, search]);

  return (
    <ScreenContainer containerClassName="bg-background">
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Мои места</Text>
      </View>

      {/* Search */}
      <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Поиск мест..."
          placeholderTextColor={colors.muted}
          style={[styles.searchInput, { color: colors.foreground }]}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")} style={{ padding: 4 }}>
            <Text style={{ color: colors.muted, fontSize: 16 }}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[
              styles.filterTab,
              {
                backgroundColor: filter === f.key ? colors.primary : colors.surface,
                borderColor: filter === f.key ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.filterLabel,
                { color: filter === f.key ? "#FFFFFF" : colors.muted },
              ]}
            >
              {f.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* List */}
      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => {
            const goal = goalsMap.get(item.id);
            const totalCost =
              parseFloat(item.costTransport ?? "0") +
              parseFloat(item.costAccommodation ?? "0") +
              parseFloat(item.costTickets ?? "0") +
              parseFloat(item.costOther ?? "0");
            return (
              <PlaceCard
                id={item.id}
                name={item.name}
                country={item.country}
                city={item.city}
                placeType={item.placeType}
                isVisited={item.isVisited}
                totalCost={totalCost}
                savedAmount={goal ? parseFloat(goal.savedAmount as string) : 0}
                targetAmount={goal ? parseFloat(goal.targetAmount as string) : 0}
                hasGoal={!!goal}
              />
            );
          }}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>
                {filter === "visited" ? "🗺️" : "✈️"}
              </Text>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                {search
                  ? "Ничего не найдено"
                  : filter === "visited"
                  ? "Нет посещённых мест"
                  : filter === "planned"
                  ? "Нет запланированных мест"
                  : "Список пуст"}
              </Text>
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                {search
                  ? "Попробуй другой запрос"
                  : "Нажми + чтобы добавить первое место"}
              </Text>
            </View>
          }
        />
      )}

      {/* FAB */}
      <Pressable
        onPress={() => router.push("/place/add")}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: insets.bottom + 80,
            opacity: pressed ? 0.85 : 1,
            shadowColor: colors.primary,
          },
        ]}
      >
        <Text style={styles.fabIcon}>+</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 0.5,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 8,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  listContent: {
    paddingTop: 4,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 40,
    gap: 10,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  fab: {
    position: "absolute",
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabIcon: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "300",
    lineHeight: 32,
    marginTop: -2,
  },
});
