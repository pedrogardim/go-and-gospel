import { Dimensions, View } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import { Image } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";

type OpportunitySheetCarouselProps = {
  opportunity: Opportunity;
};

const width = Dimensions.get("window").width;

export const OpportunitySheetCarousel = ({ opportunity }: OpportunitySheetCarouselProps) => {
  const { images, profiles_organizations } = opportunity;
  return (
    <View className="w-full" style={{ height: width / 2 }}>
      <Carousel
        data={(images && images.length ? images : [profiles_organizations?.photo_url]) as string[]}
        width={width}
        height={width / 2}
        style={{ marginLeft: -16, maxHeight: width / 2 }}
        renderItem={({ index, item }) => (
          <Image className="h-full" key={index} source={{ uri: item }} />
        )}
      />
    </View>
  );
};
