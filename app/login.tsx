import { useAuth } from "@/hooks/use-auth";
import { useColors } from "@/hooks/use-colors";
import { Redirect } from "expo-router";
import { startOAuthLogin } from "@/constants/oauth";
import { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

export default function LoginScreen() {
  const { isAuthenticated, loading } = useAuth();
  const colors = useColors();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  if (!loading && isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  const handleLogin = async () => {
    await startOAuthLogin();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Background gradient blobs */}
      <View style={[styles.blob1, { backgroundColor: colors.primary + "30" }]} />
      <View style={[styles.blob2, { backgroundColor: colors.secondary + "20" }]} />

      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Logo */}
        <Animated.View style={[styles.logoContainer, { transform: [{ scale: pulseAnim }] }]}>
          <View style={[styles.logoGlow, { backgroundColor: colors.primary + "40" }]} />
          <Image
            source={require("@/assets/images/icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={[styles.appName, { color: colors.foreground }]}>WanderList</Text>
          <Text style={[styles.tagline, { color: colors.muted }]}>
            Твои мечты о путешествиях
          </Text>
          <Text style={[styles.tagline, { color: colors.muted }]}>
            и накопления — в одном месте
          </Text>
        </View>

        {/* Features list */}
        <View style={[styles.featuresCard, { backgroundColor: colors.surface, borderColor: colors.glassBorder }]}>
          {[
            { icon: "✈️", text: "Список мест мечты" },
            { icon: "✅", text: "Отмечай посещённые места" },
            { icon: "💰", text: "Трекер накоплений с прогрессом" },
            { icon: "🎉", text: "Отмечай достижения целей" },
          ].map((item, i) => (
            <View key={i} style={styles.featureRow}>
              <Text style={styles.featureIcon}>{item.icon}</Text>
              <Text style={[styles.featureText, { color: colors.foreground }]}>{item.text}</Text>
            </View>
          ))}
        </View>

        {/* Login button */}
        <Pressable
          onPress={handleLogin}
          style={({ pressed }) => [
            styles.loginButton,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Text style={styles.loginButtonText}>Войти в аккаунт</Text>
        </Pressable>

        <Text style={[styles.disclaimer, { color: colors.muted }]}>
          Войдя, вы соглашаетесь с условиями использования.{"\n"}
          Ваши данные синхронизируются между устройствами.
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
  blob1: {
    position: "absolute",
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
    top: -width * 0.2,
    right: -width * 0.2,
  },
  blob2: {
    position: "absolute",
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: width * 0.25,
    bottom: height * 0.1,
    left: -width * 0.15,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 24,
  },
  logoContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  logoGlow: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 28,
  },
  titleContainer: {
    alignItems: "center",
    gap: 6,
  },
  appName: {
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 22,
  },
  featuresCard: {
    width: "100%",
    borderRadius: 20,
    padding: 20,
    gap: 14,
    borderWidth: 1,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  featureIcon: {
    fontSize: 20,
    width: 28,
    textAlign: "center",
  },
  featureText: {
    fontSize: 15,
    fontWeight: "500",
  },
  loginButton: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  disclaimer: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
});
