import React, { useMemo } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface ExploreSortSheetProps {
  bottomSheetRef: React.RefObject<BottomSheet>;
  currentSort: "proximity" | "recent" | "urgent";
  onSelectSort: (sort: "proximity" | "recent" | "urgent") => void;
  onClose: () => void;
}

const ExploreSortSheet: React.FC<ExploreSortSheetProps> = ({
  bottomSheetRef,
  currentSort,
  onSelectSort,
  onClose,
}) => {
  const snapPoints = useMemo(() => ["35%"], []);

  const renderBackdrop = (props: any) => (
    <BottomSheetBackdrop
      {...props}
      disappearsOnIndex={-1}
      appearsOnIndex={0}
      opacity={0.5}
    />
  );

  const options = [
    { id: "proximity", label: "Próximas de mim", icon: "map-marker-radius", desc: "Baseado na sua localização" },
    { id: "recent", label: "Recentes", icon: "clock-outline", desc: "Novas oportunidades primeiro" },
    { id: "urgent", label: "Mais Urgentes", icon: "alert-circle-outline", desc: "Data de início próxima" },
  ];

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      enablePanDownToClose
      onClose={onClose}
    >
      <View className="flex-1 px-5 pb-8">
        <Text className="text-lg font-bold text-neutral-900 mb-4 text-center">
          Ordenar por
        </Text>
        
        <View className="gap-2">
            {options.map((opt) => {
                const isSelected = currentSort === opt.id;
                return (
                    <TouchableOpacity
                        key={opt.id}
                        onPress={() => onSelectSort(opt.id as any)}
                        className={`flex-row items-center p-3 rounded-xl border ${
                            isSelected ? "bg-primary-50 border-primary-200" : "bg-white border-neutral-100"
                        }`}
                    >
                        <View className={`w-10 h-10 rounded-full items-center justify-center ${
                             isSelected ? "bg-white" : "bg-neutral-50"
                        }`}>
                             <MaterialCommunityIcons 
                                name={opt.icon as any} 
                                size={22} 
                                color={isSelected ? "#0EA5E9" : "#64748B"} 
                             />
                        </View>
                        <View className="ml-3 flex-1">
                            <Text className={`font-semibold ${isSelected ? "text-primary-900" : "text-neutral-900"}`}>
                                {opt.label}
                            </Text>
                            <Text className="text-xs text-neutral-500">{opt.desc}</Text>
                        </View>
                        {isSelected && (
                             <MaterialCommunityIcons name="check" size={20} color="#0EA5E9" />
                        )}
                    </TouchableOpacity>
                )
            })}
        </View>
      </View>
    </BottomSheet>
  );
};

export default ExploreSortSheet;
