import { useTranslation } from "react-i18next";
import { Button, Container, Image, Text } from "@/components";
import { useOpportunityCreationStep } from "@/opportunity/application/useOpportunityCreationStep";
import { useUserProfile } from "@/user/application/useUserProfile";

export default function OpportunityCreation() {
  const { t } = useTranslation();
  const { onNext } = useOpportunityCreationStep("index");
  const profile = useUserProfile();

  return (
    <Container showBack>
      <Text className="font-bold text-3xl mb-4 text-center">
        {t("opportunity.creation.titles.start")}
      </Text>
      <Image
        source={require("@/assets/images/illustration/launching.png")}
        className="w-full aspect-[1.6] mt-8"
        resizeMode="contain"
      />
      <Text className="text-neutral-500 font-bold mt-2 text-center">
        {t("opportunity.creation.helper.start", { ministry: profile.name })}
      </Text>
      <Button label={t("action.next")} onPress={onNext} />
    </Container>
  );
}
