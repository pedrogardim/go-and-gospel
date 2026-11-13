import React, { useMemo, useState } from "react";
import { View, StyleSheet } from "react-native";

import { Opportunity } from "@/opportunity/domain/Opportunity";
import ExploreOpportunityCard from "@/explore/components/ExploreOpportunityCard";
import WebMarkerMap from "@/maps/components/WebMarkerMap/WebMarkerMap";

interface ExploreMapProps {
  opportunities: Opportunity[];
  userLocation: { lat: number; long: number } | null;
  onSelectOpportunity?: (opportunity: Opportunity) => void;
  variant?: "visitor" | "volunteer" | "organization";
}

const ExploreMap: React.FC<ExploreMapProps> = ({
  opportunities,
  userLocation,
  onSelectOpportunity,
  variant = "visitor",
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const points = useMemo(
    () =>
      opportunities
        .filter((opportunity) => opportunity.lat != null && opportunity.long != null)
        .map((opportunity) => ({
          id: opportunity.id,
          lat: opportunity.lat as number,
          lng: opportunity.long as number,
          title: opportunity.title,
        })),
    [opportunities]
  );

  const selected = opportunities.find((opportunity) => opportunity.id === selectedId) ?? null;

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
          <ExploreOpportunityCard
            opportunity={selected}
            variant={variant}
            onApply={() => onSelectOpportunity?.(selected)}
            matchScore={(selected as Opportunity & { matchScore?: number }).matchScore}
            applicantsCount={0}
            newApplicantsCount={0}
          />
        </View>
      )}
    </WebMarkerMap>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default ExploreMap;
