import React from "react";
import { TouchableOpacity, View } from "react-native";
import clsx from "clsx";
import colors from "tailwindcss/colors";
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
  return (
    <TouchableOpacity
      onPress={onPress && onPress}
      onLongPress={onLongPress && onLongPress}
      disabled={!onPress}
    >
      <View
        className={clsx(
          "flex-row rounded-full items-center",
          "self-start gap-x-1",
          className,
          compact ? "px-2 py-[2px]" : "py-2 px-3"
        )}
        style={[
          style,
          color && {
            backgroundColor: colors[selected ? color : "neutral"][selected ? 200 : 200],
            borderColor: colors[selected ? color : "neutral"][selected ? 400 : 600],
            shadowColor: colors[selected ? color : "neutral"][selected ? 400 : 600],
          },
        ]}
      >
        {icon && (
          <Icon
            name={icon}
            className={clsx(
              "mr-1",
              selected ? "text-neutral-700" : "text-neutral-400",
              compact ? "text-xs" : "text-sm"
            )}
            style={[
              {
                ...(color && {
                  color: colors[selected ? color : "neutral"][selected ? 600 : 500],
                }),
              },
            ]}
          />
        )}
        <Text
          className={clsx(
            selected ? "text-neutral-700" : "text-neutral-400",
            compact ? "text-xs" : "text-md"
          )}
          numberOfLines={1}
          style={{
            ...(color && {
              color: colors[selected ? color : "neutral"][selected ? 600 : 500],
            }),
          }}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default Tag;
