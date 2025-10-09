import React from "react";
import { Marker as RNMapMarker } from "react-native-maps";
import { View, TouchableOpacity, Platform } from "react-native";
import { Icon, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";

interface OpportunityMarkerProps {
  opportunity: Opportunity;
  focused?: boolean;
  onPress?: () => void;
}

export const OpportunityMarker: React.FC<OpportunityMarkerProps> = ({
  opportunity,
  focused,
  onPress,
}) => {
  if (!opportunity.lat || !opportunity.long) return null;

  const MarkerContent = (
    <View
      className={`p-2 rounded-full ${
        focused ? "bg-blue-500 scale-125" : "bg-red-500"
      } items-center justify-center shadow-lg`}
      style={{
        transform: [{ scale: focused ? 1.25 : 1 }],
      }}
    >
      <Icon name="map-marker" className="text-white text-2xl" />
    </View>
  );

  if (Platform.OS === "web") {
    // For web version, return a simple touchable component
    return (
      <TouchableOpacity
        onPress={onPress}
        style={{
          position: "absolute",
          transform: "translate(-50%, -100%)",
        }}
      >
        {MarkerContent}
      </TouchableOpacity>
    );
  }

  return (
    <RNMapMarker
      coordinate={{
        latitude: opportunity.lat,
        longitude: opportunity.long,
      }}
      onPress={onPress}
    >
      {MarkerContent}
    </RNMapMarker>
  );
};
