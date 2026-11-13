import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Wrapper, Status } from "@googlemaps/react-wrapper";
import { useTranslation } from "react-i18next";

import { Icon, Text } from "@/components";

export type WebMapPoint = {
  id: string;
  lat: number;
  lng: number;
  title?: string;
};

interface WebMarkerMapProps {
  points: WebMapPoint[];
  center: { lat: number; lng: number };
  onSelect: (id: string) => void;
  onClear: () => void;
  children?: React.ReactNode;
}

const MapCanvas: React.FC<Omit<WebMarkerMapProps, "children">> = ({
  points,
  center,
  onSelect,
  onClear,
}) => {
  const mapRef = useRef<google.maps.Map | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const onSelectRef = useRef(onSelect);
  const onClearRef = useRef(onClear);
  onSelectRef.current = onSelect;
  onClearRef.current = onClear;

  useEffect(() => {
    if (!map) return;

    const markers = points.map((point) => {
      const marker = new google.maps.Marker({
        position: { lat: point.lat, lng: point.lng },
        map,
        title: point.title,
      });
      marker.addListener("click", () => onSelectRef.current(point.id));
      return marker;
    });

    if (points.length === 1) {
      map.setCenter({ lat: points[0].lat, lng: points[0].lng });
      map.setZoom(14);
    } else if (points.length > 1) {
      const bounds = new google.maps.LatLngBounds();
      points.forEach((point) => bounds.extend({ lat: point.lat, lng: point.lng }));
      map.fitBounds(bounds, 48);
    }

    return () => {
      markers.forEach((marker) => marker.setMap(null));
    };
  }, [map, points]);

  return (
    <div
      ref={(el) => {
        if (!el || mapRef.current) return;
        const map = new google.maps.Map(el, {
          center,
          zoom: 13,
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });
        map.addListener("click", () => onClearRef.current());
        mapRef.current = map;
        setMap(map);
      }}
      style={{ position: "absolute", inset: 0 }}
    />
  );
};

const WebMarkerMap: React.FC<WebMarkerMapProps> = ({ children, ...mapProps }) => {
  const { t } = useTranslation();
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  const renderMap = (status: Status) => {
    if (status === Status.LOADING) {
      return (
        <View className="flex-1 items-center justify-center">
          <Icon name="loading" className="text-neutral-400 text-4xl" />
        </View>
      );
    }

    if (status === Status.FAILURE || !apiKey) {
      return (
        <View className="flex-1 items-center justify-center px-6">
          <Icon name="map-marker-off" className="text-neutral-400 text-4xl" />
          <Text className="text-neutral-500 mt-2 text-center">
            {t("explore.map.unavailable", "Mapa indisponível")}
          </Text>
        </View>
      );
    }

    return <MapCanvas {...mapProps} />;
  };

  return (
    <View className="flex-1 overflow-hidden bg-neutral-200">
      <View className="flex-1 relative">
        {apiKey ? (
          <Wrapper apiKey={apiKey} render={renderMap} />
        ) : (
          renderMap(Status.FAILURE)
        )}
      </View>
      {children}
    </View>
  );
};

export default WebMarkerMap;
