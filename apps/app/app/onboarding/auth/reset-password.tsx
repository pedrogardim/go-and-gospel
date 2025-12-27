import { useTranslation } from "react-i18next";

import { Container, Text } from "@/components";
import { ResetPasswordForm } from "@/auth/components/ResetPasswordForm";

export default function ResetPassword() {
  const { t } = useTranslation();
  return (
    <Container showBack scroll>
      <Text className="font-bold text-3xl mb-6">{t("auth.titles.forgotPassword")}</Text>
      <ResetPasswordForm />
    </Container>
  );
}
