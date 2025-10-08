import React from "react";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Icon as VectorIconsIconType } from "@expo/vector-icons/build/createIconSet";
import { Platform } from "react-native";
import clsx from "clsx";

type ExtractIconType<T> = T extends VectorIconsIconType<infer U, any> ? U : never;

export type MaterialIconType = ExtractIconType<typeof MaterialCommunityIcons>;

export interface IconProps {
  name: MaterialIconType;
  style?: object[];
  className?: string;
  onPress?: VoidFunction;
}

const Icon: React.FC<IconProps> = ({ style, name, onPress, className }) => {
  // Para web, necesitamos usar fontSize como string para que styleq lo acepte
  const baseStyle = {
    fontSize: Platform.OS === "web" ? "24px" : 24,
    color: "black",
  };

  const parsedStyle = {
    ...baseStyle,
    ...(style && (style.flat(Infinity) as object[]).reduce((a, b) => ({ ...a, ...b }))),
  } as any;

  return (
    <MaterialCommunityIcons
      onPress={onPress}
      name={name}
      style={parsedStyle}
      className={clsx(className)}
    />
  );
};

export default Icon;
