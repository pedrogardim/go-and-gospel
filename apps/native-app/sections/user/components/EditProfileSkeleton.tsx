import React from "react";
import { View, ScrollView } from "react-native";
import { Skeleton } from "@/components";

export const EditProfileSkeleton = () => {
  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      <View className="gap-y-6 px-4">
        {/* Title Skeleton */}
        <View className="h-9 w-48 rounded mb-4 overflow-hidden">
          <Skeleton />
        </View>

        {/* Image Picker Skeleton */}
        <View className="items-center mb-6">
          <View className="h-40 w-40 rounded-full overflow-hidden">
            <Skeleton />
          </View>
        </View>

        {/* Input Fields Skeleton */}
        <View className="space-y-6">
          {/* Name/Organization Name */}
          <View>
            <View className="h-3 w-32 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-12 w-full rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>

          {/* Description/Bio */}
          <View>
            <View className="h-3 w-24 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-32 w-full rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>

          {/* Optional Fields (Website, CNPJ, Location) */}
          <View>
            <View className="h-3 w-28 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-12 w-full rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>

          <View>
            <View className="h-3 w-20 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-12 w-full rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>

          {/* Location Skeleton */}
          <View>
            <View className="h-3 w-24 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-12 w-full rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>

          {/* TagCloud Section Skeleton */}
          <View>
            <View className="h-3 w-36 rounded mb-3 overflow-hidden">
              <Skeleton />
            </View>
            <View className="flex-row flex-wrap gap-2">
              <View className="h-10 w-24 rounded-full overflow-hidden">
                <Skeleton />
              </View>
              <View className="h-10 w-28 rounded-full overflow-hidden">
                <Skeleton />
              </View>
              <View className="h-10 w-32 rounded-full overflow-hidden">
                <Skeleton />
              </View>
            </View>
          </View>

          {/* Save Button Skeleton */}
          <View className="h-12 w-full rounded-full overflow-hidden mt-4">
            <Skeleton />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

