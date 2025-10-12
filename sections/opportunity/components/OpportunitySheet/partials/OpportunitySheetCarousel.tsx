import { Dimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Carousel from "react-native-reanimated-carousel";
import { useTranslation } from "react-i18next";

import { Image, Icon, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { getOpportunityStatusBadge } from "../../OpportunityDetails/partials/OpportunityDetailsHeader";

type OpportunitySheetCarouselProps = {
  opportunity: Opportunity;
};

const width = Dimensions.get("window").width;
const CAROUSEL_HEIGHT = 200; // Reduced from ~480px to 200px

export const OpportunitySheetCarousel = ({ opportunity }: OpportunitySheetCarouselProps) => {
  const { t } = useTranslation();
  const { images, profiles_organizations, requirements } = opportunity;

  const hasImages = images && images.length > 0;
  const imageData = hasImages
    ? images
    : profiles_organizations?.photo_url
    ? [profiles_organizations?.photo_url]
    : [];

  // Get status badge
  const statusBadge = getOpportunityStatusBadge(opportunity, t);

  return (
    <View className="w-full mb-4" style={{ height: CAROUSEL_HEIGHT }}>
      {imageData.length > 0 ? (
        <Carousel
          data={imageData as string[]}
          width={width}
          height={CAROUSEL_HEIGHT}
          style={{ marginLeft: -16, maxHeight: CAROUSEL_HEIGHT }}
          renderItem={({ index, item }) => (
            <Image className="h-full" key={index} source={{ uri: item }} />
          )}
        />
      ) : (
        // Gradient placeholder if no image
        <LinearGradient
          colors={["rgba(74, 144, 226, 0.2)", "rgba(126, 211, 33, 0.2)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            height: CAROUSEL_HEIGHT,
            marginLeft: -16,
            width: width,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {/* Category icon if available */}
          <Icon name="handshake" className="text-white" style={{ fontSize: 48 }} />
        </LinearGradient>
      )}

      {/* Status Badge Overlay - Top Right Corner */}
      <View
        className="absolute top-3 right-3 px-2 py-1 rounded-lg"
        style={{
          backgroundColor: statusBadge.color + "E6", // 90% opacity
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        <Text className="text-white text-xs font-bold">{statusBadge.label}</Text>
      </View>
    </View>
  );
};
