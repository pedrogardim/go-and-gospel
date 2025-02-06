import React, { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import MapView, { Region } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Point, Feature } from "geojson";

import { mapSettings } from "./settings";
import { Mission } from "@/mission/domain/Mission";
import { getCluster } from "./utils/getCluster";
import { Marker } from "./partials/Marker";
import { getLocation } from "@/maps/utils/location";

type MarkerType = Feature<Point, { id?: number }>;

interface MapWithMarkersProps {
  focused: number | null;
  setFocused: (index: number) => void;
  missions?: Mission[];
}

const MissionMap: React.FC<MapWithMarkersProps> = ({ focused, missions, setFocused, ...props }) => {
  const padding = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState<Region>({
    latitude: 0,
    longitude: 0,
    latitudeDelta: 0,
    longitudeDelta: 0,
  });

  const onMarkerPress = async (marker: MarkerType) => {
    const missionId = marker.properties.id;
    const markerCoordinates = marker.geometry.coordinates;
    const map = mapRef.current as MapView;
    // Is cluster
    if (!missionId) {
      const newZoom = ((await map.getCamera()).zoom || 0) + 3;
      map.animateCamera({
        center: { latitude: markerCoordinates[1], longitude: markerCoordinates[0] },
        heading: 0,
        pitch: 0,
        zoom: newZoom,
      });
      return;
    }
    setFocused(missionId);
  };

  useEffect(() => {
    if (!missions || missions.length === 0 || !focused) return;
    const map = mapRef.current as MapView;
    const mission = missions.find((m) => m.id === focused);
    if (!mission) return;
    map.animateCamera({
      center: {
        latitude: mission.lat as number,
        longitude: mission.long as number,
      },
    });
  }, [focused]);

  useEffect(() => {
    const map = mapRef.current as MapView;
    getLocation().then((coords) => {
      if (coords) {
        map.animateCamera({
          center: {
            latitude: coords.latitude as number,
            longitude: coords.longitude as number,
          },
        });
      }
    });
  }, []);

  const cluster = useMemo(
    () => (missions ? getCluster(missions, region) : { markers: [] }),
    [region, missions]
  );

  return (
    <View className="justify-center flex-1">
      <MapView
        className="flex-1"
        {...props}
        {...mapSettings}
        mapPadding={padding}
        ref={mapRef}
        showsUserLocation={true}
        onRegionChange={setRegion}
      >
        {cluster.markers.map((marker: MarkerType, index: number) => (
          <Marker
            marker={marker}
            mission={missions?.find((m) => m.id === marker.properties.id)}
            key={marker.properties.id || marker.geometry.coordinates[0]}
            onPress={(e) => onMarkerPress(marker)}
          />
        ))}

        {/* {missions?.map(({ lat, long }, index) => (
          <Marker
            key={index}
            coordinate={{ latitude: lat, longitude: long } as LatLng}
            onPress={() => setFocused(index)}
          />
        ))} */}
      </MapView>
    </View>
  );
};

export default MissionMap;
