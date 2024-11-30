import { Container, Text } from "@/components";
import { ConnectionList } from "@/connections/components/ConnectionList";
import { useTranslation } from "react-i18next";

export default function Connections() {
  const { t } = useTranslation();
  return (
    <Container className="p-0 m-0" edges={["top"]}>
      <Text className="font-bold text-3xl p-4">{t("screen.connections")}</Text>
      <ConnectionList />
    </Container>
  );
}
