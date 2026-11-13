import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";

interface HomeBannerProps {
  variant?: "top" | "bottom";
}

const HomeBanner: React.FC<HomeBannerProps> = ({ variant = "top" }) => {
  const { t } = useTranslation();
  const router = useRouter();

  const handleSignUp = () => {
    router.push("/onboarding/auth/login");
  };

  if (variant === "top") {
    return (
      <View className="bg-primary-dark px-5 py-3">
        <Text className="text-md text-white text-center mb-1">
          {t("home.banner.discover")}
        </Text>
        <Text className="text-xs text-white/80 text-center mb-2 italic">
          {t("home.banner.slogan")}
        </Text>
        <TouchableOpacity testID="home-banner-signup" onPress={handleSignUp}>
          <Text className="text-sm text-secondary text-center font-semibold">
            {t("home.banner.signupFree")} →
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="px-5 py-6 items-center gap-y-2">
      <Text className="text-lg font-bold text-neutral-800 text-center">
        {t("home.banner.seeMore")}
      </Text>
      <Text className="text-sm text-neutral-600 text-center">
        {t("home.banner.signupDescription")}
      </Text>
      <Text className="text-xs text-neutral-500 text-center italic">
        {t("home.banner.slogan")}
      </Text>
      <TouchableOpacity
        testID="home-banner-signup"
        onPress={handleSignUp}
        accessibilityLabel={t("home.banner.createAccount")}
        accessibilityRole="button"
      >
        <Text className="text-primary font-semibold text-base">
          {t("home.banner.createAccount")} →
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default HomeBanner;
