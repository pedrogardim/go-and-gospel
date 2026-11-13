import React, { useMemo, useState } from "react";
import { View, StyleSheet } from "react-native";

import { ExploreMinistry } from "@/ministries/domain/ExploreMinistry";
import MinistryCard from "./MinistryCard";
import WebMarkerMap from "@/maps/components/WebMarkerMap/WebMarkerMap";

interface MinistryMapProps {
  ministries: ExploreMinistry[];
  userLocation: { lat: number; long: number } | null;
}

const MinistryMap: React.FC<MinistryMapProps> = ({ ministries, userLocation }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const points = useMemo(
    () =>
      ministries
        .filter((ministry) => ministry.lat != null && ministry.long != null)
        .map((ministry) => ({
          id: ministry.user_id,
          lat: ministry.lat as number,
          lng: ministry.long as number,
          title: ministry.org_name,
        })),
    [ministries]
  );

  const selected = ministries.find((ministry) => ministry.user_id === selectedId) ?? null;

  return (
    <WebMarkerMap
      points={points}
      center={{
        lat: userLocation?.lat || -25.4284,
        lng: userLocation?.long || -49.2733,
      }}
      onSelect={setSelectedId}
      onClear={() => setSelectedId(null)}
    >
      {selected && (
        <View style={styles.cardContainer}>
          <MinistryCard ministry={selected} />
        </View>
      )}
    </WebMarkerMap>
  );
};

const styles = StyleSheet.create({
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
