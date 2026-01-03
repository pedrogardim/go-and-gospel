import React from "react";
import { View, TouchableOpacity, Text, Platform } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function CustomTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View
      className="bg-white border-t border-neutral-100"
      style={{
        paddingBottom: bottom > 0 ? bottom : 12,
        ...(Platform.OS === "web" && {
          maxWidth: 640,
          alignSelf: "center",
          width: "100%",
        }),
      }}
    >
      <View className="flex-row justify-around items-center pt-3">
        {state.routes
          .filter((route) => {
            // Only show routes that have a title (visible routes have titles, hidden ones don't)
            const { options } = descriptors[route.key];
            return options.title && options.title.length > 0;
          })
          .map((route) => {
            const { options } = descriptors[route.key];
            // Find the actual index in the original routes array for focus state
            const originalIndex = state.routes.findIndex((r) => r.key === route.key);
            const isFocused = state.index === originalIndex;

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

          // Resolve icon name
          const iconName = options.tabBarIcon
            ? ((options.tabBarIcon as any)({
                focused: isFocused,
                color: "",
                size: 24,
              }) as any)?.props?.name
            : "circle";

          // For future: dynamic badge count
          const badgeCount = route.name === "applications" ? 0 : 0;

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              activeOpacity={0.7}
              className="items-center justify-center flex-1"
            >
              <View className="items-center relative">
                <Ionicons
                  name={iconName as any}
                  size={24}
                  color={isFocused ? "#1E3A8A" : "#9CA3AF"}
                />
                {badgeCount > 0 && (
                  <View className="absolute -top-1 -right-1 bg-red-500 rounded-full w-4 h-4 items-center justify-center border-2 border-white">
                    <Text className="text-white text-[8px] font-bold">
                      {badgeCount}
                    </Text>
                  </View>
                )}
                <Text
                  className={`text-[10px] mt-1 font-medium ${
                    isFocused ? "text-primary" : "text-neutral-400"
                  }`}
                  style={{ fontFamily: "Quicksand_500Medium" }}
                >
                  {options.title}
                </Text>
                {isFocused && (
                  <View className="absolute -bottom-2 w-1 h-1 rounded-full bg-primary" />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
