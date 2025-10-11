import React from "react";
import { View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";

interface CardMetadataProps {
  distance?: string;
  date: string;
  duration?: number | null;
}

export const CardMetadata = React.memo<CardMetadataProps>(({ distance, date, duration }) => {
  return (
    <View className="flex-row items-center mb-2">
      {distance && (
        <>
          <MaterialCommunityIcons name="map-marker" size={14} color="#6B7280" />
          <Text className="text-sm text-neutral-500 ml-1 mr-3">{distance}</Text>
        </>
      )}
      <MaterialCommunityIcons name="calendar" size={14} color="#6B7280" />
      <Text className="text-sm text-neutral-500 ml-1">{date}</Text>
      {duration && <Text className="text-sm text-neutral-500 ml-1">- {duration}h</Text>}
    </View>
  );
});

CardMetadata.displayName = "CardMetadata";
