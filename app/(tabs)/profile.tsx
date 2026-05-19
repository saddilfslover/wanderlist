import { GlassCard } from "@/components/ui/glass-card";
import { useAuth } from "@/hooks/use-auth";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { Redirect } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";

function ProfileStatRow({ label, value, color }: { label: string; value: string | number; color?: string }) {
  const colors = useColors();
  return (
    <View style={styles.statRow}>
      <Text style={[styles.statLabel, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.statValue, { color: color ?? colors.foreground }]}>{value}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();
  const colors = useColors();

  const { data: stats, isLoading } = trpc.dashboard.getStats.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  if (!authLoading && !isAuthenticated) {
    return <Redirect href="/login" />;
  }

  const handleLogout = () => {
    Alert.alert(
      "Выйти из аккаунта",
      "Вы уверены, что хотите выйти?",
      [
        { text: "Отмена", style: "cancel" },
        {
          text: "Выйти",
          style: "destructive",
          onPress: () => logout(),
        },
      ]
    );
  };

  const avatarLetter = user?.name?.charAt(0)?.toUpperCase() ?? "?";

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>Профиль</Text>
        </View>

        {/* Avatar & Name */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primary + "30", borderColor: colors.primary + "60" }]}>
            <Text style={[styles.avatarLetter, { color: colors.primary }]}>{avatarLetter}</Text>
          </View>
          <Text style={[styles.userName, { color: colors.foreground }]}>
            {user?.name ?? "Путешественник"}
          </Text>
          {user?.email && (
            <Text style={[styles.userEmail, { color: colors.muted }]}>{user.email}</Text>
          )}
        </View>

        {/* Stats */}
        <GlassCard style={styles.statsCard}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Статистика</Text>
          {isLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
          ) : (
            <>
              <ProfileStatRow label="Всего мест" value={stats?.total ?? 0} />
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <ProfileStatRow label="Запланировано" value={stats?.planned ?? 0} color={colors.primary} />
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <ProfileStatRow label="Посещено" value={stats?.visited ?? 0} color={colors.success} />
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <ProfileStatRow label="Активных накоплений" value={stats?.activeGoals ?? 0} color={colors.warning} />
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <ProfileStatRow label="Целей достигнуто" value={stats?.completedGoals ?? 0} color={colors.success} />
            </>
          )}
        </GlassCard>

        {/* Account info */}
        <GlassCard style={styles.accountCard}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Аккаунт</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>👤</Text>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Имя</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {user?.name ?? "—"}
              </Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>📧</Text>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Email</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {user?.email ?? "—"}
              </Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🔐</Text>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Метод входа</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>
                {user?.loginMethod ?? "OAuth"}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* App info */}
        <GlassCard style={styles.accountCard}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>О приложении</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🧭</Text>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>WanderList</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>Версия 1.0.0</Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🌙</Text>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Тема</Text>
              <Text style={[styles.infoValue, { color: colors.foreground }]}>Тёмная</Text>
            </View>
          </View>
        </GlassCard>

        {/* Logout */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            { borderColor: colors.error + "60", backgroundColor: colors.error + "15", opacity: pressed ? 0.75 : 1 },
          ]}
        >
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={[styles.logoutText, { color: colors.error }]}>Выйти из аккаунта</Text>
        </Pressable>

        <View style={{ height: 40 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  avatarSection: {
    alignItems: "center",
    paddingVertical: 20,
    gap: 8,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLetter: {
    fontSize: 36,
    fontWeight: "800",
  },
  userName: {
    fontSize: 22,
    fontWeight: "700",
  },
  userEmail: {
    fontSize: 14,
  },
  statsCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    gap: 0,
  },
  accountCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    gap: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
  },
  statLabel: {
    fontSize: 14,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  divider: {
    height: 0.5,
    marginVertical: 2,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
  },
  infoIcon: {
    fontSize: 20,
    width: 28,
    textAlign: "center",
  },
  infoContent: {
    flex: 1,
    gap: 2,
  },
  infoLabel: {
    fontSize: 12,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: "500",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  logoutIcon: {
    fontSize: 18,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
