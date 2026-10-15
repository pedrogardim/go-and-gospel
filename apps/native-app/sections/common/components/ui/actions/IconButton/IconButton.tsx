import React from "react";
import { TouchableOpacity, View } from "react-native";
import Icon, { MaterialIconType } from "../../foundation/Icon/Icon";
import clsx from "clsx";

export interface IconButtonProps {
  variant?: "primary" | "secondary" | "success" | "warning" | "danger" | "transparent";
  size?: "medium" | "small";
  disabled?: boolean;
  icon: MaterialIconType;
  onPress?: () => void;
  className?: string;
  style?: any;
  testID?: string;
}

const IconButton: React.FC<IconButtonProps> = ({
  variant = "transparent",
  size = "small",
  disabled = false,
  icon,
  onPress = () => {},
  className,
  style,
  testID,
}) => {
  const buttonClasses = clsx(
    // Base styles
    "rounded-full aspect-square flex justify-center items-center self-center",
    // Size variants
    {
      "w-12 h-12": size === "small" && variant !== "transparent",
      "w-14 h-14": size === "medium" && variant !== "transparent",
      "w-8 h-8": variant === "transparent",
    },
    // Background color variants - enabled
    {
      "bg-primary": variant === "primary" && !disabled,
      "bg-stone-500": variant === "secondary" && !disabled,
      "bg-lime-500": variant === "success" && !disabled,
      "bg-yellow-500": variant === "warning" && !disabled,
      "bg-red-500": variant === "danger" && !disabled,
      "bg-transparent": variant === "transparent",
    },
    // Background color variants - disabled
    {
      "bg-neutral-400": variant === "primary" && disabled,
      "bg-stone-950": variant === "secondary" && disabled,
      "bg-lime-950": variant === "success" && disabled,
      "bg-yellow-950": variant === "warning" && disabled,
      "bg-red-950": variant === "danger" && disabled,
    },
    // Shadow for non-transparent and non-secondary variants
    {
      "shadow-sm": variant !== "transparent" && variant !== "secondary",
    },
    // Opacity for disabled state
    {
      "opacity-50": disabled && variant !== "transparent",
    },
    // Custom className
    className
  );

  const iconClasses = clsx(
    // Size classes
    size === "medium" ? "text-3xl" : "text-2xl",
    // Color classes
    {
      "text-white":
        (variant === "primary" && !disabled) ||
        (variant === "success" && !disabled) ||
        (variant === "warning" && !disabled) ||
        (variant === "danger" && !disabled),
      "text-gray-700": variant === "secondary" || variant === "transparent",
    }
  );

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.6}
      style={style}
      testID={testID}
    >
      <View className={buttonClasses}>
        <Icon name={icon} className={iconClasses} />
      </View>
    </TouchableOpacity>
  );
};

export default IconButton;
