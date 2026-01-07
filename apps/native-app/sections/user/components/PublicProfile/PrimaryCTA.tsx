import React from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Button } from "@/components";
import { useUserStore } from "@/user/store/useUserStore";
import { useModal } from "@/auth/context/modalContext";

interface PrimaryCTAProps {
  targetUserId: string;
  t: ReturnType<typeof useTranslation>["t"];
}

export const PrimaryCTA: React.FC<PrimaryCTAProps> = ({ targetUserId, t }) => {
  const router = useRouter();
  const { user } = useUserStore();
  const { openModal } = useModal();

  const handleConversar = () => {
    // Se não estiver logado, abrir modal de login
    if (!user?.id) {
      openModal("auth-gate");
      return;
    }

    // Se for o próprio perfil, não mostrar botão ou redirecionar
    if (user.id === targetUserId) {
      return;
    }

    // TODO: Implementar lógica para criar/abrir chat
    // Por enquanto, redirecionar para aplicações (onde o chat existe)
    // Ou criar uma rota de chat direto
    router.push(`/applications?target=${targetUserId}` as any);
  };

  return (
    <View className="px-4 pt-3">
      <Button
        label={t("user.profile.actions.chat", "Conversar")}
        icon="message-outline"
        variant="primary"
        size="large"
        onPress={handleConversar}
        block
      />
    </View>
  );
};
