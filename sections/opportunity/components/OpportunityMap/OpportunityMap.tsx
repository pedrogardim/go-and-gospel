import React, { useEffect, useRef, useState } from "react";
import { Dimensions, View } from "react-native";
import MapView, { Marker, Region } from "react-native-maps";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { Opportunity } from "@/opportunity/domain/Opportunity";
import { mapSettings } from "./settings";
import { ClusterMarker } from "./partials/ClusterMarker";
import { OpportunityMarker } from "./partials/Marker";
import { getCluster } from "./utils/getCluster";

interface OpportunityMapProps {
  opportunities: Opportunity[];
  focused?: string | null;
  onMarkerPress?: (opportunity: Opportunity) => void;
  onMapPress?: () => void;
  userLocation?: { latitude: number; longitude: number };
}

const { width, height } = Dimensions.get("window");

const OpportunityMap: React.FC<OpportunityMapProps> = ({
  opportunities,
  focused,
  onMarkerPress,
  onMapPress,
  userLocation,
}) => {
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState<Region>({
    latitude: userLocation?.latitude || 0,
    longitude: userLocation?.longitude || 0,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const clusters = getCluster(opportunities, region);

  useEffect(() => {
    if (userLocation) {
      mapRef.current?.animateToRegion({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
    }
  }, [userLocation]);

  useEffect(() => {
    if (focused !== undefined) {
      const opportunity = opportunities.find((o) => o.id === focused);
      if (opportunity && opportunity.lat && opportunity.long) {
        mapRef.current?.animateToRegion({
          latitude: opportunity.lat,
          longitude: opportunity.long,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      }
    }
  }, [focused]);

  return (
    <View className="flex-1">
      <MapView
        ref={mapRef}
        className="flex-1"
        initialRegion={region}
        onRegionChangeComplete={setRegion}
        showsUserLocation
        provider="google"
        customMapStyle={mapSettings.customMapStyle}
        onPress={onMapPress}
      >
        {clusters.map((cluster) =>
          cluster.properties.cluster ? (
            <ClusterMarker
              key={`cluster-${cluster.properties.cluster_id}`}
              cluster={cluster}
              onPress={() => {
                const [longitude, latitude] = cluster.geometry.coordinates;
                mapRef.current?.animateToRegion({
                  latitude,
                  longitude,
                  latitudeDelta: region.latitudeDelta / 2,
                  longitudeDelta: region.longitudeDelta / 2,
                });
              }}
            />
          ) : (
            <OpportunityMarker
              key={cluster.properties.id}
              opportunity={cluster.properties as Opportunity}
              focused={focused === cluster.properties.id}
              onPress={() => onMarkerPress?.(cluster.properties as Opportunity)}
            />
          )
        )}
      </MapView>
    </View>
  );
};

export default OpportunityMap;
