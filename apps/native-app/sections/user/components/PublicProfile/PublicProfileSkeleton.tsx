import React from "react";
import { View } from "react-native";
import { Skeleton } from "@/components";

export const PublicProfileSkeleton = () => {
  return (
    <>
      {/* Profile Header Skeleton */}
      <View className="">
        {/* Avatar Skeleton - Centered */}
        <View className="items-center pt-6 pb-4">
          <View className="h-32 w-32 rounded-full overflow-hidden">
            <Skeleton />
          </View>
        </View>

        {/* Name Skeleton - Centered */}
        <View className="items-center mb-3 px-4">
          <View className="h-7 w-56 rounded overflow-hidden">
            <Skeleton />
          </View>
        </View>

        {/* Type Badge Skeleton - Centered */}
        <View className="items-center mb-3">
          <View className="h-7 w-28 rounded-full overflow-hidden">
            <Skeleton />
          </View>
        </View>

        {/* Location Skeleton - Centered */}
        <View className="items-center mb-2">
          <View className="h-4 w-32 rounded overflow-hidden">
            <Skeleton />
          </View>
        </View>

        {/* Join Date Skeleton - Centered */}
        <View className="items-center mb-3">
          <View className="h-3 w-40 rounded overflow-hidden">
            <Skeleton />
          </View>
        </View>

        {/* Bio/Description Skeleton - Centered */}
        <View className="px-4 pb-4">
          <View className="items-center space-y-2">
            <View className="h-4 w-full rounded overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-3/4 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>
      </View>

      {/* Skills/Areas Chips Skeleton */}
      <View className="mb-2">
        <View className="px-4 py-4">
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
      </View>

      {/* Impact Stats Skeleton */}
      <View className="bg-white mb-2">
        <View className="px-4 pt-4 pb-3">
          <View className="h-5 w-24 rounded overflow-hidden">
            <Skeleton />
          </View>
        </View>
        <View className="flex-row flex-wrap px-4 pb-4">
          {[1, 2, 3].map((index) => (
            <View key={index} className="flex-1 min-w-[33%] items-center mb-3 px-2">
              {/* Icon Skeleton */}
              <View className="h-6 w-6 rounded-full mb-2 overflow-hidden">
                <Skeleton />
              </View>
              {/* Value Skeleton */}
              <View className="h-8 w-12 rounded mb-1 overflow-hidden">
                <Skeleton />
              </View>
              {/* Label Skeleton */}
              <View className="h-3 w-20 rounded overflow-hidden">
                <Skeleton />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Opportunities Preview Skeleton (for organizations) */}
      <View className="bg-white mb-2">
        <View className="px-4 pt-4 pb-3">
          <View className="flex-row items-center justify-between">
            <View className="h-5 w-40 rounded overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-20 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>
        <View className="px-4 pb-4">
          {[1, 2].map((index) => (
            <View key={index} className={index < 2 ? "border-b border-neutral-100 pb-3 mb-3" : ""}>
              {/* Title Skeleton */}
              <View className="h-5 w-3/4 rounded mb-2 overflow-hidden">
                <Skeleton />
              </View>
              {/* Description Skeleton */}
              <View className="space-y-1 mb-2">
                <View className="h-4 w-full rounded overflow-hidden">
                  <Skeleton />
                </View>
                <View className="h-4 w-5/6 rounded overflow-hidden">
                  <Skeleton />
                </View>
              </View>
              {/* Date and Location Skeleton */}
              <View className="flex-row items-center">
                <View className="h-3 w-24 rounded mr-4 overflow-hidden">
                  <Skeleton />
                </View>
                <View className="h-3 w-32 rounded overflow-hidden">
                  <Skeleton />
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Primary CTA Skeleton - Fixed at bottom */}
      <View className="px-4 pt-3">
        <View className="h-14 w-full rounded-full overflow-hidden">
          <Skeleton />
        </View>
      </View>
    </>
  );
};
