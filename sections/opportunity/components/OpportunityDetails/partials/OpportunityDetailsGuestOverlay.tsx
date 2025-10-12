import { TouchableOpacity, View } from "react-native";
import { useTranslation } from "react-i18next";

import { Text } from "@/components";
import { useModal } from "@/auth/context/ModalContext";

export const OpportunityDetailsGuestOverlay = () => {
  const { t } = useTranslation();
  const { openModal } = useModal();

  return (
    <View className="fixed top-0 left-0 right-0 bg-primary py-3 gap-y-1">
      <Text className="text-center font-bold text-white text-md">
        {t("opportunity.details.guest.title")}
      </Text>
      <Text className="text-sm text-center text-white">
        {t("opportunity.details.guest.message")}
      </Text>
      <TouchableOpacity onPress={() => openModal("auth")}>
        <Text className="text-sm text-secondary text-center font-semibold">
          {t("opportunity.details.guest.action") + " →"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
