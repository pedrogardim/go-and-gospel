import React from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";
import { MinistryFilterState } from "@/ministries/application/useMinistryFilters";
import { useOrganizationAreas } from "@/user/application/useOrganizationAreas";

interface MinistryFilterChipsProps {
  filters: MinistryFilterState;
  onRemoveDistance?: () => void;
  onRemoveVerified?: () => void;
  onRemoveArea?: (areaId: number) => void;
  onOpenFilters?: () => void;
}

const MinistryFilterChips: React.FC<MinistryFilterChipsProps> = ({
  filters,
  onRemoveDistance,
  onRemoveVerified,
  onRemoveArea,
  onOpenFilters,
}) => {
  const { t } = useTranslation();
  const { areas } = useOrganizationAreas();

  const hasActive =
    filters.maxDistance !== 50 || filters.verifiedOnly || filters.areaIds.length > 0;

  if (!hasActive) return null;

  const selectedAreas = areas.filter((a) => filters.areaIds.includes(a.id));

  return (
    <View className="bg-white py-2 px-4 border-b border-neutral-100">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
        className="flex-row"
      >
        {filters.maxDistance !== 50 && (
          <TouchableOpacity
            onPress={onRemoveDistance}
            className="flex-row items-center bg-primary-50 border border-primary-200 px-3 py-2 rounded-full"
          >
            <Text className="text-sm text-primary-700 mr-1">
              {filters.maxDistance == null
                ? t("explore.filters.unlimited", "Ilimitado")
                : `${filters.maxDistance} km`}
            </Text>
            <MaterialCommunityIcons name="close" size={14} color="#0369A1" />
          </TouchableOpacity>
        )}

        {filters.verifiedOnly && (
          <TouchableOpacity
            onPress={onRemoveVerified}
            className="flex-row items-center bg-primary-50 border border-primary-200 px-3 py-2 rounded-full"
          >
            <Text className="text-sm text-primary-700 mr-1">
              {t("ministries.filters.verifiedOnly", "Apenas verificados")}
            </Text>
            <MaterialCommunityIcons name="close" size={14} color="#0369A1" />
          </TouchableOpacity>
        )}

        {selectedAreas.map((area) => (
          <TouchableOpacity
            key={area.id}
            onPress={() => onRemoveArea?.(area.id)}
            className="flex-row items-center bg-primary-50 border border-primary-200 px-3 py-2 rounded-full"
          >
            <Text className="text-sm text-primary-700 mr-1">{area.area_name}</Text>
            <MaterialCommunityIcons name="close" size={14} color="#0369A1" />
          </TouchableOpacity>
        ))}

        {onOpenFilters && (
          <TouchableOpacity
            onPress={onOpenFilters}
            className="flex-row items-center px-3 py-2 rounded-full bg-neutral-100 border border-neutral-200"
          >
            <MaterialCommunityIcons name="tune-variant" size={16} color="#0F172A" />
            <Text className="text-sm font-medium text-neutral-900 ml-1">
              {t("explore.filters.title", "Filtros")}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

export default MinistryFilterChips;
