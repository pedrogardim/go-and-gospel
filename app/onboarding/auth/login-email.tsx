import { useTranslation } from "react-i18next";

import { Container, Text } from "@/components";
import LoginForm from "@/auth/components/LoginForm";

export default function LoginEmail() {
  const { t } = useTranslation();
  return (
    <Container showBack scroll>
      <Text className="font-bold text-3xl mb-6">{t("auth.titles.login")}</Text>
      <LoginForm />
    </Container>
  );
}
