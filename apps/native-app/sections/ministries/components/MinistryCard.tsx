import React, { useMemo } from "react";
import { TouchableOpacity, View, Image } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, Tag } from "@/components";
import { ExploreMinistry } from "@/ministries/domain/ExploreMinistry";
import type { MaterialIconType } from "@/components/ui/foundation/Icon";

interface MinistryCardProps {
  ministry: ExploreMinistry;
}

const formatDistance = (distance?: number | null) => {
  if (distance == null || Number.isNaN(distance)) return null;
  if (distance < 1) return `${Math.round(distance * 1000)} m`;
  return `${distance.toFixed(distance < 10 ? 1 : 0)} km`;
};

const cityFromAddress = (address?: string) => {
  if (!address) return null;
  return address.split(",")[0]?.trim() || address;
};

export const MinistryCard = React.memo<MinistryCardProps>(({ ministry }) => {
  const router = useRouter();
  const { t } = useTranslation();

  const distanceLabel = useMemo(() => formatDistance(ministry.distance), [ministry.distance]);
  const city = useMemo(
    () => cityFromAddress(ministry.location_address),
    [ministry.location_address]
  );
  const areas = ministry.areas?.slice(0, 2) || [];

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => router.push(`/profile/${ministry.user_id}`)}
      accessibilityRole="button"
      accessibilityLabel={ministry.org_name}
      className="rounded-3xl overflow-hidden bg-white"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
      }}
    >
      <View className="flex-row p-4">
        <View className="mr-3">
          {ministry.photo_url ? (
            <Image
              source={{ uri: ministry.photo_url }}
              className="h-16 w-16 rounded-2xl bg-neutral-100"
            />
          ) : (
            <View className="h-16 w-16 rounded-2xl bg-neutral-100 items-center justify-center">
              <MaterialCommunityIcons name="office-building" size={28} color="#94A3B8" />
            </View>
          )}
        </View>

        <View className="flex-1">
          <View className="flex-row items-center mb-1">
            <Text className="text-base font-bold text-neutral-800 flex-1" numberOfLines={1}>
              {ministry.org_name}
            </Text>
            {ministry.is_verified && (
              <MaterialCommunityIcons name="check-decagram" size={16} color="#F59E0B" />
            )}
          </View>

          {(city || distanceLabel) && (
            <View className="flex-row items-center mb-2">
              <MaterialCommunityIcons name="map-marker-outline" size={14} color="#64748B" />
              <Text className="text-sm text-neutral-500 ml-1 flex-1" numberOfLines={1}>
                {[city, distanceLabel ? `${distanceLabel} ${t("home.card.fromYou", "de você")}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
            </View>
          )}

          {areas.length > 0 && (
            <View className="flex-row flex-wrap gap-1">
              {areas.map((area) => (
                <Tag
                  key={area.id}
                  label={area.area_name}
                  icon={(area.icon as MaterialIconType) || "tag"}
                  color={(area.color as any) || "neutral"}
                />
              ))}
            </View>
          )}

          {!city && !distanceLabel && !areas.length && ministry.description ? (
            <Text className="text-sm text-neutral-500" numberOfLines={2}>
              {ministry.description}
            </Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
});

MinistryCard.displayName = "MinistryCard";

export default MinistryCard;
