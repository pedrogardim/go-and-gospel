import React from "react";
import { TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Text } from "../../foundation/Text/Text";
import Icon, { MaterialIconType } from "../../foundation/Icon/Icon";
import clsx from "clsx";

export interface ButtonProps {
  variant?:
    | "primary"
    | "secondary"
    | "success"
    | "warning"
    | "danger"
    | "text"
    | "gradient"
    | "link";
  size?: "medium" | "small" | "large";
  disabled?: boolean;
  icon?: MaterialIconType | null;
  label: string | React.ReactNode | null;
  block?: boolean;
  onPress?: () => void;
  className?: string;
  testID?: string;
  /** Gradient colors (only used when variant="gradient"). Default: blue gradient */
  gradientColors?: string[];
  /** Gradient direction. Default: horizontal left to right */
  gradientStart?: { x: number; y: number };
  gradientEnd?: { x: number; y: number };
}

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "medium",
  disabled = false,
  icon,
  label,
  block = true,
  onPress = () => {},
  className,
  testID,
  gradientColors = ["#0EA5E9", "#1E3A8A"],
  gradientStart = { x: 0, y: -1 },
  gradientEnd = { x: 0, y: 1 },
}) => {
  const buttonClasses = clsx(
    // Base styles
    "flex justify-center flex-row items-center",
    {
      "rounded-full": variant !== "link",
    },

    // Block vs inline
    {
      "self-stretch": block && label,
      "self-center": !block || !label,
    },

    // Padding based on size and icon presence
    {
      // Link variant - minimal padding
      "px-0 py-2": variant === "link",
      // Small size - reduce padding for secondary to compensate for border
      "px-6 py-1.5":
        size === "small" &&
        (!icon || !label) &&
        variant !== "link" &&
        variant === "secondary" &&
        !disabled,
      "pl-6 pr-5 py-1.5":
        size === "small" &&
        icon &&
        label &&
        variant !== "link" &&
        variant === "secondary" &&
        !disabled,
      "px-6 py-2":
        size === "small" && (!icon || !label) && variant !== "link" && variant !== "secondary",
      "pl-6 pr-5 py-2":
        size === "small" && icon && label && variant !== "link" && variant !== "secondary",
      // Medium size - reduce padding for secondary to compensate for border
      "px-9 py-2":
        (size === "medium" || size === "large") &&
        (!icon || !label) &&
        variant !== "link" &&
        variant === "secondary" &&
        !disabled,
      "pl-9 pr-7 py-2":
        (size === "medium" || size === "large") &&
        icon &&
        label &&
        variant !== "link" &&
        variant === "secondary" &&
        !disabled,
      "px-9 py-3":
        (size === "medium" || size === "large") &&
        (!icon || !label) &&
        variant !== "link" &&
        variant !== "secondary",
      "pl-9 pr-7 py-3":
        (size === "medium" || size === "large") &&
        icon &&
        label &&
        variant !== "link" &&
        variant !== "secondary",
    },

    // Background colors - enabled state
    {
      "bg-primary": variant === "primary" && !disabled,
      "border border-primary border-2": variant === "secondary" && !disabled,
      "bg-lime-500": variant === "success" && !disabled,
      "bg-yellow-500": variant === "warning" && !disabled,
      "bg-red-500": variant === "danger" && !disabled,
      "bg-transparent": variant === "text" || variant === "gradient" || variant === "link",
    },

    // Background colors - disabled state
    {
      "bg-primary-dark": variant === "primary" && disabled,
      "bg-secondary-dark": variant === "secondary" && disabled,
      "bg-lime-950": variant === "success" && disabled,
      "bg-yellow-950": variant === "warning" && disabled,
      "bg-red-950": variant === "danger" && disabled,
    },

    // Shadow
    {
      "shadow-sm":
        variant !== "text" &&
        variant !== "secondary" &&
        variant !== "gradient" &&
        variant !== "link",
    },

    // Opacity for disabled
    {
      "opacity-60": disabled && variant !== "text" && variant !== "link",
    },

    // Custom className
    className
  );

  const iconClasses = clsx(size === "small" ? "text-base" : "text-xl", {
    "text-white":
      variant === "primary" ||
      variant === "success" ||
      variant === "warning" ||
      variant === "danger" ||
      variant === "gradient",
    "text-primary": variant === "secondary" || variant === "link",
    "text-neutral-500": variant === "text",
  });

  const textClasses = clsx(
    "font-bold",
    {
      "text-base": size === "small" || size === "medium",
      "text-lg": size === "large",
    },
    {
      "text-white":
        variant === "primary" ||
        variant === "success" ||
        variant === "warning" ||
        variant === "danger" ||
        variant === "gradient",
      "text-primary": variant === "secondary" || variant === "link",
      "text-neutral-500": variant === "text",
    },
    {
      "ml-2": icon && label,
    }
  );

  // Render gradient button
  if (variant === "gradient" && !disabled) {
    return (
      <TouchableOpacity testID={testID} activeOpacity={0.8} onPress={onPress} disabled={disabled}>
        <LinearGradient
          colors={gradientColors}
          start={gradientStart}
          end={gradientEnd}
          className={clsx(buttonClasses, "shadow-lg")}
        >
          {icon && <Icon name={icon} className={iconClasses} />}
          {label && (
            <Text className={textClasses} numberOfLines={1}>
              {label}
            </Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // Render standard button
  return (
    <TouchableOpacity
      testID={testID}
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled}
      className={buttonClasses}
    >
      {icon && <Icon name={icon} className={iconClasses} />}
      {label && (
        <Text className={textClasses} numberOfLines={1}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
};

export default Button;
