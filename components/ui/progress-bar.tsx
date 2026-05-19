import { useColors } from "@/hooks/use-colors";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

interface ProgressBarProps {
  progress: number; // 0 to 1
  height?: number;
  color?: string;
  glowColor?: string;
  showGlow?: boolean;
}

export function ProgressBar({
  progress,
  height = 8,
  color,
  glowColor,
  showGlow = true,
}: ProgressBarProps) {
  const colors = useColors();
  const barColor = color ?? colors.primary;
  const glow = glowColor ?? colors.primary + "60";
  const animatedWidth = useRef(new Animated.Value(0)).current;

  const clampedProgress = Math.min(1, Math.max(0, progress));

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: clampedProgress,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [clampedProgress]);

  return (
    <View style={[styles.track, { height, backgroundColor: colors.border, borderRadius: height / 2 }]}>
      <Animated.View
        style={[
          styles.fill,
          {
            height,
            borderRadius: height / 2,
            backgroundColor: barColor,
            width: animatedWidth.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
            }),
          },
          showGlow && {
            shadowColor: glow,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 1,
            shadowRadius: 6,
            elevation: 4,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
  },
});
