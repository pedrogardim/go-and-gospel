import React, { useRef, useState, useEffect } from "react";
import { View, StyleSheet, Platform, Dimensions } from "react-native";
import MapView, { Marker, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from "react-native-maps";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useNavigation } from "expo-router";
import ExploreOpportunityCard from "@/explore/components/ExploreOpportunityCard";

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
  const mapRef = useRef<MapView>(null);
  const [selectedOpportunity, setSelectedOpportunity] = useState<Opportunity | null>(null);

  // Initial region centered on user or default
  const initialRegion = {
    latitude: userLocation?.lat || -25.4284,
    longitude: userLocation?.long || -49.2733,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  useEffect(() => {
    if (opportunities.length > 0 && mapRef.current) {
      // Fit to markers
      const coords = opportunities
        .filter((opp) => opp.lat && opp.long)
        .map((opp) => ({
          latitude: opp.lat!,
          longitude: opp.long!,
        }));

      if (coords.length > 0) {
        mapRef.current.fitToCoordinates(coords, {
          edgePadding: { top: 50, right: 50, bottom: 200, left: 50 },
          animated: true,
        });
      }
    }
  }, [opportunities]);

  const handleMarkerPress = (opp: Opportunity) => {
    setSelectedOpportunity(opp);
  };

  const handleMapPress = () => {
    setSelectedOpportunity(null);
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={Platform.OS === "android" ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={true}
        showsMyLocationButton={true}
        onPress={handleMapPress}
      >
        {opportunities.map((opp) => {
          if (!opp.lat || !opp.long) return null;
          return (
            <Marker
              key={opp.id}
              coordinate={{ latitude: opp.lat, longitude: opp.long }}
              title={opp.title}
              onPress={() => handleMarkerPress(opp)}
            >
              {/* Custom marker view can be added here */}
            </Marker>
          );
        })}
      </MapView>

      {/* Mini Card for Selected Opportunity */}
      {selectedOpportunity && (
        <View style={styles.cardContainer}>
          <ExploreOpportunityCard
            opportunity={selectedOpportunity}
            variant={variant}
            // Minimal prop passing for display
            // Assuming feed card handles missing optional props gracefully or we pass defaults
            onApply={() => onSelectOpportunity?.(selectedOpportunity)}
            matchScore={(selectedOpportunity as any).matchScore}
            applicantsCount={0}
            newApplicantsCount={0}
          />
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
    left: 20,
    right: 20,
    // Add shadow/elevation
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default ExploreMap;
