import React from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";

interface FilterChipsProps {
  selectedFilter?: string;
  onFilterChange?: (filter: string) => void;
  userCity?: string;
}

const FilterChips: React.FC<FilterChipsProps> = ({
  selectedFilter = "upcoming",
  onFilterChange,
  userCity,
}) => {
  const { t } = useTranslation();

  const filters = [
    { id: "upcoming", label: t("home.filters.upcoming", "Upcoming"), icon: "clock-outline" },
    { id: "urgent", label: t("home.filters.urgent", "Urgent"), icon: "alert-circle-outline" },
    { id: "favorites", label: t("home.filters.favorites", "Favorites"), icon: "heart-outline" },
  ];

  return (
    <View className="bg-white py-3 px-5 border-b border-neutral-100">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2"
      >
        {/* Location chip */}
        {userCity && (
          <View className="flex-row items-center bg-neutral-100 px-3 py-2 rounded-full mr-2">
            <MaterialCommunityIcons name="map-marker" size={16} color="#0EA5E9" />
            <Text className="text-sm text-neutral-700 ml-1">
              {t("home.filters.in", "In")} {userCity}
            </Text>
          </View>
        )}

        {/* Filter chips */}
        {filters.map((filter) => {
          const isSelected = selectedFilter === filter.id;
          return (
            <TouchableOpacity
              key={filter.id}
              onPress={() => onFilterChange?.(filter.id)}
              className={`flex-row items-center px-4 py-2 rounded-full ${
                isSelected ? "bg-secondary" : "bg-neutral-100"
              }`}
              accessibilityLabel={filter.label}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <MaterialCommunityIcons
                name={filter.icon as any}
                size={16}
                color={isSelected ? "#FFFFFF" : "#6B7280"}
              />
              <Text
                className={`text-sm ml-1 ${
                  isSelected ? "text-white font-semibold" : "text-neutral-700"
                }`}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default FilterChips;
