import { GlassCard } from "@/components/ui/glass-card";
import { useAuth } from "@/hooks/use-auth";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";

type PlaceType = "city" | "cafe" | "landmark" | "nature" | "beach" | "museum" | "other";

const PLACE_TYPES: { key: PlaceType; label: string; icon: string }[] = [
  { key: "city", label: "Город", icon: "🏙️" },
  { key: "cafe", label: "Кафе", icon: "☕" },
  { key: "landmark", label: "Достопримечательность", icon: "🗿" },
  { key: "nature", label: "Природа", icon: "🌿" },
  { key: "beach", label: "Пляж", icon: "🏖️" },
  { key: "museum", label: "Музей", icon: "🏛️" },
  { key: "other", label: "Другое", icon: "📍" },
];

function CostInput({
  label,
  icon,
  value,
  onChange,
}: {
  label: string;
  icon: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.costInputRow}>
      <Text style={styles.costIcon}>{icon}</Text>
      <Text style={[styles.costLabel, { color: colors.muted }]}>{label}</Text>
      <View style={[styles.costInputWrapper, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
        <TextInput
          value={value}
          onChangeText={onChange}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={colors.muted}
          style={[styles.costInput, { color: colors.foreground }]}
          returnKeyType="done"
        />
        <Text style={[styles.currencySymbol, { color: colors.muted }]}>₽</Text>
      </View>
    </View>
  );
}

export default function AddPlaceScreen() {
  const { isAuthenticated } = useAuth();
  const colors = useColors();
  const utils = trpc.useUtils();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [placeType, setPlaceType] = useState<PlaceType>("city");
  const [costTransport, setCostTransport] = useState("");
  const [costAccommodation, setCostAccommodation] = useState("");
  const [costTickets, setCostTickets] = useState("");
  const [costOther, setCostOther] = useState("");
  const [enableGoal, setEnableGoal] = useState(false);
  const [goalAmount, setGoalAmount] = useState("");
  const [currency, setCurrency] = useState("RUB");

  const createPlace = trpc.places.create.useMutation({
    onSuccess: async (placeId) => {
      if (enableGoal && goalAmount && parseFloat(goalAmount) > 0) {
        await upsertGoal.mutateAsync({
          placeId: placeId as number,
          targetAmount: parseFloat(goalAmount),
          currency,
        });
      }
      utils.places.list.invalidate();
      utils.dashboard.getStats.invalidate();
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.back();
    },
    onError: (err) => {
      Alert.alert("Ошибка", err.message);
    },
  });

  const upsertGoal = trpc.savings.upsertGoal.useMutation();

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert("Ошибка", "Введите название места");
      return;
    }
    if (enableGoal && (!goalAmount || parseFloat(goalAmount) <= 0)) {
      Alert.alert("Ошибка", "Введите сумму цели накоплений");
      return;
    }
    createPlace.mutate({
      name: name.trim(),
      description: description.trim() || undefined,
      country: country.trim() || undefined,
      city: city.trim() || undefined,
      placeType,
      costTransport: parseFloat(costTransport) || 0,
      costAccommodation: parseFloat(costAccommodation) || 0,
      costTickets: parseFloat(costTickets) || 0,
      costOther: parseFloat(costOther) || 0,
    });
  };

  const totalCost =
    (parseFloat(costTransport) || 0) +
    (parseFloat(costAccommodation) || 0) +
    (parseFloat(costTickets) || 0) +
    (parseFloat(costOther) || 0);

  return (
    <ScreenContainer containerClassName="bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        {/* Navbar */}
        <View style={[styles.navbar, { borderBottomColor: colors.border }]}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
          >
            <Text style={[styles.navBtn, { color: colors.muted }]}>Отмена</Text>
          </Pressable>
          <Text style={[styles.navTitle, { color: colors.foreground }]}>Новое место</Text>
          <Pressable
            onPress={handleSave}
            disabled={createPlace.isPending}
            style={({ pressed }) => [{ opacity: pressed || createPlace.isPending ? 0.6 : 1 }]}
          >
            <Text style={[styles.navBtn, { color: colors.primary, fontWeight: "700" }]}>
              {createPlace.isPending ? "..." : "Сохранить"}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Basic info */}
          <GlassCard style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Основная информация</Text>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.muted }]}>Название *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Например: Токио, Кафе Пушкинъ..."
                placeholderTextColor={colors.muted}
                style={[styles.input, { color: colors.foreground, backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                returnKeyType="next"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.muted }]}>Описание</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Почему хочешь посетить это место?"
                placeholderTextColor={colors.muted}
                multiline
                numberOfLines={3}
                style={[styles.input, styles.textArea, { color: colors.foreground, backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.muted }]}>Страна</Text>
                <TextInput
                  value={country}
                  onChangeText={setCountry}
                  placeholder="Япония"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, { color: colors.foreground, backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                  returnKeyType="next"
                />
              </View>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={[styles.fieldLabel, { color: colors.muted }]}>Город</Text>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="Токио"
                  placeholderTextColor={colors.muted}
                  style={[styles.input, { color: colors.foreground, backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
                  returnKeyType="next"
                />
              </View>
            </View>
          </GlassCard>

          {/* Place type */}
          <GlassCard style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Тип места</Text>
            <View style={styles.typeGrid}>
              {PLACE_TYPES.map((type) => (
                <Pressable
                  key={type.key}
                  onPress={() => setPlaceType(type.key)}
                  style={({ pressed }) => [
                    styles.typeButton,
                    {
                      backgroundColor: placeType === type.key ? colors.primary + "30" : colors.surfaceElevated,
                      borderColor: placeType === type.key ? colors.primary : colors.border,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Text style={styles.typeIcon}>{type.icon}</Text>
                  <Text style={[styles.typeLabel, { color: placeType === type.key ? colors.primary : colors.muted }]}>
                    {type.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </GlassCard>

          {/* Cost breakdown */}
          <GlassCard style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>💸 Оценочная стоимость</Text>
            <CostInput label="Транспорт" icon="✈️" value={costTransport} onChange={setCostTransport} />
            <CostInput label="Проживание" icon="🏨" value={costAccommodation} onChange={setCostAccommodation} />
            <CostInput label="Билеты" icon="🎫" value={costTickets} onChange={setCostTickets} />
            <CostInput label="Прочее" icon="🛍️" value={costOther} onChange={setCostOther} />
            {totalCost > 0 && (
              <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.totalLabel, { color: colors.muted }]}>Итого</Text>
                <Text style={[styles.totalValue, { color: colors.warning }]}>
                  {totalCost >= 1000 ? `${(totalCost / 1000).toFixed(0)}К ₽` : `${totalCost.toFixed(0)} ₽`}
                </Text>
              </View>
            )}
          </GlassCard>

          {/* Savings goal */}
          <GlassCard style={styles.section}>
            <View style={styles.goalToggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, { color: colors.foreground }]}>🎯 Цель накоплений</Text>
                <Text style={[styles.goalToggleDesc, { color: colors.muted }]}>
                  Установи сумму и начни копить
                </Text>
              </View>
              <Switch
                value={enableGoal}
                onValueChange={setEnableGoal}
                trackColor={{ false: colors.border, true: colors.primary + "80" }}
                thumbColor={enableGoal ? colors.primary : colors.muted}
              />
            </View>

            {enableGoal && (
              <View style={styles.goalInputGroup}>
                <Text style={[styles.fieldLabel, { color: colors.muted }]}>Сумма цели</Text>
                <View style={[styles.goalInputWrapper, { backgroundColor: colors.surfaceElevated, borderColor: colors.primary + "60" }]}>
                  <TextInput
                    value={goalAmount}
                    onChangeText={setGoalAmount}
                    keyboardType="numeric"
                    placeholder="100 000"
                    placeholderTextColor={colors.muted}
                    style={[styles.goalInput, { color: colors.foreground }]}
                    returnKeyType="done"
                  />
                  <Text style={[styles.currencySymbol, { color: colors.primary }]}>₽</Text>
                </View>
                {totalCost > 0 && (
                  <Pressable
                    onPress={() => setGoalAmount(totalCost.toFixed(0))}
                    style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                  >
                    <Text style={[styles.fillFromCost, { color: colors.primary }]}>
                      Использовать оценочную стоимость ({totalCost >= 1000 ? `${(totalCost / 1000).toFixed(0)}К` : totalCost.toFixed(0)} ₽)
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </GlassCard>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  navTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  navBtn: {
    fontSize: 16,
  },
  scrollContent: {
    paddingBottom: 60,
    gap: 12,
    paddingTop: 12,
  },
  section: {
    marginHorizontal: 16,
    gap: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    lineHeight: 20,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  typeIcon: {
    fontSize: 16,
  },
  typeLabel: {
    fontSize: 13,
    fontWeight: "500",
  },
  costInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  costIcon: {
    fontSize: 18,
    width: 26,
    textAlign: "center",
  },
  costLabel: {
    flex: 1,
    fontSize: 14,
  },
  costInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 4,
    minWidth: 100,
  },
  costInput: {
    fontSize: 15,
    fontWeight: "600",
    minWidth: 60,
    textAlign: "right",
  },
  currencySymbol: {
    fontSize: 14,
    fontWeight: "600",
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 10,
    borderTopWidth: 0.5,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: "600",
  },
  totalValue: {
    fontSize: 18,
    fontWeight: "800",
  },
  goalToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  goalToggleDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  goalInputGroup: {
    gap: 8,
  },
  goalInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  goalInput: {
    flex: 1,
    fontSize: 22,
    fontWeight: "700",
  },
  fillFromCost: {
    fontSize: 13,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
