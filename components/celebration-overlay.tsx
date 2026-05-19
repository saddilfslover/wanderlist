import { useColors } from "@/hooks/use-colors";
import { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

const CONFETTI_COLORS = [
  "#7C6EFA", "#FA6E9A", "#4ADE80", "#FBBF24", "#60A5FA", "#F472B6", "#34D399",
];

interface ConfettiPiece {
  x: Animated.Value;
  y: Animated.Value;
  rotate: Animated.Value;
  opacity: Animated.Value;
  color: string;
  size: number;
  shape: "square" | "circle" | "rect";
}

function useConfetti(count = 30): ConfettiPiece[] {
  const pieces = useRef<ConfettiPiece[]>(
    Array.from({ length: count }, () => ({
      x: new Animated.Value(Math.random() * width),
      y: new Animated.Value(-20),
      rotate: new Animated.Value(0),
      opacity: new Animated.Value(1),
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 6 + Math.random() * 8,
      shape: (["square", "circle", "rect"] as const)[Math.floor(Math.random() * 3)],
    }))
  ).current;
  return pieces;
}

interface CelebrationOverlayProps {
  message: string;
  onDismiss: () => void;
}

export function CelebrationOverlay({ message, onDismiss }: CelebrationOverlayProps) {
  const colors = useColors();
  const confetti = useConfetti(35);
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.7)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in overlay
    Animated.parallel([
      Animated.timing(overlayOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, friction: 6, tension: 100, useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    // Animate confetti
    confetti.forEach((piece, i) => {
      const delay = i * 40;
      const duration = 1800 + Math.random() * 1200;
      const currentX = (piece.x as any).__getValue ? (piece.x as any).__getValue() : Math.random() * width;
      const targetX = currentX + (Math.random() - 0.5) * 200;

      Animated.parallel([
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(piece.y, {
            toValue: height + 40,
            duration,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(piece.x, {
            toValue: targetX,
            duration,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(piece.rotate, {
            toValue: (Math.random() > 0.5 ? 1 : -1) * 720,
            duration,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.delay(delay + duration * 0.6),
          Animated.timing(piece.opacity, {
            toValue: 0,
            duration: duration * 0.4,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    });

    // Auto-dismiss after 4 seconds
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      {/* Confetti */}
      {confetti.map((piece, i) => (
        <Animated.View
          key={i}
          style={[
            styles.confettiPiece,
            {
              backgroundColor: piece.color,
              width: piece.shape === "rect" ? piece.size * 2 : piece.size,
              height: piece.size,
              borderRadius: piece.shape === "circle" ? piece.size / 2 : 2,
              transform: [
                { translateX: piece.x },
                { translateY: piece.y },
                {
                  rotate: piece.rotate.interpolate({
                    inputRange: [-720, 720],
                    outputRange: ["-720deg", "720deg"],
                  }),
                },
              ],
              opacity: piece.opacity,
            },
          ]}
        />
      ))}

      {/* Message card */}
      <Pressable onPress={onDismiss} style={styles.dismissArea}>
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.glassBorder,
              transform: [{ scale: cardScale }],
              opacity: cardOpacity,
            },
          ]}
        >
          <Text style={styles.celebrationEmoji}>🎉</Text>
          <Text style={[styles.celebrationTitle, { color: colors.foreground }]}>
            Поздравляем!
          </Text>
          <Text style={[styles.celebrationMessage, { color: colors.muted }]}>
            {message}
          </Text>
          <View style={[styles.dismissButton, { backgroundColor: colors.primary }]}>
            <Text style={styles.dismissButtonText}>Отлично!</Text>
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    zIndex: 1000,
    alignItems: "center",
    justifyContent: "center",
  },
  confettiPiece: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  dismissArea: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    maxWidth: 300,
    width: "100%",
    shadowColor: "#7C6EFA",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  celebrationEmoji: {
    fontSize: 56,
  },
  celebrationTitle: {
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
  },
  celebrationMessage: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 22,
  },
  dismissButton: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 8,
  },
  dismissButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
