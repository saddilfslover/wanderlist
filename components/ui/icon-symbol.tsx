import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  // Navigation
  "house.fill": "home",
  "map.fill": "map",
  "person.fill": "person",
  "list.bullet": "format-list-bulleted",
  // Actions
  "plus": "add",
  "plus.circle.fill": "add-circle",
  "pencil": "edit",
  "trash": "delete",
  "checkmark": "check",
  "checkmark.circle.fill": "check-circle",
  "xmark": "close",
  "xmark.circle.fill": "cancel",
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  "chevron.down": "expand-more",
  "chevron.up": "expand-less",
  "arrow.left": "arrow-back",
  // Places
  "mappin.fill": "place",
  "mappin.and.ellipse": "location-on",
  "globe": "public",
  "building.2.fill": "location-city",
  "cup.and.saucer.fill": "local-cafe",
  "star.fill": "star",
  "mountain.2.fill": "terrain",
  "beach.umbrella": "beach-access",
  "photo.fill": "photo",
  // Savings
  "banknote.fill": "payments",
  "creditcard.fill": "credit-card",
  "chart.bar.fill": "bar-chart",
  "dollarsign.circle.fill": "monetization-on",
  "arrow.up.circle.fill": "arrow-circle-up",
  "target": "gps-fixed",
  // Status
  "eye.fill": "visibility",
  "eye.slash.fill": "visibility-off",
  "heart.fill": "favorite",
  "bookmark.fill": "bookmark",
  "flag.fill": "flag",
  "bell.fill": "notifications",
  "magnifyingglass": "search",
  "slider.horizontal.3": "tune",
  "ellipsis": "more-horiz",
  "ellipsis.circle": "more-vert",
  // Profile
  "gear": "settings",
  "arrow.right.square.fill": "logout",
  "person.circle.fill": "account-circle",
  "envelope.fill": "email",
  "lock.fill": "lock",
  // Misc
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "sparkles": "auto-awesome",
  "trophy.fill": "emoji-events",
  "airplane": "flight",
  "camera.fill": "camera-alt",
} as unknown as IconMapping;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
