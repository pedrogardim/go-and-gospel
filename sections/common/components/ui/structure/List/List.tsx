import { useState } from "react";
import { ActivityIndicator, FlatList, FlatListProps, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { neutral } from "tailwindcss/colors";

import { NoResults } from "@/components/ui/feedback";
import { NoResultsType } from "../../feedback/NoResults/NoResults";

interface ListProps<T> extends FlatListProps<T> {
  type: NoResultsType;
  isLoading?: boolean;
}

export const List = <T,>({ isLoading, type, contentContainerStyle, ...props }: ListProps<T>) => {
  const [isScrolling, setIsScrolling] = useState(false);
  return (
    <View className="flex-1">
      <FlatList
        {...props}
        onScroll={(e) => setIsScrolling(e.nativeEvent.contentOffset.y > 0)}
        ListEmptyComponent={isLoading ? <ActivityIndicator /> : <NoResults type={type} />}
        contentContainerStyle={{ paddingBottom: 64, ...(contentContainerStyle as any) }}
      />
      {isScrolling && (
        <LinearGradient
          colors={[neutral[100], neutral[100] + "00"]}
          style={{ position: "absolute", top: 0, left: 0, right: 0, height: 8 }}
        />
      )}
    </View>
  );
};

export default List;
