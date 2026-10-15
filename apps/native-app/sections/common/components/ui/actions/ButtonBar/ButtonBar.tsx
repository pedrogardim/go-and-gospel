import React from "react";
import { View, ViewProps, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import clsx from "clsx";

import { Text } from "../../foundation/Text/Text";
import { MaterialIconType } from "../../foundation/Icon/Icon";

export type ButtonBarOption<T extends string> = {
  label: string;
  value: T;
  icon: MaterialIconType;
  testID?: string;
};

export interface ButtonBarProps<T extends string> extends ViewProps {
  options: ButtonBarOption<T>[];
  selected: string;
  onPress: (value: T) => void;
  /** Segmented control style (white active, gray container) */
  segmented?: boolean;
}

const ButtonBar = <T extends string>({
  selected,
  options,
  onPress,
  style,
  segmented = false,
}: ButtonBarProps<T>) => {
  return (
    <View className="h-10 bg-neutral-100 rounded-lg flex-row p-1 gap-1" style={style}>
      {options.map(({ label, icon, value, testID }: ButtonBarOption<T>) => {
        const isSelected = selected === value;
        return (
          <Pressable
            key={value}
            onPress={() => onPress(value)}
            className="flex-1"
            testID={testID}
          >
            {({ pressed }) => (
              <View
                className={clsx(
                  "flex-1 flex-row items-center justify-center gap-2 rounded-md",
                  isSelected && "bg-white",
                  pressed && "opacity-70"
                )}
                style={
                  isSelected
                    ? {
                        shadowColor: "#000",
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.05,
                        shadowRadius: 2,
                        elevation: 1,
                      }
                    : undefined
                }
              >
                <MaterialCommunityIcons
                  name={icon as any}
                  size={20}
                  color={isSelected ? "#171717" : "#737373"}
                />
                <Text
                  className={clsx(
                    "text-sm font-medium",
                    isSelected ? "text-neutral-900" : "text-neutral-500"
                  )}
                >
                  {label}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
};

export default ButtonBar;
