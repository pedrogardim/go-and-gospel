import React, { useMemo } from "react";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Icon as VectorIconsIconType } from "@expo/vector-icons/build/createIconSet";
import { StyleSheet } from "react-native";
import colors from "tailwindcss/colors";

type ExtractIconType<T> = T extends VectorIconsIconType<infer U, any> ? U : never;

export type MaterialIconType = ExtractIconType<typeof MaterialCommunityIcons>;

export interface IconProps {
  name: MaterialIconType;
  style?: object[];
  className?: string;
  onPress?: VoidFunction;
}

// Map of Tailwind text size classes to icon sizes
const sizeMap: Record<string, number> = {
  "text-xs": 12,
  "text-sm": 14,
  "text-base": 16,
  "text-lg": 18,
  "text-xl": 20,
  "text-2xl": 24,
  "text-3xl": 30,
  "text-4xl": 36,
  "text-5xl": 48,
  "text-6xl": 60,
};

// Map of Tailwind color classes to actual colors
const colorMap: Record<string, string> = {
  "text-black": "#000000",
  "text-white": "#ffffff",
  "text-primary": "#1E3A8A",
  "text-secondary": "#0EA5E9",
  "text-accent": "#F59E0B",
  "text-muted": "#6B7280",
  "text-gray-500": colors.gray[500],
  "text-gray-600": colors.gray[600],
  "text-gray-700": colors.gray[700],
  "text-neutral-400": colors.neutral[400],
  "text-neutral-500": colors.neutral[500],
  "text-neutral-600": colors.neutral[600],
  "text-neutral-700": colors.neutral[700],
  "text-stone-500": colors.stone[500],
  "text-stone-600": colors.stone[600],
  "text-red-500": colors.red[500],
  "text-red-600": colors.red[600],
  "text-yellow-500": colors.yellow[500],
  "text-yellow-600": colors.yellow[600],
  "text-amber-400": colors.amber[400],
  "text-neutral-300": colors.neutral[300],
  "text-lime-500": colors.lime[500],
  "text-lime-600": colors.lime[600],
  "text-indigo-500": colors.indigo[500],
  "text-indigo-600": colors.indigo[600],
  "text-green-500": colors.green[500],
  "text-green-600": colors.green[600],
  "text-green-700": colors.green[700],
};

const parseClassName = (className?: string) => {
  if (!className) return { size: 24, color: undefined };

  const classes = className.split(" ");
  let size = 24;
  let color: string | undefined;

  for (const cls of classes) {
    if (sizeMap[cls]) {
      size = sizeMap[cls];
    }
    if (colorMap[cls]) {
      color = colorMap[cls];
    }
  }

  return { size, color };
};

const Icon: React.FC<IconProps> = ({ style, name, onPress, className }) => {
  const { size, color } = useMemo(() => parseClassName(className), [className]);

  const flatStyle = useMemo(() => {
    if (!style) return {};
    return StyleSheet.flatten(style as any);
  }, [style]);

  return (
    <MaterialCommunityIcons
      className={className}
      onPress={onPress}
      name={name}
      size={flatStyle.fontSize || size}
      color={flatStyle.color || color}
      style={flatStyle}
    />
  );
};

export default Icon;
