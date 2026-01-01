import React from "react";
import { View, Dimensions } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { OpportunityImageWithFallback } from "../../OpportunityImageWithFallback";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";

interface OpportunitySheetCarouselProps {
  opportunity: Opportunity;
}

const { width: windowWidth } = Dimensions.get("window");

export const OpportunitySheetCarousel: React.FC<OpportunitySheetCarouselProps> = ({
  opportunity,
}) => {
  const images = opportunity.images || [];
  const { skills } = useVolunteerSkills();

  // Get primary requirement for fallback display
  const primaryRequirementId = opportunity.requirements?.[0];
  const requirementData = primaryRequirementId
    ? skills.find((skill) => skill.id === primaryRequirementId)
    : null;

  if (images.length === 0) {
    // Compact height when no image - but still show badge
    return (
      <View className="mb-4 rounded-xl overflow-hidden">
        <OpportunityImageWithFallback
          uri={opportunity.profiles_organizations?.photo_url || null}
          fallbackHeight={140}
          className="w-full"
          fallbackIcon={requirementData?.icon}
          fallbackText={opportunity.profiles_organizations?.org_name}
          fallbackCategoryName={requirementData?.skill_name}
          showCategoryBadge={true}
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
            <OpportunityImageWithFallback uri={item} className="w-full h-full" />
          </View>
        )}
      />
    </View>
  );
};
