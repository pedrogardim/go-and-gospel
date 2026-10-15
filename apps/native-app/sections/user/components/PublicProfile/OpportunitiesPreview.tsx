import React from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

import { Icon, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";

interface OpportunitiesPreviewProps {
  opportunities: Opportunity[];
  organizationId: string;
  t: ReturnType<typeof useTranslation>["t"];
}

export const OpportunitiesPreview: React.FC<OpportunitiesPreviewProps> = ({
  opportunities,
  organizationId,
  t,
}) => {
  const router = useRouter();
  const displayOpportunities = opportunities.slice(0, 3);

  if (displayOpportunities.length === 0) return null;

  const handleViewAll = () => {
    router.push(`/(main)/?org=${organizationId}` as any);
  };

  const handleOpportunityPress = (id: string) => {
    router.push(`/opportunity/${id}` as any);
  };

  return (
    <View className="bg-white mb-2">
      <View className="px-4 pt-4 pb-3">
        <View className="flex-row items-center justify-between">
          <Text className="font-bold text-lg">
            {t("user.profile.activeOpportunities", "Oportunidades Ativas")}
          </Text>
          {opportunities.length > 3 && (
            <Pressable testID="profile-view-all-opportunities" onPress={handleViewAll}>
              <Text className="text-primary text-sm font-medium">
                {t("user.profile.viewAll", "Ver todas")}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      <View className="px-4 pb-4">
        {displayOpportunities.map((opp, index) => (
          <Pressable
            key={opp.id}
            onPress={() => handleOpportunityPress(opp.id)}
            className={index < displayOpportunities.length - 1 ? "border-b border-neutral-100 pb-3 mb-3" : ""}
          >
            <Text className="font-semibold text-base mb-1" numberOfLines={1}>
              {opp.title}
            </Text>
            {opp.description && (
              <Text className="text-neutral-600 text-sm mb-2" numberOfLines={2}>
                {opp.description}
              </Text>
            )}
            <View className="flex-row items-center">
              {opp.start_date && (
                <View className="flex-row items-center mr-4">
                  <Icon name="calendar" className="text-neutral-400 mr-1" size={14} />
                  <Text className="text-neutral-500 text-xs">
                    {dayjs(opp.start_date).format("DD/MM/YYYY")}
                  </Text>
                </View>
              )}
              {opp.location_address && (
                <View className="flex-row items-center">
                  <Icon name="map-marker" className="text-neutral-400 mr-1" size={14} />
                  <Text className="text-neutral-500 text-xs" numberOfLines={1}>
                    {opp.location_address.split(",")[0]}
                  </Text>
                </View>
              )}
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

