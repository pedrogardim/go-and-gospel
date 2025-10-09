import React, { useEffect, useRef } from "react";
import { Dimensions, View, ViewStyle } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import OpportunityCard from "../OpportunityCard/OpportunityCard";
import { Opportunity } from "@/opportunity/domain/Opportunity";

interface OpportunitySwiperProps {
  opportunities: Opportunity[];
  focused?: string | null;
  onSnapToItem?: (index: number) => void;
  className?: string;
  style?: ViewStyle;
}

const { width } = Dimensions.get("window");
const CARD_HEIGHT = 200;

const OpportunitySwiper: React.FC<OpportunitySwiperProps> = ({
  opportunities,
  focused,
  onSnapToItem,
  className,
  style,
}) => {
  const carouselRef = useRef<any>(null);

  useEffect(() => {
    if (focused !== undefined) {
      const index = opportunities.findIndex((o) => o.id === focused);
      if (index !== -1) {
        carouselRef.current?.scrollTo({ index, animated: true });
      }
    }
  }, [focused]);

  if (!opportunities || opportunities.length === 0) return null;

  return (
    <View className={className} style={style}>
      <Carousel
        ref={carouselRef}
        data={opportunities}
        width={width}
        height={CARD_HEIGHT}
        renderItem={({ item }) => <OpportunityCard opportunity={item} />}
        onSnapToItem={onSnapToItem}
        mode="parallax"
        modeConfig={{
          parallaxScrollingScale: 0.9,
          parallaxScrollingOffset: 50,
        }}
        pagingEnabled
        snapEnabled
      />
    </View>
  );
};

export default OpportunitySwiper;
