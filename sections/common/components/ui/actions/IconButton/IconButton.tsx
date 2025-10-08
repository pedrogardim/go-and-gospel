import React, { useMemo } from "react";
import { TouchableOpacity, StyleSheet } from "react-native";
import Icon, { MaterialIconType } from "../../foundation/Icon/Icon";
import colors from "tailwindcss/colors";

import clsx from "clsx";

export interface IconButtonProps {
  variant?: "primary" | "secondary" | "success" | "warning" | "danger" | "transparent";
  size?: "medium" | "small";
  disabled?: boolean;
  icon: MaterialIconType;
  onPress?: () => void;
  style?: any[];
  className?: string;
}

const IconButton: React.FC<IconButtonProps> = ({
  variant = "transparent",
  size = "small",
  disabled = false,
  icon,
  onPress = () => {},
  style,
  className,
}) => {
  const variantStyles = useMemo(() => {
    const bgColors = {
      primary: {
        disabled: colors.neutral[400],
        enabled: colors.indigo[500],
      },
      secondary: {
        disabled: colors.stone[950],
        enabled: colors.stone[500],
      },
      success: {
        disabled: colors.lime[950],
        enabled: colors.lime[500],
      },
      warning: {
        disabled: colors.yellow[950],
        enabled: colors.yellow[500],
      },
      danger: {
        disabled: colors.red[950],
        enabled: colors.red[500],
      },
      transparent: {
        disabled: "transparent",
        enabled: "transparent",
      },
    };

    const sizeValues = {
      small: { width: 48, height: 48 },
      medium: { width: 56, height: 56 },
    };

    return {
      backgroundColor: bgColors[variant][disabled ? "disabled" : "enabled"],
      ...(variant !== "transparent" ? sizeValues[size] : { width: 32, height: 32 }),
    };
  }, [variant, size, disabled]);

  const shadowStyle = useMemo(() => {
    if (variant !== "transparent" && variant !== "secondary") {
      return {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
      };
    }
    return {};
  }, [variant]);

  const flatStyle = useMemo(() => {
    if (!style) return {};
    return StyleSheet.flatten(style as any);
  }, [style]);

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.6}
      style={[styles.button, variantStyles, shadowStyle, flatStyle]}
      className={className}
    >
      <Icon
        name={icon}
        className={clsx(
          size === "medium" ? "text-3xl" : "text-2xl",
          variant === "primary" && "text-white"
        )}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 9999,
    aspectRatio: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },
});

export default IconButton;
