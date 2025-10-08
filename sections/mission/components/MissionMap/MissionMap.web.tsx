import React, { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import Map, { MapRef, Marker, NavigationControl } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import colors from "tailwindcss/colors";

import { Mission } from "@/mission/domain/Mission";
import { missionTypes } from "@/mission/domain/MissionType";
import { getCluster } from "./utils/getCluster";
import { getLocation } from "@/maps/utils/location";
import { Icon } from "@/components";

type MarkerType = any;

interface MapWithMarkersProps {
  focused: number | null;
  setFocused: (index: number) => void;
  missions?: Mission[];
}

const MissionMap: React.FC<MapWithMarkersProps> = ({ focused, missions, setFocused }) => {
  const mapRef = useRef<MapRef>(null);
  const [viewState, setViewState] = useState({
    longitude: 0,
    latitude: 0,
    zoom: 10,
  });

  const onMarkerClick = async (marker: MarkerType) => {
    const missionId = marker.properties.id;
    const markerCoordinates = marker.geometry.coordinates;

    // Es un cluster
    if (!missionId) {
      const newZoom = viewState.zoom + 3;
      mapRef.current?.flyTo({
        center: [markerCoordinates[0], markerCoordinates[1]],
        zoom: newZoom,
        duration: 1000,
      });
      return;
    }
    setFocused(missionId);
  };

  useEffect(() => {
    if (!missions || missions.length === 0 || !focused) return;
    const mission = missions.find((m) => m.id === focused);
    if (!mission) return;

    mapRef.current?.flyTo({
      center: [mission.long as number, mission.lat as number],
      zoom: 15,
      duration: 1000,
    });
  }, [focused]);

  useEffect(() => {
    getLocation().then((coords) => {
      if (coords) {
        setViewState({
          longitude: coords.longitude as number,
          latitude: coords.latitude as number,
          zoom: 10,
        });
      }
    });
  }, []);

  // Convertir viewState a region format para getCluster
  const region = useMemo(() => {
    const longitudeDelta = 360 / Math.pow(2, viewState.zoom);
    const latitudeDelta = 180 / Math.pow(2, viewState.zoom);

    return {
      latitude: viewState.latitude,
      longitude: viewState.longitude,
      latitudeDelta,
      longitudeDelta,
    };
  }, [viewState]);

  const cluster = useMemo(
    () => (missions ? getCluster(missions, region) : { markers: [] }),
    [region, missions]
  );

  const mapboxToken = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;

  if (!mapboxToken) {
    console.error("EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN is not defined");
    return (
      <View className="justify-center items-center flex-1 bg-neutral-100">
        <Icon name="map-marker-off" className="text-neutral-400 text-4xl" />
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ position: "relative" }}>
      <Map
        ref={mapRef}
        {...viewState}
        onMove={(evt) => setViewState(evt.viewState)}
        mapStyle="mapbox://styles/mapbox/streets-v12"
        mapboxAccessToken={mapboxToken}
        style={{ width: "100%", height: "100%" }}
      >
        <NavigationControl position="top-right" />

        {cluster.markers.map((marker: MarkerType, index: number) => {
          const isCluster = !marker.properties.id;
          const mission = missions?.find((m) => m.id === marker.properties.id);

          if (isCluster) {
            return (
              <Marker
                key={`cluster-${marker.geometry.coordinates[0]}-${marker.geometry.coordinates[1]}`}
                longitude={marker.geometry.coordinates[0]}
                latitude={marker.geometry.coordinates[1]}
                onClick={() => onMarkerClick(marker)}
              >
                <div
                  style={{
                    backgroundColor: colors.indigo[500],
                    borderColor: colors.indigo[600],
                    color: "white",
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    border: "2px solid",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {marker.properties.point_count}
                </div>
              </Marker>
            );
          }

          const mainCategory = mission?.categories[0];
          const colorKey = mainCategory ? missionTypes[mission?.categories[0]].color : "neutral";
          const icon = mainCategory ? missionTypes[mission?.categories[0]].icon : "map-marker";
          const color = colors[colorKey as keyof typeof colors] as any;

          return (
            <Marker
              key={marker.properties.id}
              longitude={marker.geometry.coordinates[0]}
              latitude={marker.geometry.coordinates[1]}
              onClick={() => onMarkerClick(marker)}
            >
              <div
                style={{
                  backgroundColor: color[500],
                  borderColor: color[600],
                  borderRadius: "50%",
                  border: "2px solid",
                  padding: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <Icon name={icon} className="text-white text-xs" />
              </div>
            </Marker>
          );
        })}
      </Map>
    </View>
  );
};

export default MissionMap;
