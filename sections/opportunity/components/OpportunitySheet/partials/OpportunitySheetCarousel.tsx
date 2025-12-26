import React from "react";
import { View, Dimensions } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import { Image } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";

interface OpportunitySheetCarouselProps {
  opportunity: Opportunity;
}

const { width: windowWidth } = Dimensions.get("window");

export const OpportunitySheetCarousel: React.FC<OpportunitySheetCarouselProps> = ({ opportunity }) => {
  const images = opportunity.images || [];

  if (images.length === 0) {
    return (
      <View className="h-64 bg-neutral-100 items-center justify-center rounded-xl overflow-hidden mb-4">
         <Image 
            source={{ uri: opportunity.profiles_organizations?.photo_url }} 
            className="w-full h-full"
            resizeMode="cover"
         />
      </View>
    );
  }

  return (
    <View className="mb-4">
      <Carousel
        loop
        width={windowWidth - 32} // Assuming padding px-4
        height={256}
        autoPlay={images.length > 1}
        data={images}
        scrollAnimationDuration={1000}
        renderItem={({ item }) => (
          <View className="flex-1 rounded-2xl overflow-hidden mx-1">
            <Image
              source={{ uri: item }}
              className="w-full h-full"
              resizeMode="cover"
            />
          </View>
        )}
      />
    </View>
  );
};
