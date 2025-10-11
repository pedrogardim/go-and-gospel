import React from "react";
import { View, TouchableOpacity, Text, Platform } from "react-native";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

export function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      className="absolute bottom-0 left-0 right-0 px-5 pb-2"
      style={{
        marginBottom: bottom,
        ...(Platform.OS === "web" && {
          maxWidth: 640, // max-w-screen-sm equivalent
          alignSelf: "center",
        }),
      }}
    >
      <View className="flex-row bg-white rounded-full py-2 px-3 justify-between items-center"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 25,
        elevation: 10,
      }}
      >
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
            >
              <View className={`flex-row items-center rounded-full ${isFocused ? "shadow" : ""}`}>
                {isFocused ? (
                  <LinearGradient
                    colors={["#0EA5E9", "#1E3A8A"]}
                    start={{ x: 0, y: -1 }}
                    end={{ x: 0, y: 1 }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      paddingVertical: 12,
                      paddingHorizontal: 12,
                      borderRadius: 9999,
                      gap: 6,
                    }}
                  >
                    <MaterialCommunityIcons name={iconName} size={28} color="#FFFFFF" />
                    <Text className="font-bold text-white">{options.title}</Text>
                  </LinearGradient>
                ) : (
                  <>
                    <MaterialCommunityIcons name={iconName} size={28} color="#9ca3af" />
                  </>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
