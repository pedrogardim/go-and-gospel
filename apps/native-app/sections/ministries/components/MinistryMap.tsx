import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, Platform } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import { ExploreMinistry } from "@/ministries/domain/ExploreMinistry";
import MinistryCard from "./MinistryCard";

interface MinistryMapProps {
  ministries: ExploreMinistry[];
  userLocation: { lat: number; long: number } | null;
}

const MinistryMap: React.FC<MinistryMapProps> = ({ ministries, userLocation }) => {
  const mapRef = useRef<MapView>(null);
  const [selected, setSelected] = useState<ExploreMinistry | null>(null);

  const initialRegion = {
    latitude: userLocation?.lat || -25.4284,
    longitude: userLocation?.long || -49.2733,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  useEffect(() => {
    const coords = ministries
      .filter((m) => m.lat != null && m.long != null)
      .map((m) => ({
        latitude: m.lat as number,
        longitude: m.long as number,
      }));

    if (coords.length > 0 && mapRef.current) {
      mapRef.current.fitToCoordinates(coords, {
        edgePadding: { top: 50, right: 50, bottom: 220, left: 50 },
        animated: true,
      });
    }
  }, [ministries]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={Platform.OS === "android" ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton
        onPress={() => setSelected(null)}
      >
        {ministries.map((ministry) => {
          if (ministry.lat == null || ministry.long == null) return null;
          return (
            <Marker
              key={ministry.user_id}
              coordinate={{
                latitude: ministry.lat,
                longitude: ministry.long,
              }}
              title={ministry.org_name}
              onPress={(e) => {
                e.stopPropagation?.();
                setSelected(ministry);
              }}
            />
          );
        })}
      </MapView>

      {selected && (
        <View style={styles.cardContainer}>
          <MinistryCard ministry={selected} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: "#e5e5e5",
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  cardContainer: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default MinistryMap;
