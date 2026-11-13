import { useEffect } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Button, Container, Text } from "@/components";
import { GoogleLoginButton } from "@/auth/components/GoogleLoginButton";
import LoginNotice from "@/auth/components/LoginNotice";
import { WelcomeCarousel } from "@/auth/components/WelcomeCarousel";
import { useAuthGate } from "@/auth/hooks/useAuthGate";

export default function Welcome() {
  const router = useRouter();
  const { t } = useTranslation();
  const { markFirstVisitShown } = useAuthGate();

  useEffect(() => {
    markFirstVisitShown();
  }, [markFirstVisitShown]);

  const browseAsVisitor = () => {
    router.replace("/(main)");
  };

  return (
    <Container scroll>
      <View className="flex-1 justify-center py-6">
        <WelcomeCarousel />
        <Text accessibilityRole="header" className="font-bold text-3xl text-center mt-8">
          {t("auth.welcomeScreen.title")}
        </Text>
        <Text className="text-base text-neutral-600 text-center leading-relaxed mt-3 px-4">
          {t("auth.welcomeScreen.subtitle")}
        </Text>
      </View>

      <View className="gap-y-3 mt-10">
        <GoogleLoginButton label={t("auth.welcomeScreen.continueGoogle")} />
        <Button
          icon="email"
          label={t("auth.welcomeScreen.continueEmail")}
          variant="secondary"
          className="w-full"
          testID="welcome-email"
          onPress={() => router.push("/onboarding/auth/login")}
        />
        <Button
          label={t("auth.authGate.buttons.continueAsVisitor")}
          variant="text"
          testID="welcome-visitor"
          onPress={browseAsVisitor}
        />
        <LoginNotice />
      </View>
    </Container>
  );
}
