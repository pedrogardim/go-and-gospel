import React, { useEffect, useMemo } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { BottomSheetModal, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { MinistryFilterState } from "@/ministries/application/useMinistryFilters";

interface MinistrySortSheetProps {
  bottomSheetRef: React.RefObject<BottomSheetModal>;
  currentSort: MinistryFilterState["sortMode"];
  onSelectSort: (sort: MinistryFilterState["sortMode"]) => void;
  onClose: () => void;
  open?: boolean;
}

const MinistrySortSheet: React.FC<MinistrySortSheetProps> = ({
  bottomSheetRef,
  currentSort,
  onSelectSort,
  onClose,
  open = false,
}) => {
  const { t } = useTranslation();
  const snapPoints = useMemo(() => ["35%"], []);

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

  const options = useMemo(
    () => [
      {
        id: "proximity" as const,
        label: t("ministries.sort.proximity.label", "Próximos de mim"),
        icon: "map-marker-radius",
        desc: t("ministries.sort.proximity.description", "Baseado na sua localização"),
      },
      {
        id: "recent" as const,
        label: t("ministries.sort.recent.label", "Recentes"),
        icon: "clock-outline",
        desc: t("ministries.sort.recent.description", "Ministérios cadastrados recentemente"),
      },
      {
        id: "name" as const,
        label: t("ministries.sort.name.label", "Nome A–Z"),
        icon: "sort-alphabetical-ascending",
        desc: t("ministries.sort.name.description", "Ordem alfabética"),
      },
    ],
    [t]
  );

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      enablePanDownToClose
      onDismiss={onClose}
      enableDynamicSizing={false}
      animateOnMount
    >
      <View className="flex-1 px-5 pb-8">
        <Text className="text-lg font-bold text-neutral-900 mb-4 text-center">
          {t("ministries.sort.title", "Ordenar por")}
        </Text>

        <View className="gap-2">
          {options.map((opt) => {
            const isSelected = currentSort === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                onPress={() => onSelectSort(opt.id)}
                className={`flex-row items-center p-3 rounded-xl border ${
                  isSelected ? "bg-primary-50 border-primary-200" : "bg-white border-neutral-100"
                }`}
              >
                <View
                  className={`w-10 h-10 rounded-full items-center justify-center ${
                    isSelected ? "bg-white" : "bg-neutral-50"
                  }`}
                >
                  <MaterialCommunityIcons
                    name={opt.icon as any}
                    size={22}
                    color={isSelected ? "#0EA5E9" : "#64748B"}
                  />
                </View>
                <View className="ml-3 flex-1">
                  <Text
                    className={`font-semibold ${
                      isSelected ? "text-primary-900" : "text-neutral-900"
                    }`}
                  >
                    {opt.label}
                  </Text>
                  <Text className="text-xs text-neutral-500">{opt.desc}</Text>
                </View>
                {isSelected && (
                  <MaterialCommunityIcons name="check" size={20} color="#0EA5E9" />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </BottomSheetModal>
  );
};

export default MinistrySortSheet;
