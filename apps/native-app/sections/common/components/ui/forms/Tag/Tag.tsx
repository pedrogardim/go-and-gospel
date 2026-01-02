import React from "react";
import { TouchableOpacity } from "react-native";
import clsx from "clsx";
import colors from "tailwindcss/colors";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Text from "../../foundation/Text/Text";
import Icon, { MaterialIconType } from "../../foundation/Icon/Icon";

export interface TagProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  compact?: boolean;
  icon?: MaterialIconType;
  color?: keyof typeof colors;
  className?: string;
  style?: object[];
}

const Tag: React.FC<TagProps> = ({
  label,
  selected,
  onPress,
  onLongPress,
  compact,
  color,
  icon,
  style,
  className,
}) => {
  // Default style (filter style) - px-4 py-2 for normal, px-2 py-[2px] for compact
  const paddingClasses = compact ? "px-2 py-[2px]" : "px-4 py-2";
  const iconSize = compact ? 14 : 16;
  const textSize = compact ? "text-xs" : "text-sm";

  // Default filter style (new default)
  return (
    <TouchableOpacity
      onPress={onPress && onPress}
      onLongPress={onLongPress && onLongPress}
      disabled={!onPress}
      className={clsx(
        paddingClasses,
        "rounded-full border flex-row items-center gap-2",
        selected ? "bg-primary-50 border-primary-200" : "bg-white border-neutral-200",
        className
      )}
      style={style}
    >
      {icon && (
        <MaterialCommunityIcons
          name={icon as any}
          size={iconSize}
          color={selected ? "#0EA5E9" : "#64748B"}
        />
      )}
      <Text
        className={clsx(
          textSize,
          "font-medium",
          selected ? "text-primary-900" : "text-neutral-700"
        )}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default Tag;
