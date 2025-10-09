import { Alert, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Button } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useUserStore } from "@/user/store/useUserStore";
import { useModal } from "@/auth/context/ModalContext";

interface OpportunitySheetActionsProps {
  opportunity: Opportunity;
}

export const OpportunitySheetActions = ({ opportunity }: OpportunitySheetActionsProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const { openModal } = useModal();

  const onJoin = () => {
    if (!user?.id) return openModal("auth");
    router.push(`/applications/request/${id}`);
  };

  const { id } = opportunity;

  return (
    <View className="w-full gap-y-2">
      <View className="flex-row gap-x-2">
        <Button
          className="flex-1 bg-green-500 opacity-50 py-2"
          icon="currency-usd"
          variant="success"
          label={t("opportunity.actions.give")}
          onPress={() => Alert.alert(t("alerts.comingSoon.title"), t("alerts.comingSoon.text"))}
        />
      </View>
      <Button label={t("opportunity.actions.join")} onPress={onJoin} icon="handshake" />
    </View>
  );
};
