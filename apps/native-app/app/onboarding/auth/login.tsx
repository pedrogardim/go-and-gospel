import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import { View } from "react-native";

import { Container, Text, Button } from "@/components";
import { GoogleLoginButton } from "@/auth/components/GoogleLoginButton";
import LoginNotice from "@/auth/components/LoginNotice";

export default function Login() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Container showBack scroll>
      <Text className="font-bold text-3xl mb-2">{t("auth.titles.login")}</Text>
      <Text className="font-semibold text-xl mb-3 text-gray-700">{t("auth.login.subtitle")}</Text>
      <Text className="text-base mb-8 text-gray-600 leading-relaxed">
        {t("auth.login.description")}
      </Text>

      <View className="gap-y-3">
        <GoogleLoginButton />
        <Button
          icon="email"
          label={t("auth.messages.emailSignIn")}
          variant="secondary"
          className="w-full"
          testID="login-email"
          onPress={() => router.push("./login-email")}
        />
      </View>

      <LoginNotice />
    </Container>
  );
}
