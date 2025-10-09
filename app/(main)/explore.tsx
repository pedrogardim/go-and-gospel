import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton, Tag } from "@/components";
import {
  defaultFilters,
  useExploreOpportunities,
} from "@/opportunity/application/useExploreOpportunities";
import { getLocation } from "@/maps/utils/location";
import {
  OpportunityMap,
  OpportunitySheet,
  OpportunitySwiper,
  OpportunityList,
  ExploreFilters,
} from "@/opportunity/components";

export default function Explore() {
  const { top, bottom } = useSafeAreaInsets();
  const [showFilters, setShowFilters] = useState(false);
  const [location, setLocation] = useState<{ lat: number; long: number } | undefined>();
  const [mode, setMode] = useState<"list" | "map">("map");
  const { focused, opportunities, setFocused, filters, opportunity } =
    useExploreOpportunities(location);

  const filtersCount = Object.entries(filters.getValues()).filter(
    (filter) => !!filter[1] && (!Array.isArray(filter[1]) || filter[1].length)
  ).length;

  useEffect(() => {
    getLocation().then((loc) => {
      if (loc && typeof loc === "object" && "latitude" in loc && "longitude" in loc) {
        setLocation({
          lat: loc.latitude,
          long: loc.longitude,
        });
      }
    });
  }, []);

  const userLocation = location ? { latitude: location.lat, longitude: location.long } : undefined;

  return (
    <>
      <View className="px-4 absolute top-4 z-10 flex-row w-full" style={[{ marginTop: top }]}>
        <IconButton
          icon={mode === "map" ? "format-list-bulleted-type" : "map"}
          variant="primary"
          className="z-10 shadow-md mr-auto"
          onPress={() => setMode((p) => (p === "map" ? "list" : "map"))}
        />
        {filtersCount > 0 && (
          <Tag
            selected
            label={filtersCount.toString()}
            color="red"
            className="px-3 mr-1 self-center"
            icon="filter-off"
            onPress={() => filters.reset(defaultFilters)}
          />
        )}
        <IconButton
          icon="magnify"
          variant="primary"
          className="z-10 shadow-md"
          onPress={() => setShowFilters(true)}
        />
      </View>

      {mode === "map" ? (
        <>
          <OpportunityMap
            opportunities={opportunities || []}
            focused={focused}
            onMarkerPress={(opp) => setFocused(opp.id)}
            onMapPress={() => setFocused(null)}
            userLocation={userLocation}
          />
          <OpportunitySwiper
            opportunities={opportunities || []}
            focused={focused}
            onSnapToItem={(index) => opportunities && setFocused(opportunities[index]?.id)}
            className="absolute bottom-4 left-0 right-0"
            style={{ marginBottom: bottom }}
          />
          {opportunity && <OpportunitySheet opportunity={opportunity} />}
        </>
      ) : (
        <View className="flex-1" style={[{ marginTop: top + 64 }]}>
          <OpportunityList
            opportunities={opportunities || []}
            mode="opportunities"
            isLoading={false}
          />
        </View>
      )}

      <ExploreFilters open={showFilters} onClose={() => setShowFilters(false)} filters={filters} />
    </>
  );
}
