import React, { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { Wrapper, Status } from "@googlemaps/react-wrapper";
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

const MapComponent: React.FC<{
  focused: number | null;
  setFocused: (index: number) => void;
  missions?: Mission[];
  center: { lat: number; lng: number };
  zoom: number;
}> = ({ focused, missions, setFocused, center, zoom }) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);

  const cluster = useMemo(
    () =>
      missions
        ? getCluster(missions, { latitude: center.lat, longitude: center.lng })
        : { markers: [] },
    [missions, center.lat, center.lng]
  );

  useEffect(() => {
    if (!mapRef.current) return;

    // Limpiar marcadores existentes
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    // Crear nuevos marcadores
    cluster.markers.forEach((marker: MarkerType, index: number) => {
      const isCluster = !marker.properties.id;
      const mission = missions?.find((m) => m.id === marker.properties.id);

      if (isCluster) {
        // Marcador de cluster
        const clusterMarker = new google.maps.Marker({
          position: {
            lat: marker.geometry.coordinates[1],
            lng: marker.geometry.coordinates[0],
          },
          map: mapRef.current,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: colors.indigo[500],
            fillOpacity: 1,
            strokeColor: colors.indigo[600],
            strokeWeight: 2,
            scale: 16,
          },
          title: `${marker.properties.point_count} missions`,
        });

        clusterMarker.addListener("click", () => {
          onMarkerClick(marker);
        });

        markersRef.current.push(clusterMarker);
      } else {
        // Marcador individual de misión
        const mainCategory = mission?.categories[0];
        const categoryColor = mainCategory ? missionTypes[mainCategory].color : colors.gray[500];

        const missionMarker = new google.maps.Marker({
          position: {
            lat: marker.geometry.coordinates[1],
            lng: marker.geometry.coordinates[0],
          },
          map: mapRef.current,
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: categoryColor,
            fillOpacity: 1,
            strokeColor: colors.white,
            strokeWeight: 2,
            scale: 12,
          },
          title: mission?.title,
        });

        missionMarker.addListener("click", () => {
          onMarkerClick(marker);
        });

        markersRef.current.push(missionMarker);
      }
    });
  }, [cluster, missions]);

  const onMarkerClick = async (marker: MarkerType) => {
    const missionId = marker.properties.id;
    if (missionId) {
      const missionIndex = missions?.findIndex((m) => m.id === missionId);
      if (missionIndex !== undefined && missionIndex >= 0) {
        setFocused(missionIndex);
      }
    } else {
      // Es un cluster, hacer zoom
      const bounds = new google.maps.LatLngBounds();
      marker.properties.cluster_id.forEach((id: number) => {
        const mission = missions?.find((m) => m.id === id);
        if (mission && mission.lat && mission.long) {
          bounds.extend({
            lat: mission.lat,
            lng: mission.long,
          });
        }
      });
      mapRef.current?.fitBounds(bounds);
    }
  };

  return (
    <div
      ref={(el) => {
        if (el && !mapRef.current) {
          mapRef.current = new google.maps.Map(el, {
            center,
            zoom,
            disableDefaultUI: true,
            zoomControl: false,
            mapTypeControl: false,
            scaleControl: false,
            streetViewControl: false,
            rotateControl: false,
            fullscreenControl: false,
            styles: [
              {
                featureType: "all",
                elementType: "geometry.fill",
                stylers: [{ weight: "2.00" }],
              },
              {
                featureType: "all",
                elementType: "geometry.stroke",
                stylers: [{ color: "#9c9c9c" }],
              },
              {
                featureType: "all",
                elementType: "labels.text",
                stylers: [{ visibility: "on" }],
              },
            ],
          });
        }
      }}
      style={{ width: "100%", height: "100%" }}
    />
  );
};

const MissionMap: React.FC<MapWithMarkersProps> = ({ focused, missions, setFocused }) => {
  const [center, setCenter] = useState({ lat: 0, lng: 0 });
  const [zoom, setZoom] = useState(10);

  useEffect(() => {
    getLocation().then((location) => {
      if (location) {
        setCenter({ lat: (location as any).latitude, lng: (location as any).longitude });
      } else {
        // Ubicación por defecto (Madrid, España)
        setCenter({ lat: 40.4168, lng: -3.7038 });
      }
    });
  }, []);

  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    console.error("EXPO_PUBLIC_GOOGLE_MAPS_API_KEY is not defined");
    return (
      <View className="justify-center items-center flex-1 bg-neutral-100">
        <Icon name="map-marker-off" className="text-neutral-400 text-4xl" />
      </View>
    );
  }

  const render = (status: Status) => {
    switch (status) {
      case Status.LOADING:
        return (
          <View className="justify-center items-center flex-1 bg-neutral-100">
            <Icon name="loading" className="text-neutral-400 text-4xl" />
          </View>
        );
      case Status.FAILURE:
        return (
          <View className="justify-center items-center flex-1 bg-neutral-100">
            <Icon name="map-marker-off" className="text-neutral-400 text-4xl" />
          </View>
        );
      case Status.SUCCESS:
        return (
          <MapComponent
            focused={focused}
            setFocused={setFocused}
            missions={missions}
            center={center}
            zoom={zoom}
          />
        );
    }
  };

  return (
    <View className="flex-1" style={{ position: "relative" }}>
      <Wrapper apiKey={apiKey} render={render} />
    </View>
  );
};

export default MissionMap;
