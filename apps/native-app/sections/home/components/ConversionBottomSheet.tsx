import React, { forwardRef } from "react";
import { View } from "react-native";
import BottomSheet from "@gorhom/bottom-sheet";
import { Text } from "@/components";

interface ConversionBottomSheetProps {
  onSignUp: () => void;
  onClose: () => void;
}

const ConversionBottomSheet = forwardRef<BottomSheet, ConversionBottomSheetProps>(
  ({ onSignUp, onClose }, ref) => {
    return (
      <BottomSheet ref={ref} index={-1} snapPoints={["80%"]} enablePanDownToClose onClose={onClose}>
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-2xl font-bold text-neutral-800 mb-4 text-center">
            Interested in serving?
          </Text>
          <Text className="text-base text-neutral-600 mb-6 text-center">
            Sign up in 30 seconds to apply for opportunities and connect with organizations
          </Text>
          <View className="w-full gap-3">
            <View className="bg-white rounded-xl p-4 border border-neutral-200">
              <View className="flex-row items-center mb-2">
                <View className="w-8 h-8 bg-secondary/20 rounded-full items-center justify-center mr-3">
                  <Text className="text-secondary font-bold">1</Text>
                </View>
                <Text className="text-base font-semibold text-neutral-800">
                  Create your profile
                </Text>
              </View>
              <Text className="text-sm text-neutral-600 ml-11">
                Tell us about your skills and interests
              </Text>
            </View>

            <View className="bg-white rounded-xl p-4 border border-neutral-200">
              <View className="flex-row items-center mb-2">
                <View className="w-8 h-8 bg-secondary/20 rounded-full items-center justify-center mr-3">
                  <Text className="text-secondary font-bold">2</Text>
                </View>
                <Text className="text-base font-semibold text-neutral-800">
                  Apply to opportunities
                </Text>
              </View>
              <Text className="text-sm text-neutral-600 ml-11">
                Find missions that match your calling
              </Text>
            </View>

            <View className="bg-white rounded-xl p-4 border border-neutral-200">
              <View className="flex-row items-center mb-2">
                <View className="w-8 h-8 bg-secondary/20 rounded-full items-center justify-center mr-3">
                  <Text className="text-secondary font-bold">3</Text>
                </View>
                <Text className="text-base font-semibold text-neutral-800">Make an impact</Text>
              </View>
              <Text className="text-sm text-neutral-600 ml-11">
                Connect and serve your community
              </Text>
            </View>

            <View className="bg-secondary py-4 rounded-xl mt-4">
              <Text
                testID="conversion-signup"
                className="text-white font-bold text-center text-base"
                onPress={onSignUp}
              >
                Sign Up Now
              </Text>
            </View>
          </View>
        </View>
      </BottomSheet>
    );
  }
);

ConversionBottomSheet.displayName = "ConversionBottomSheet";

export default ConversionBottomSheet;


