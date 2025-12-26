import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import BottomSheet, { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface ExploreFilterSheetProps {
  bottomSheetRef: React.RefObject<BottomSheet>;
  filters: any;
  userLocation: string | null;
  onApply: (newFilters: any) => void;
  onClose: () => void;
}

const ExploreFilterSheet: React.FC<ExploreFilterSheetProps> = ({
  bottomSheetRef,
  filters: currentFilters,
  userLocation,
  onApply,
  onClose,
}) => {
  const snapPoints = useMemo(() => ["60%", "90%"], []);
  const [localFilters, setLocalFilters] = useState(currentFilters);

  const renderBackdrop = (props: any) => (
    <BottomSheetBackdrop
      {...props}
      disappearsOnIndex={-1}
      appearsOnIndex={0}
      opacity={0.5}
    />
  );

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
        <View className="flex-row items-center justify-between mb-4">
           <TouchableOpacity onPress={() => setLocalFilters(currentFilters)}>
             <Text className="text-primary font-medium">Limpar</Text>
           </TouchableOpacity>
           <Text className="text-lg font-bold text-neutral-900">Filtros</Text>
           <TouchableOpacity onPress={onClose}>
             <MaterialCommunityIcons name="close" size={24} color="#64748B" />
           </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View className="py-10 items-center">
             <MaterialCommunityIcons name="filter-variant" size={48} color="#E5E7EB" />
             <Text className="text-neutral-500 text-center mt-4">
                Personalize sua busca por oportunidades
             </Text>
          </View>
        </ScrollView>
        
        <TouchableOpacity
          className="bg-primary p-4 rounded-xl mt-4"
          onPress={() => onApply(localFilters)}
        >
          <Text className="text-white text-center font-bold">Aplicar Filtros</Text>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
};

export default ExploreFilterSheet;
