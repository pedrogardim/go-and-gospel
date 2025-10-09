import React from "react";
import { Marker as RNMapMarker } from "react-native-maps";
import { View, TouchableOpacity, Platform } from "react-native";
import { Text } from "@/components";

interface ClusterMarkerProps {
  cluster: any;
  onPress?: () => void;
}

export const ClusterMarker: React.FC<ClusterMarkerProps> = ({ cluster, onPress }) => {
  const [longitude, latitude] = cluster.geometry.coordinates;
  const pointCount = cluster.properties.point_count;

  const size = pointCount < 10 ? 40 : pointCount < 50 ? 50 : 60;

  const ClusterContent = (
    <View
      className="bg-blue-600 rounded-full items-center justify-center shadow-lg"
      style={{ width: size, height: size }}
    >
      <Text className="text-white font-bold text-sm">{pointCount}</Text>
    </View>
  );

  if (Platform.OS === "web") {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={{
          position: "absolute",
          transform: "translate(-50%, -50%)",
        }}
      >
        {ClusterContent}
      </TouchableOpacity>
    );
  }

  return (
    <RNMapMarker coordinate={{ latitude, longitude }} onPress={onPress}>
      {ClusterContent}
    </RNMapMarker>
  );
};
