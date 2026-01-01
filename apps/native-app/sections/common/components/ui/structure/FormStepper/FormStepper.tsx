import { useState, useRef, ReactElement, cloneElement } from "react";
import { View, Animated, useWindowDimensions } from "react-native";
import { useTranslation } from "react-i18next";
import { Container } from "../Container";
import { ProgressBar } from "../../feedback/ProgressBar";
import { Text } from "../../foundation/Text";
import { useRouter } from "expo-router";

interface FormStepperProps {
  steps: ReactElement[];
  progressKey?: string;
  onBack?: () => void;
}

export const FormStepper = ({
  steps,
  progressKey = "onboarding.progress",
  onBack,
}: FormStepperProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();

  const goToNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
      Animated.spring(translateX, {
        toValue: -(currentStep + 1) * width,
        useNativeDriver: true,
        tension: 65,
        friction: 10,
      }).start();
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      Animated.spring(translateX, {
        toValue: -(currentStep - 1) * width,
        useNativeDriver: true,
        tension: 65,
        friction: 10,
      }).start();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      goToPreviousStep();
    } else if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  const totalSteps = steps.length;

  return (
    <Container showBack onBack={handleBack} scroll>
      {/* Progress Indicator */}
      <View className="mb-6">
        <Text className="text-neutral-500 text-center mb-2">
          {t(progressKey, { current: currentStep + 1, total: totalSteps })}
        </Text>
        <ProgressBar current={currentStep + 1} total={totalSteps} showSteps />
      </View>

      {/* Steps Container with Animation */}
      <Animated.View
        className="flex-row flex-1 gap-9"
        style={{
          transform: [{ translateX }],
        }}
      >
        {steps.map((step, index) => (
          <View key={index} style={{ width: width - 32 }}>
            {cloneElement(step, { onNext: goToNextStep })}
          </View>
        ))}
      </Animated.View>
    </Container>
  );
};
