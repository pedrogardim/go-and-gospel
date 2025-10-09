import React, { useCallback, useRef, useState } from "react";
import { Dimensions, View, ViewStyle } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from "@gorhom/bottom-sheet";

import { IconButton } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { OpportunitySheetTitle } from "./partials/OpportunitySheetTitle";
import { OpportunitySheetCarousel } from "./partials/OpportunitySheetCarousel";
import { OpportunitySheetInfo } from "./partials/OpportunitySheetInfo";
import { OpportunitySheetActions } from "./partials/OpportunitySheetActions";
import { useUserStore } from "@/user/store/useUserStore";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

interface OpportunitySheetProps {
  opportunity: Opportunity;
  className?: string;
  style?: ViewStyle;
}

const WIDTH = Dimensions.get("window").width;
const HEIGHT = Dimensions.get("window").height;

const SNAP_POINTS = [96, 96 + WIDTH / 2, HEIGHT];

const OpportunitySheet: React.FC<OpportunitySheetProps> = ({ opportunity, style }) => {
  const { top } = useSafeAreaInsets();
  const { user } = useUserStore();
  const [position, setPosition] = useState(0);
  const bottomSheetRef = useRef<BottomSheet>(null);

  const horizontalSwipe = Gesture.Pan().onUpdate((event) => {
    console.log(event);
    if (event.translationX > 50) {
      console.log("Swiped right");
      // Handle swipe right action
    } else if (event.translationX < -50) {
      console.log("Swiped left");
      // Handle swipe left action
    }
  });

  const handleSheetAnimates = useCallback((curr: number) => setPosition(curr), []);

  if (!opportunity) return;

  return (
    <GestureDetector gesture={horizontalSwipe}>
      <BottomSheet
        ref={bottomSheetRef}
        snapPoints={SNAP_POINTS}
        containerStyle={{ zIndex: 20 }}
        topInset={top}
        onChange={handleSheetAnimates}
        handleIndicatorStyle={position === 2 && { backgroundColor: "transparent" }}
        style={style}
        backdropComponent={(props) => (
          <BottomSheetBackdrop
            {...props}
            appearsOnIndex={2}
            disappearsOnIndex={1}
            opacity={1}
            style={[props.style, { backgroundColor: "white" }]}
          />
        )}
      >
        <BottomSheetScrollView
          className="flex-1 items-center"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          {position >= 2 && (
            <Animated.View entering={FadeIn} exiting={FadeOut} className="absolute right-4 z-10">
              <IconButton
                size="small"
                icon="close"
                className="text-neutral-600 bg-[#FFFFFF99]"
                onPress={() => bottomSheetRef.current?.snapToIndex(1)}
              />
            </Animated.View>
          )}
          <View className="flex-col flex-1 items-start justify-start px-4">
            <OpportunitySheetTitle opportunity={opportunity} position={position} />
            <OpportunitySheetCarousel opportunity={opportunity} />
            <OpportunitySheetInfo opportunity={opportunity} />
            {opportunity.org_user_id !== user.id && (
              <OpportunitySheetActions opportunity={opportunity} />
            )}
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    </GestureDetector>
  );
};

export default OpportunitySheet;
