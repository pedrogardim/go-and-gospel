import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View, Text, TouchableOpacity, Switch } from "react-native";
import {
  BottomSheetModal,
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { Button, TagCloud } from "@/components";
import {
  MinistryFilterState,
  MINISTRY_INITIAL_STATE,
} from "@/ministries/application/useMinistryFilters";
import { useOrganizationAreas } from "@/user/application/useOrganizationAreas";
import type { MaterialIconType } from "@/components/ui/foundation/Icon";

const FOOTER_HEIGHT = 80;

interface MinistryFilterSheetProps {
  bottomSheetRef: React.RefObject<BottomSheetModal>;
  filters: MinistryFilterState;
  onApply: (newFilters: MinistryFilterState) => void;
  onClose: () => void;
  open?: boolean;
}

const MinistryFilterSheet: React.FC<MinistryFilterSheetProps> = ({
  bottomSheetRef,
  filters: currentFilters,
  onApply,
  onClose,
  open = false,
}) => {
  const snapPoints = useMemo(() => ["60%", "90%"], []);
  const [localFilters, setLocalFilters] = useState<MinistryFilterState>(currentFilters);
  const { areas } = useOrganizationAreas();
  const { bottom: bottomInset } = useSafeAreaInsets();
  const { t } = useTranslation();

  useEffect(() => {
    setLocalFilters(currentFilters);
  }, [currentFilters]);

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

  const areaOptions = useMemo(
    () =>
      areas.map((area) => ({
        value: area.id.toString(),
        label: area.area_name,
        icon: (area.icon as MaterialIconType) || ("tag" as MaterialIconType),
        color: (area.color as any) || "neutral",
      })),
    [areas]
  );

  const handleClear = () => {
    setLocalFilters({
      ...MINISTRY_INITIAL_STATE,
      sortMode: localFilters.sortMode,
    });
  };

  const handleApply = () => {
    onApply(localFilters);
  };

  const renderFooter = useCallback(
    (props: any) => (
      <BottomSheetFooter {...props} bottomInset={bottomInset}>
        <View
          className="px-4 pt-3 pb-3 bg-white border-t border-neutral-100"
          style={{ minHeight: FOOTER_HEIGHT }}
        >
          <View className="flex-row gap-3">
            <Button
              label={t("explore.filters.clear", "Limpar")}
              onPress={handleClear}
              variant="secondary"
              className="flex-1"
            />
            <Button
              label={t("explore.filters.apply", "Aplicar Filtros")}
              onPress={handleApply}
              className="flex-1"
            />
          </View>
        </View>
      </BottomSheetFooter>
    ),
    [bottomInset, t, localFilters]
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
      <BottomSheetScrollView contentContainerStyle={{ paddingBottom: FOOTER_HEIGHT + 24 }}>
        <View className="px-5 pt-2">
          <Text className="text-lg font-bold text-neutral-900 mb-4 text-center">
            {t("ministries.filters.title", "Filtros")}
          </Text>

          <Text className="text-sm font-semibold text-neutral-700 mb-2">
            {t("explore.filters.distance", "Distância")}
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-6">
            {distanceOptions.map((opt) => {
              const selected = localFilters.maxDistance === opt.value;
              return (
                <TouchableOpacity
                  key={String(opt.value)}
                  onPress={() =>
                    setLocalFilters((prev) => ({ ...prev, maxDistance: opt.value }))
                  }
                  className={`px-3 py-2 rounded-full border ${
                    selected
                      ? "bg-primary-50 border-primary-200"
                      : "bg-neutral-50 border-neutral-200"
                  }`}
                >
                  <Text
                    className={`text-sm ${selected ? "text-primary-700 font-semibold" : "text-neutral-700"}`}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text className="text-sm font-semibold text-neutral-700 mb-2">
            {t("ministries.filters.areas", "Áreas de atuação")}
          </Text>
          <TagCloud
            options={areaOptions}
            selection={localFilters.areaIds.map(String)}
            onSelect={(value: string) =>
              setLocalFilters((prev) => {
                const exists = prev.areaIds.includes(parseInt(value, 10));
                const nextIds = exists
                  ? prev.areaIds.filter((id) => id !== parseInt(value, 10))
                  : [...prev.areaIds, parseInt(value, 10)];
                return { ...prev, areaIds: nextIds.filter((n) => !Number.isNaN(n)) };
              })
            }
            className="mb-6"
          />

          <View className="flex-row items-center justify-between py-3 mb-4">
            <View className="flex-1 pr-4">
              <Text className="text-sm font-semibold text-neutral-800">
                {t("ministries.filters.verifiedOnly", "Apenas verificados")}
              </Text>
              <Text className="text-xs text-neutral-500 mt-1">
                {t(
                  "ministries.filters.verifiedOnlyDescription",
                  "Mostrar somente ministérios com selo de verificação"
                )}
              </Text>
            </View>
            <Switch
              value={localFilters.verifiedOnly}
              onValueChange={(value) =>
                setLocalFilters((prev) => ({ ...prev, verifiedOnly: value }))
              }
            />
          </View>
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
};

export default MinistryFilterSheet;
