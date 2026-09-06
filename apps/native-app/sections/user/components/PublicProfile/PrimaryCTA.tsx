import React, { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Button } from "@/components";
import { useUserStore } from "@/user/store/useUserStore";
import { useModal } from "@/auth/context/modalContext";
import { useApi } from "@/common/context/ApiContext";

interface PrimaryCTAProps {
  targetUserId: string;
  profileType: "volunteer" | "organization";
  firstOpportunityId?: string;
  t: ReturnType<typeof useTranslation>["t"];
}

export const PrimaryCTA: React.FC<PrimaryCTAProps> = ({
  targetUserId,
  profileType,
  firstOpportunityId,
  t,
}) => {
  const router = useRouter();
  const { user } = useUserStore();
  const { openModal } = useModal();
  const { repo } = useApi();
  const [isOpening, setIsOpening] = useState(false);

  if (user?.id && user.id === targetUserId) {
    return null;
  }

  const handleConversar = async () => {
    if (!user?.id) {
      openModal("auth-gate");
      return;
    }

    if (!repo?.application) return;

    setIsOpening(true);
    try {
      const shared = await repo.application.findSharedWithUser(user.id, targetUserId);
      if (shared?.id) {
        router.push(`/applications/${shared.id}?tab=chat` as any);
        return;
      }

      if (profileType === "organization") {
        if (firstOpportunityId) {
          router.push(`/opportunity/${firstOpportunityId}` as any);
          return;
        }
        router.push("/(main)" as any);
        return;
      }

      router.push(`/applications?target=${targetUserId}` as any);
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <View className="px-4 pt-3">
      <Button
        label={t("user.profile.actions.chat", "Conversar")}
        icon="message-outline"
        variant="primary"
        size="large"
        onPress={handleConversar}
        disabled={isOpening}
        block
      />
    </View>
  );
};
