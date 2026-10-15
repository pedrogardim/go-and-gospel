import React from "react";
import { View } from "react-native";
import clsx from "clsx";
import colors from "tailwindcss/colors";
import Tag from "../Tag/Tag";
import Text from "../../foundation/Text/Text";
import { MaterialIconType } from "../../foundation/Icon/Icon";
import { Control, useController } from "react-hook-form";

export type TagCloudOption = {
  label: string;
  value: string | number;
  icon?: MaterialIconType;
  color?: keyof typeof colors;
};

export interface TagCloudProps {
  options: TagCloudOption[];
  allSelected?: boolean;
  selection?: string[];
  onSelect?: (value: string) => void;
  label?: string;
  compact?: boolean;
  max?: number;
  name?: string;
  control?: Control<any, any>;
  hasMain?: boolean;
  className?: string;
  style?: object[];
}

const TagCloud: React.FC<TagCloudProps> = ({
  options,
  allSelected,
  selection,
  onSelect,
  label,
  compact,
  max,
  name = "",
  control,
  hasMain,
  className,
  style,
}) => {
  const { field, fieldState } = control
    ? useController({ control, defaultValue: [], name })
    : { field: null, fieldState: {} };

  const values = selection || (control ? field?.value : []) || [];
  const { error: fieldError } = fieldState;
  const error = fieldError?.message;

  const onPressHandler = (value: string | number) => {
    if (onSelect) {
      onSelect(value as string);
    } else if (field) {
      const current = field.value ?? [];
      field.onChange(
        current.includes(value)
          ? current.filter((v: string | number) => v !== value)
          : [...(max ? [...current].reverse().slice(0, max - 1) : current), value]
      );
    }
  };

  const onLongPressHandler = (value: string | number) => {
    if (!field) return;
    const current = field.value ?? [];
    const data = current.filter((item: string | number) => item !== value);
    data.unshift(value);
    field.onChange(data);
  };

  return (
    <View style={style} className={className}>
      {(!!error || label) && (
        <Text className={clsx("text-xs text-gray-500 mb-2 font-medium", error && "text-red-500")}>
          {error || label}
        </Text>
      )}
      <View className={clsx("flex flex-row flex-wrap")}>
        {options.map((item: TagCloudOption, index: number) => (
          <Tag
            key={index}
            label={item.label}
            onPress={() => onPressHandler(item.value)}
            onLongPress={() => onLongPressHandler(item.value)}
            selected={allSelected || (values && values.includes(item.value))}
            compact={compact}
            icon={item.icon}
            color={item.color}
            className={clsx(
              compact ? "m-[1px]" : "m-1",
              values[0] === item.value && hasMain && "border px-[7px] py-[3px] shadow"
            )}
          />
        ))}
      </View>
    </View>
  );
};

export default TagCloud;
