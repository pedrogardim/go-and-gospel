import { useState } from "react";
import { View, Image, useWindowDimensions, LayoutChangeEvent } from "react-native";
import Carousel from "react-native-reanimated-carousel";

const SLIDES = [
  require("@/assets/images/illustration/welcome.png"),
  require("@/assets/images/illustration/explore.png"),
  require("@/assets/images/illustration/chatting.png"),
];

const CAROUSEL_HEIGHT = 240;

export const WelcomeCarousel = () => {
  const { width: windowWidth } = useWindowDimensions();
  const [width, setWidth] = useState(Math.max(windowWidth - 32, 280));
  const [index, setIndex] = useState(0);

  const onLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0 && nextWidth !== width) {
      setWidth(nextWidth);
    }
  };

  return (
    <View className="w-full items-center" onLayout={onLayout}>
      <Carousel
        loop
        width={width}
        height={CAROUSEL_HEIGHT}
        autoPlay
        autoPlayInterval={4000}
        data={SLIDES}
        scrollAnimationDuration={800}
        onProgressChange={(_, absoluteProgress) => {
          const next = Math.round(absoluteProgress) % SLIDES.length;
          if (next !== index) setIndex(next);
        }}
        renderItem={({ item }) => (
          <View className="flex-1 items-center justify-center px-4">
            <Image
              source={item}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
              style={{ width: width - 32, height: CAROUSEL_HEIGHT }}
            />
          </View>
        )}
      />
      <View className="flex-row items-center justify-center mt-3 gap-x-2">
        {SLIDES.map((_, slideIndex) => (
          <View
            key={slideIndex}
            className={
              slideIndex === index ? "h-2 w-6 rounded-full bg-primary" : "h-2 w-2 rounded-full bg-neutral-300"
            }
          />
        ))}
      </View>
    </View>
  );
};
