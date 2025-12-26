import React, { useState } from "react";
import { FlatList, FlatListProps, View, ActivityIndicator } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { neutral } from "tailwindcss/colors";

import { NoResults, NoResultsType } from "../../feedback/NoResults/NoResults";

interface ListProps<T> extends FlatListProps<T> {
  type: NoResultsType;
  isLoading?: boolean;
  variant?: "visitor" | "volunteer" | "organization";
}

export const List = <T,>({ isLoading, type, variant, contentContainerStyle, ...props }: ListProps<T>) => {
  const [isScrolling, setIsScrolling] = useState(false);
  return (
    <View className="flex-1">
      <FlatList
        className="flex-1"
        {...props}
        onScroll={(e) => setIsScrolling(e.nativeEvent.contentOffset.y > 0)}
        ListEmptyComponent={
          isLoading ? (
            <View className="flex-1 justify-center items-center py-20">
              <ActivityIndicator color="#1E3A8A" size="large" />
            </View>
          ) : (
            <NoResults type={type} variant={variant} />
          )
        }
        contentContainerStyle={[
          { paddingBottom: 64, flexGrow: 1 },
          contentContainerStyle as any,
        ]}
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
