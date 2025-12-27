import React from "react";
import { View } from "react-native";

import { Container, Skeleton } from "@/components";

export const OpportunityDetailsSkeleton = () => {
  return (
    <Container showBack scroll className="max-w-screen-lg mx-auto w-full">
      {/* Header Section */}
      <View className="mb-2">
        {/* Title */}
        <View className="mb-2 h-8 w-3/4 rounded overflow-hidden">
          <Skeleton />
        </View>
        {/* Organization Info */}
        <View className="flex-row items-center h-4 w-40 rounded overflow-hidden">
          <Skeleton />
        </View>
      </View>

      {/* Image Carousel */}
      <View className="mb-4 h-64 w-full rounded-lg overflow-hidden">
        <Skeleton />
      </View>

      {/* Info Cards - 2x2 Grid */}
      <View className="my-4">
        {/* First Row */}
        <View className="flex-row mb-3" style={{ gap: 8 }}>
          <View className="flex-1 bg-neutral-50 border border-neutral-200 rounded-lg p-2">
            <View className="h-5 w-5 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-16 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-24 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
          <View className="flex-1 bg-neutral-50 border border-neutral-200 rounded-lg p-2">
            <View className="h-5 w-5 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-20 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-28 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>
        {/* Second Row */}
        <View className="flex-row" style={{ gap: 8 }}>
          <View className="flex-1 bg-neutral-50 border border-neutral-200 rounded-lg p-2">
            <View className="h-5 w-5 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-16 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-20 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
          <View className="flex-1 bg-neutral-50 border border-neutral-200 rounded-lg p-2">
            <View className="h-5 w-5 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-3 w-16 rounded mb-1 overflow-hidden">
              <Skeleton />
            </View>
            <View className="h-4 w-24 rounded overflow-hidden">
              <Skeleton />
            </View>
          </View>
        </View>
      </View>

      {/* Description Section */}
      <View className="mb-4">
        <View className="h-6 w-32 rounded mb-2 overflow-hidden">
          <Skeleton />
        </View>
        <View className="h-px bg-neutral-200 mb-4" />
        <View className="h-4 w-full rounded mb-2 overflow-hidden">
          <Skeleton />
        </View>
        <View className="h-4 w-full rounded mb-2 overflow-hidden">
          <Skeleton />
        </View>
        <View className="h-4 w-3/4 rounded mb-4 overflow-hidden">
          <Skeleton />
        </View>
      </View>

      {/* Actions Section */}
      <View className="mb-4">
        <View className="h-12 w-full rounded-lg mb-3 overflow-hidden">
          <Skeleton />
        </View>
        <View className="h-10 w-full rounded-lg overflow-hidden">
          <Skeleton />
        </View>
      </View>

      {/* Social/Additional Section */}
      <View className="mb-4 h-20 w-full rounded-lg overflow-hidden">
        <Skeleton />
      </View>
    </Container>
  );
};
