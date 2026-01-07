import React from "react";
import { View, ScrollView } from "react-native";
import { Skeleton } from "@/components";

export const ProfileSkeleton = () => {
  return (
    <ScrollView
      className="flex-1"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      {/* Profile Header Skeleton */}
      <View className="px-4 pt-6 pb-4">
        <View className="flex-row items-center mb-4">
          {/* Avatar Skeleton */}
          <View className="h-20 w-20 rounded-full overflow-hidden">
            <Skeleton />
          </View>
          <View className="ml-4 flex-1">
            {/* Join Date Skeleton */}
            <View className="h-3 w-24 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-32 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>

        {/* Name Skeleton */}
        <View className="flex-row items-center mb-2">
          <View className="h-7 w-48 rounded overflow-hidden">
            <Skeleton />
          </View>
        </View>

        {/* Description Skeleton */}
        <View className="space-y-2">
          <View className="h-4 w-full rounded overflow-hidden">
            <Skeleton />
          </View>
          <View className="h-4 w-3/4 rounded overflow-hidden">
            <Skeleton />
          </View>
        </View>
      </View>

      {/* Stats Section Skeleton */}
      <View className="bg-white rounded-2xl p-4 mx-4 mb-4">
        <View className="h-5 w-32 rounded mb-3 overflow-hidden">
          <Skeleton />
        </View>
        <View className="flex-row justify-around">
          <View className="items-center flex-1">
            <View className="h-8 w-12 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-24 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
          <View className="items-center flex-1">
            <View className="h-8 w-12 rounded mb-2 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-24 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>
      </View>

      {/* Skills/Areas Section Skeleton */}
      <View className="bg-white px-4 py-4 mb-2">
        <View className="flex-row flex-wrap gap-2">
          <View className="h-8 w-20 rounded-full overflow-hidden">
            <Skeleton />
          </View>
          <View className="h-8 w-24 rounded-full overflow-hidden">
            <Skeleton />
          </View>
          <View className="h-8 w-28 rounded-full overflow-hidden">
            <Skeleton />
          </View>
          <View className="h-8 w-22 rounded-full overflow-hidden">
            <Skeleton />
          </View>
        </View>
      </View>

      {/* Profile Options Skeleton */}
      <View className="bg-white px-4 py-2">
        <View className="space-y-3">
          {[1, 2, 3, 4].map((i: number) => (
            <View key={i} className="flex-row items-center py-2">
              <View className="h-6 w-6 rounded mr-3 overflow-hidden">
                <Skeleton />
              </View>
              <View className="h-4 flex-1 rounded overflow-hidden">
                <Skeleton />
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};



