import { useColors } from "@/hooks/use-colors";
import { StyleSheet, View, type ViewProps } from "react-native";

interface GlassCardProps extends ViewProps {
  elevated?: boolean;
  noPadding?: boolean;
}

export function GlassCard({ children, style, elevated = false, noPadding = false, ...props }: GlassCardProps) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: elevated ? colors.surfaceElevated : colors.surface,
          borderColor: colors.glassBorder,
        },
        !noPadding && styles.padding,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
  },
  padding: {
    padding: 16,
  },
});
