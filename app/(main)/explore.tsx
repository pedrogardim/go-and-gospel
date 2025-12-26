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
import HomeHeader from "@/home/components/HomeHeader";
import { useUserStore } from "@/user/store/useUserStore";
import { UserType } from "@/user/domain/User";
import { useTranslation } from "react-i18next";

export default function Explore() {
  const { top, bottom } = useSafeAreaInsets();
  const [showFilters, setShowFilters] = useState(false);
  const [location, setLocation] = useState<{ lat: number; long: number } | undefined>();
  const [mode, setMode] = useState<"list" | "map">("map");
  const { user } = useUserStore();
  const { t } = useTranslation();
  const { focused, opportunities, setFocused, filters, opportunity } =
    useExploreOpportunities(location);

  const variant: "visitor" | "volunteer" | "organization" = !user?.id
    ? "visitor"
    : user.user_type === UserType.Organization
    ? "organization"
    : "volunteer";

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
      <View className="bg-white" style={{ paddingTop: top }}>
        <HomeHeader
          variant={variant}
          userName={user?.email?.split("@")[0]}
          notificationCount={0}
          title={t("screen.explore", "Explore")}
        />
      </View>

      <View className="px-4 absolute top-20 z-10 flex-row w-full" style={[{ marginTop: top }]}>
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
