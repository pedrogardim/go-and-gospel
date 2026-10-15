import React from "react";
import { View, Platform, KeyboardAvoidingView, ScrollView, ScrollViewProps } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
  type SafeAreaViewProps,
} from "react-native-safe-area-context";

import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { IconButton } from "@/components/ui/actions/IconButton";
import clsx from "clsx";
import { useRouter } from "expo-router";

export interface ContainerProps extends SafeAreaViewProps, ScrollViewProps {
  safeArea?: "all" | "none" | "ios" | "android";
  avoidKeyboard?: boolean;
  keyboardAware?: boolean;
  scroll?: boolean;
  style?: any[];
  showBack?: boolean;
  onBack?: () => void;
  className?: string;
  children?: React.ReactNode;
}

const BackButton = ({ onPress }: { onPress?: () => void }) => {
  const router = useRouter();

  return (
    <View className="p-0 mb-2 self-start">
      <IconButton icon="arrow-left" testID="back" onPress={onPress || router.back} />
    </View>
  );
};

const Container: React.FC<ContainerProps> = ({
  safeArea = "all",
  avoidKeyboard = true,
  keyboardAware = true,
  scroll = false,
  style,
  children,
  showBack,
  onBack,
  className,
  ...props
}) => {
  const { top } = useSafeAreaInsets();
  if (scroll) {
    const ScrollViewComponent = keyboardAware ? KeyboardAwareScrollView : ScrollView;

    const WrapperComponent = avoidKeyboard ? KeyboardAvoidingView : View;

    return (
      <WrapperComponent
        className={clsx("flex-1 bg-neutral-100", "max-w-screen-lg mx-auto w-full", className)}
        behavior="height"
        style={[style?.find((e) => e["backgroundColor"])]}
      >
        <ScrollViewComponent
          className="bg-neutral-100"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[style, { padding: 16, paddingTop: top + 16 }]}
          style={[style?.find((e) => e["backgroundColor"])]}
          {...props}
        >
          {showBack && <BackButton onPress={onBack} />}
          {children}
        </ScrollViewComponent>
      </WrapperComponent>
    );
  }

  const isSafeArea =
    safeArea === "all" ||
    (safeArea === "ios" && Platform.OS === "ios") ||
    (safeArea === "android" && Platform.OS === "android");

  const ViewComponent = isSafeArea ? SafeAreaView : View;
  const WrapperComponent = avoidKeyboard ? KeyboardAvoidingView : View;

  return (
    <WrapperComponent className={clsx("flex-1 bg-neutral-100", className)} behavior="padding">
      <ViewComponent style={style} className="flex-1 bg-neutral-100 p-4 flex" {...props}>
        {showBack && <BackButton onPress={onBack} />}
        {children}
      </ViewComponent>
    </WrapperComponent>
  );
};

export default Container;
