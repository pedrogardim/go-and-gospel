import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { View, Text, TouchableOpacity, Switch } from "react-native";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { FilterState, INITIAL_STATE } from "@/explore/application/useExploreFilters";
import { DatePreset, getDatePresetLabel } from "@/explore/utils/datePresets";
import { TagCloud, Tag, Button } from "@/components";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import type { MaterialIconType } from "@/components/ui/foundation/Icon";

const FOOTER_HEIGHT = 80; // Height of the footer button + padding

interface ExploreFilterSheetProps {
  bottomSheetRef: React.RefObject<BottomSheetModal>;
  filters: FilterState;
  userLocation: string | null;
  onApply: (newFilters: FilterState) => void;
  onClose: () => void;
  open?: boolean;
}

const ExploreFilterSheet: React.FC<ExploreFilterSheetProps> = ({
  bottomSheetRef,
  filters: currentFilters,
  userLocation,
  onApply,
  onClose,
  open = false,
}) => {
  const snapPoints = useMemo(() => ["60%", "90%"], []);
  const [localFilters, setLocalFilters] = useState<FilterState>(currentFilters);
  const { skills } = useVolunteerSkills();
  const { bottom: bottomInset } = useSafeAreaInsets();
  const { t } = useTranslation();

  // Sync localFilters when currentFilters changes (e.g., when sheet opens)
  useEffect(() => {
    setLocalFilters(currentFilters);
  }, [currentFilters]);

  // Control bottom sheet open/close
  useEffect(() => {
    if (open) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.dismiss();
    }
  }, [open, bottomSheetRef]);

  const renderBackdrop = (props: any) => (
    <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.5} />
  );

  const datePresets: DatePreset[] = ["today", "thisWeek", "next7Days", "next30Days", "any"];

  // Get localized date preset label
  const getLocalizedDatePresetLabel = useCallback(
    (preset: DatePreset): string => {
      return t(`explore.filters.datePresets.${preset}`, getDatePresetLabel(preset));
    },
    [t]
  );

  const distanceOptions = useMemo(
    () => [
      { label: t("explore.filters.distanceOptions.5km", "5 km"), value: 5 },
      { label: t("explore.filters.distanceOptions.10km", "10 km"), value: 10 },
      { label: t("explore.filters.distanceOptions.25km", "25 km"), value: 25 },
      { label: t("explore.filters.distanceOptions.50km", "50 km"), value: 50 },
      { label: t("explore.filters.distanceOptions.100km", "100 km"), value: 100 },
      { label: t("explore.filters.unlimited", "Ilimitado"), value: null },
    ],
    [t]
  );

  const periodOptions = useMemo(
    () => [
      {
        label: t("explore.filters.periods.morning", "Manhã"),
        value: "morning" as const,
        icon: "weather-sunny" as MaterialIconType,
      },
      {
        label: t("explore.filters.periods.afternoon", "Tarde"),
        value: "afternoon" as const,
        icon: "weather-partly-cloudy" as MaterialIconType,
      },
      {
        label: t("explore.filters.periods.evening", "Noite"),
        value: "evening" as const,
        icon: "weather-night" as MaterialIconType,
      },
    ],
    [t]
  );

  const handleDatePresetSelect = (preset: DatePreset) => {
    setLocalFilters((prev) => ({
      ...prev,
      datePreset: preset,
    }));
  };

  const handleDistanceSelect = (distance: number | null) => {
    setLocalFilters((prev) => ({
      ...prev,
      maxDistance: distance,
    }));
  };

  const handlePeriodSelect = (period: "morning" | "afternoon" | "evening" | null) => {
    setLocalFilters((prev) => ({
      ...prev,
      period: prev.period === period ? null : period, // Toggle if same period selected
    }));
  };

  const handleCategorySelect = (categoryId: string) => {
    const id = parseInt(categoryId, 10);
    setLocalFilters((prev) => {
      const currentCategories = prev.categories || [];
      const isSelected = currentCategories.includes(id);
      return {
        ...prev,
        categories: isSelected
          ? currentCategories.filter((cat) => cat !== id)
          : [...currentCategories, id],
      };
    });
  };

  const handleFavoritesToggle = (value: boolean) => {
    setLocalFilters((prev) => ({
      ...prev,
      showFavoritesOnly: value,
    }));
  };

  // Prepare skill options for TagCloud
  const skillOptions = useMemo(
    () =>
      skills.map((skill) => ({
        value: skill.id.toString(),
        label: skill.skill_name,
        icon: skill.icon,
        color: skill.color as any,
      })),
    [skills]
  );

  const handleClearFilters = () => {
    // Apply cleared filters and close modal
    onApply(INITIAL_STATE);
    onClose();
  };

  // Footer component with sticky button
  const renderFooter = useCallback(
    (props: any) => (
      <BottomSheetFooter {...props} bottomInset={bottomInset}>
        <View className="px-5 pt-4 pb-2 bg-white">
          <Button
            variant="primary"
            label={t("explore.filters.apply", "Aplicar Filtros")}
            testID="explore-apply-filters"
            onPress={() => onApply(localFilters)}
            block
          />
        </View>
      </BottomSheetFooter>
    ),
    [localFilters, onApply, bottomInset, t]
  );

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      footerComponent={renderFooter}
      enablePanDownToClose
      onDismiss={onClose}
      enableDynamicSizing={false}
      animateOnMount
    >
      <View className="flex-1 px-5">
        <View className="flex-row items-center mb-4">
          <TouchableOpacity onPress={handleClearFilters} className="flex-1">
            <Text className="text-primary font-medium">{t("explore.filters.clear", "Limpar")}</Text>
          </TouchableOpacity>
          <Text className="text-lg font-bold text-neutral-900 flex-1 text-center">
            {t("explore.filters.title", "Filtros")}
          </Text>
          <TouchableOpacity onPress={onClose} className="flex-1 items-end">
            <MaterialCommunityIcons name="close" size={24} color="#64748B" />
          </TouchableOpacity>
        </View>

        <BottomSheetScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: FOOTER_HEIGHT + bottomInset }}
        >
          {/* Date Preset Section */}
          <View className="mb-6">
            <Text className="text-base font-semibold text-neutral-900 mb-3">
              {t("explore.filters.date", "Data")}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {datePresets.map((preset) => {
                const isSelected = localFilters.datePreset === preset;
                return (
                  <Tag
                    key={preset}
                    label={getLocalizedDatePresetLabel(preset)}
                    selected={isSelected}
                    onPress={() => handleDatePresetSelect(preset)}
                  />
                );
              })}
            </View>
          </View>

          {/* Distance Section */}
          <View className="mb-6">
            <Text className="text-base font-semibold text-neutral-900 mb-3">
              {t("explore.filters.distance", "Distância")}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {distanceOptions.map((option) => {
                const isSelected = localFilters.maxDistance === option.value;
                return (
                  <Tag
                    key={option.value ?? "unlimited"}
                    label={option.label}
                    selected={isSelected}
                    onPress={() => handleDistanceSelect(option.value)}
                  />
                );
              })}
            </View>
          </View>

          {/* Period Section */}
          <View className="mb-6">
            <Text className="text-base font-semibold text-neutral-900 mb-3">
              {t("explore.filters.period", "Período do dia")}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {periodOptions.map((option) => {
                const isSelected = localFilters.period === option.value;
                return (
                  <Tag
                    key={option.value}
                    label={option.label}
                    selected={isSelected}
                    onPress={() => handlePeriodSelect(option.value)}
                    icon={option.icon}
                  />
                );
              })}
            </View>
          </View>

          {/* Interests Section (curated skills / ministry types) */}
          <View className="mb-6">
            <Text className="text-base font-semibold text-neutral-900 mb-3">
              {t("explore.filters.interests", "Intereses")}
            </Text>
            <TagCloud
              options={skillOptions}
              selection={localFilters.categories?.map((id) => id.toString()) || []}
              onSelect={handleCategorySelect}
            />
          </View>

          {/* Favorites Section */}
          <View className="mb-6">
            <TouchableOpacity
              testID="filter-favorites-only"
              onPress={() => handleFavoritesToggle(!(localFilters.showFavoritesOnly || false))}
              className="flex-row items-center justify-between bg-white border border-neutral-200 rounded-xl p-4"
            >
              <View className="flex-row items-center flex-1">
                <MaterialCommunityIcons name="heart" size={22} color="#64748B" />
                <View className="ml-3 flex-1">
                  <Text className="text-base font-semibold text-neutral-900">
                    {t("explore.filters.favoritesOnly", "Apenas favoritos")}
                  </Text>
                  <Text className="text-sm text-neutral-500 mt-0.5">
                    {t(
                      "explore.filters.favoritesOnlyDescription",
                      "Mostrar apenas oportunidades salvas"
                    )}
                  </Text>
                </View>
              </View>
              <Switch
                value={localFilters.showFavoritesOnly || false}
                onValueChange={handleFavoritesToggle}
                trackColor={{ false: "#D1D5DB", true: "#0EA5E9" }}
                thumbColor={localFilters.showFavoritesOnly ? "#FFFFFF" : "#F3F4F6"}
                ios_backgroundColor="#D1D5DB"
              />
            </TouchableOpacity>
          </View>
        </BottomSheetScrollView>
      </View>
    </BottomSheetModal>
  );
};

export default ExploreFilterSheet;
