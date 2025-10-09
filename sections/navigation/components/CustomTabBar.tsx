import React from "react";
import { View, TouchableOpacity, Text, Platform } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  return (
    <View
      className={`absolute bottom-0 left-0 right-0 px-5 max-w-screen-sm mx-auto ${
        Platform.OS === "ios" ? "pb-[30px]" : "pb-5"
      }`}
    >
      <View className="flex-row bg-white rounded-full py-3 px-3 shadow-lg justify-between">
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: "tabLongPress",
              target: route.key,
            });
          };

          // Get icon name from options
          const iconName = options.tabBarIcon
            ? ((options.tabBarIcon as any)({ focused: isFocused, color: "", size: 24 }) as any)
                ?.props?.name
            : "circle";

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              className="flex-1 items-center justify-center"
            >
              <View
                className={`flex-row items-center justify-center py-2 px-3 rounded-full gap-1.5 ${
                  isFocused ? "bg-indigo-50" : ""
                }`}
              >
                <MaterialCommunityIcons
                  name={iconName}
                  size={24}
                  color={isFocused ? "#4f46e5" : "#9ca3af"}
                />
                {isFocused && (
                  <Text
                    className={`text-xs font-semibold ${
                      isFocused ? "text-indigo-600" : "text-neutral-400"
                    }`}
                  >
                    {options.title}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
