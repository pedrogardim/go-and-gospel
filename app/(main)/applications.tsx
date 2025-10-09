import { Container, Text } from "@/components";
import { ApplicationList } from "@/application/components/ApplicationList";
import { useTranslation } from "react-i18next";

export default function Applications() {
  const { t } = useTranslation();
  return (
    <Container className="p-0 m-0" edges={["top"]}>
      <Text className="font-bold text-3xl p-4">{t("screen.applications")}</Text>
      <ApplicationList />
    </Container>
  );
}


