import React, { useEffect } from "react";
import { View, TouchableOpacity, ViewStyle } from "react-native";
import { Text } from "@/components";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Animated, { useAnimatedStyle, withTiming, useSharedValue } from "react-native-reanimated";

interface ExploreToggleProps {
  viewMode: "list" | "map";
  onToggle: (mode: "list" | "map") => void;
  style?: ViewStyle;
}

const ExploreToggle: React.FC<ExploreToggleProps> = ({ viewMode, onToggle, style }) => {
  const togglePosition = useSharedValue(viewMode === "list" ? 0 : 1);

  useEffect(() => {
    togglePosition.value = withTiming(viewMode === "list" ? 0 : 1, { duration: 200 });
  }, [viewMode]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: togglePosition.value * 96, // Assumes width/2 roughly
        },
      ],
    };
  });

  return (
    <View
      className="flex-row bg-neutral-100 rounded-full p-1 self-center"
      style={[{ width: 200 }, style]}
    >
      <Animated.View
        className="absolute top-1 left-1 bottom-1 w-[48%] bg-white rounded-full shadow-sm"
        style={animatedStyle}
      />
      <TouchableOpacity
        className="flex-1 flex-row items-center justify-center py-2 z-10"
        onPress={() => onToggle("list")}
      >
        <MaterialCommunityIcons
          name="format-list-bulleted"
          size={20}
          color={viewMode === "list" ? "#0F172A" : "#64748B"}
        />
        <Text
          className={`ml-2 text-sm ${viewMode === "list" ? "text-neutral-900 font-semibold" : "text-neutral-500"}`}
        >
          Lista
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        className="flex-1 flex-row items-center justify-center py-2 z-10"
        onPress={() => onToggle("map")}
      >
        <MaterialCommunityIcons
          name="map-outline"
          size={20}
          color={viewMode === "map" ? "#0F172A" : "#64748B"}
        />
        <Text
          className={`ml-2 text-sm ${viewMode === "map" ? "text-neutral-900 font-semibold" : "text-neutral-500"}`}
        >
          Mapa
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default ExploreToggle;
