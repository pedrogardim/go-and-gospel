import { useTranslation } from "react-i18next";
import { Container, Text } from "@/components";
import SignupForm from "@/auth/components/SignupForm";

export default function Signup() {
  const { t } = useTranslation();
  return (
    <Container showBack scroll>
      <Text className="font-bold text-3xl mb-6">{t("auth.titles.register")}</Text>
      <SignupForm />
    </Container>
  );
}
