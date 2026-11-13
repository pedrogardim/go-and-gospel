import React, { useEffect, useRef } from "react";
import { View, TouchableOpacity } from "react-native";
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Icon, Text } from "@/components";
import { useRouter } from "expo-router";
import { AuthGateScenario } from "../hooks/useAuthGate";

type AuthGateModalProps = {
  open: boolean;
  scenario: AuthGateScenario | null;
  onClose: () => void;
  onSignup: () => void;
  onLogin: () => void;
  onContinueAsVisitor?: () => void;
};

export const AuthGateModal = ({
  open,
  scenario,
  onClose,
  onSignup,
  onLogin,
  onContinueAsVisitor,
}: AuthGateModalProps) => {
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  const ref = useRef<BottomSheetModal>(null);
  const router = useRouter();

  const handleSignup = () => {
    onSignup();
    onClose();
    router.push("/onboarding/auth/signup");
  };

  const handleLogin = () => {
    onLogin();
    onClose();
    router.push("/onboarding/auth/login");
  };

  const handleContinueAsVisitor = () => {
    if (onContinueAsVisitor) {
      onContinueAsVisitor();
    }
    onClose();
  };

  useEffect(() => {
    open ? ref.current?.present() : ref.current?.dismiss();
  }, [open]);

  const bullets = [
    t("auth.authGate.bullets.findMissions"),
    t("auth.authGate.bullets.chatMinistries"),
    t("auth.authGate.bullets.trackImpact"),
  ];

  const showContinueLink = scenario === "first-visit";

  return (
    <BottomSheetModal
      ref={ref}
      name="auth-gate"
      backdropComponent={(props) => (
        <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
      )}
      animateOnMount
      enablePanDownToClose
      enableDynamicSizing
      onDismiss={onClose}
    >
      <BottomSheetView className="items-center" style={{ paddingBottom: bottom }}>
        <View className="px-6 gap-y-5 pb-4 w-full">
          {/* Title */}
          <Text className="font-bold text-2xl text-center">{t("auth.authGate.title")}</Text>

          {/* Subtitle with signup CTA */}
          <Text className="text-base text-neutral-600 text-center leading-relaxed max-w-[85%] self-center">
            {t("auth.authGate.subtitleWithCta")}
          </Text>

          <Text className="text-sm text-neutral-500 text-center italic max-w-[85%] self-center">
            {t("auth.authGate.slogan")}
          </Text>

          {/* Bullets */}
          <View className="gap-y-3 mt-2">
            {bullets.map((bullet, index) => (
              <View className="flex-row items-start" key={index}>
                <Icon name="check" className="mr-3 text-sm text-neutral-500 mt-1" />
                <Text className="flex-1 text-base text-neutral-700 leading-relaxed">{bullet}</Text>
              </View>
            ))}
          </View>

          {/* Primary CTA - Signup */}
          <Button
            label={t("auth.authGate.buttons.signup")}
            variant="primary"
            className="mt-2"
            onPress={handleSignup}
            testID="auth-gate-signup"
            block
          />

          {/* Secondary CTA - Login */}
          <Button
            label={t("auth.authGate.buttons.login")}
            variant="secondary"
            onPress={handleLogin}
            testID="auth-gate-login"
            block
          />

          {/* Continue as Visitor Link (only on first visit) */}
          {showContinueLink && (
            <TouchableOpacity
              onPress={handleContinueAsVisitor}
              className="mt-3 py-2 items-center"
              activeOpacity={0.7}
            >
              <Text className="text-sm text-neutral-500">
                {t("auth.authGate.buttons.continueAsVisitor")}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
};

export default AuthGateModal;
