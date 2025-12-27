import React from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";

interface ExploreFilterChipsProps {
  selectedFilter?: string;
  onFilterChange?: (filter: string) => void;
  userCity?: string;
}

import { FilterState } from "@/explore/application/useExploreFilters";

interface ExploreFilterChipsProps {
  selectedFilter?: string;
  onFilterChange?: (filter: string) => void;
  userCity?: string;
  filters?: FilterState;
  onRemoveFilter?: (key: keyof FilterState) => void;
  onOpenFilters?: () => void;
  onToggleSort?: () => void;
  onLocationPress?: () => void;
}

const ExploreFilterChips: React.FC<ExploreFilterChipsProps> = ({
  selectedFilter = "upcoming",
  onFilterChange,
  userCity,
  filters,
  onRemoveFilter,
  onOpenFilters,
  onToggleSort,
  onLocationPress,
}) => {
  const { t } = useTranslation();

  const getSortLabel = (mode?: string) => {
    switch(mode) {
      case "recent": return "Recentes";
      case "urgent": return "Urgentes";
      default: return "Próximas"; 
    }
  };

  return (
    <View className="bg-white py-3 px-5 border-b border-neutral-100">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
        className="flex-row"
      >
        {/* Filter Button */}
        <TouchableOpacity
          onPress={onOpenFilters}
          className="flex-row items-center px-3 py-2 rounded-full bg-neutral-100 border border-neutral-200 mr-2"
        >
          <MaterialCommunityIcons name="tune-variant" size={18} color="#0F172A" />
          <Text className="text-sm font-medium text-neutral-900 ml-1">Filtros</Text>
        </TouchableOpacity>
        
        {/* Sort Button */}
         <TouchableOpacity
          onPress={onToggleSort}
          className="flex-row items-center px-3 py-2 rounded-full bg-neutral-100 border border-neutral-200 mr-2"
        >
          <MaterialCommunityIcons name="sort" size={18} color="#0F172A" />
          <Text className="text-sm font-medium text-neutral-900 ml-1">
             {getSortLabel(filters?.sortMode)}
          </Text>
        </TouchableOpacity>

        {/* Location chip (Clickable for Manual Location) */}
        <TouchableOpacity 
            onPress={onLocationPress}
            className="flex-row items-center bg-neutral-100 px-3 py-2 rounded-full"
        >
            <MaterialCommunityIcons name="map-marker" size={16} color="#0EA5E9" />
            <Text className="text-sm text-neutral-700 ml-1">
              {userCity || "Definir Local"}
            </Text>
        </TouchableOpacity>

        {/* Active Filters from FilterState (Period/Duration) */}
        {filters?.period && (
          <TouchableOpacity
            onPress={() => onRemoveFilter?.("period")}
            className="flex-row items-center bg-primary-50 border border-primary-200 px-3 py-2 rounded-full"
          >
            <Text className="text-sm text-primary-700 mr-1 capitalize">
              {filters.period === "morning" ? "Manhã" : filters.period === "afternoon" ? "Tarde" : "Noite"}
            </Text>
            <MaterialCommunityIcons name="close" size={14} color="#0369A1" />
          </TouchableOpacity>
        )}

        {filters?.duration && (
          <TouchableOpacity
            onPress={() => onRemoveFilter?.("duration")}
            className="flex-row items-center bg-primary-50 border border-primary-200 px-3 py-2 rounded-full"
          >
            <Text className="text-sm text-primary-700 mr-1">{filters.duration}h</Text>
            <MaterialCommunityIcons name="close" size={14} color="#0369A1" />
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

export default ExploreFilterChips;
