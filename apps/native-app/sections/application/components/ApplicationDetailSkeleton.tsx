import React from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Skeleton } from "@/components";

export const ApplicationDetailSkeleton = () => {
  const { top } = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-neutral-200">
      {/* Safe Area with white background */}
      <View className="bg-white" style={{ paddingTop: top }}>
        {/* Header */}
        <View className="flex-row items-center px-5 pb-4 border-b border-neutral-200">
          {/* Back button */}
          <View className="h-6 w-6 mr-3 overflow-hidden">
            <Skeleton />
          </View>
          {/* Photo */}
          <View className="h-10 w-10 rounded-full mr-3 overflow-hidden">
            <Skeleton />
          </View>
          {/* Name and title */}
          <View className="flex-1">
            <View className="h-5 w-40 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-56 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
          {/* Action buttons */}
          <View className="flex-row ml-2">
            <View className="h-8 w-8 rounded mr-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-8 w-8 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>
      </View>

      {/* Timeline Stepper */}
      <View className="bg-white px-5 py-3 border-b border-neutral-200">
        <View className="flex-row items-start">
          {/* Step 1 */}
          <View className="items-center flex-shrink-0" style={{ minWidth: 70 }}>
            <View className="w-5 h-5 rounded-full overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-16 rounded mt-1.5 overflow-hidden">
              <Skeleton />
            </View>
          </View>
          {/* Connector */}
          <View className="flex-1 self-center mb-3">
            <View className="h-[2px] rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
          {/* Step 2 */}
          <View className="items-center flex-shrink-0" style={{ minWidth: 70 }}>
            <View className="w-5 h-5 rounded-full overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-20 rounded mt-1.5 overflow-hidden">
              <Skeleton />
            </View>
          </View>
          {/* Connector */}
          <View className="flex-1 self-center mb-3">
            <View className="h-[2px] rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
          {/* Step 3 */}
          <View className="items-center flex-shrink-0" style={{ minWidth: 70 }}>
            <View className="w-5 h-5 rounded-full overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-16 rounded mt-1.5 overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View className="bg-white px-5 py-2 border-b border-neutral-200">
        <View className="flex-row" style={{ gap: 8 }}>
          <View className="flex-1 h-10 rounded-lg overflow-hidden">
            <Skeleton />
          </View>
          <View className="flex-1 h-10 rounded-lg overflow-hidden">
            <Skeleton />
          </View>
        </View>
      </View>

      {/* Tab Content */}
      <View className="flex-1 bg-neutral-100">
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Quick Summary */}
          <View className="bg-white rounded-lg p-4 mb-4">
            <View className="h-5 w-32 rounded mb-3 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-3/4 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-2/3 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-1/2 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>

          {/* Requirements */}
          <View className="bg-white rounded-lg p-4 mb-4">
            <View className="h-5 w-32 rounded mb-3 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-full rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-5/6 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>

          {/* Next Steps */}
          <View className="bg-white rounded-lg p-4 mb-4">
            <View className="h-5 w-32 rounded mb-3 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-full rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-4/5 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>

          {/* Actions */}
          <View className="bg-white rounded-lg p-4">
            <View className="h-5 w-24 rounded mb-3 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-12 w-full rounded-lg overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

