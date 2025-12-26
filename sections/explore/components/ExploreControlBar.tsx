import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface ExploreControlBarProps {
  viewMode: "list" | "map";
  onToggleView: (mode: "list" | "map") => void;
  onFilterPress: () => void;
  onSortPress: () => void;
  activeFilterCount?: number;
  sortMode?: "proximity" | "recent" | "urgent";
}

const ExploreControlBar: React.FC<ExploreControlBarProps> = ({
  viewMode,
  onToggleView,
  onFilterPress,
  onSortPress,
  activeFilterCount = 0,
  sortMode = "proximity",
}) => {
  return (
    <View className="flex-row items-center justify-between px-4 py-3 bg-white border-b border-neutral-100">
      <View className="flex-1 h-10 bg-neutral-100 rounded-lg flex-row p-1 mr-3 gap-1">
        {/* List Button */}
        <TouchableOpacity
          className={`flex-1 flex-row items-center justify-center gap-2 rounded-md ${
            viewMode === "list" ? "bg-white shadow-sm" : ""
          }`}
          onPress={() => onToggleView("list")}
        >
          <MaterialCommunityIcons
            name="format-list-bulleted"
            size={20}
            color={viewMode === "list" ? "#171717" : "#737373"}
          />
          <Text
            className={`text-sm font-medium ${
              viewMode === "list" ? "text-neutral-900" : "text-neutral-500"
            }`}
          >
            Lista
          </Text>
        </TouchableOpacity>

        {/* Map Button */}
        <TouchableOpacity
          className={`flex-1 flex-row items-center justify-center gap-2 rounded-md ${
            viewMode === "map" ? "bg-white shadow-sm" : ""
          }`}
          onPress={() => onToggleView("map")}
        >
          <MaterialCommunityIcons
            name="map-outline"
            size={20}
            color={viewMode === "map" ? "#171717" : "#737373"}
          />
          <Text
            className={`text-sm font-medium ${
              viewMode === "map" ? "text-neutral-900" : "text-neutral-500"
            }`}
          >
            Mapa
          </Text>
        </TouchableOpacity>
      </View>

      {/* Action Icons */}
      <View className="flex-row items-center gap-2">
        {/* Sort Button */}
        <TouchableOpacity
          onPress={onSortPress}
          className={`w-10 h-10 rounded-full items-center justify-center bg-neutral-50 border border-neutral-200 ${
            sortMode !== "proximity" ? "bg-primary-50 border-primary-200" : ""
          }`}
        >
          <MaterialCommunityIcons 
             name="sort" // or "sort-variant"
             size={20} 
             color={sortMode !== "proximity" ? "#0369A1" : "#64748B"} 
          />
        </TouchableOpacity>

        {/* Filter Button */}
        <TouchableOpacity
          onPress={onFilterPress}
          className={`w-10 h-10 rounded-full items-center justify-center bg-neutral-50 border border-neutral-200 ${
            activeFilterCount > 0 ? "bg-primary-50 border-primary-200" : ""
          }`}
        >
          <MaterialCommunityIcons 
            name="tune-vertical" 
            size={20} 
            color={activeFilterCount > 0 ? "#0369A1" : "#64748B"} 
          />
          {activeFilterCount > 0 && (
            <View className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ExploreControlBar;
