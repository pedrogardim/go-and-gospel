import React, { useEffect, useRef } from "react";
import { TouchableOpacity, View } from "react-native";
import { BottomSheetBackdrop, BottomSheetModal } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, useSegments } from "expo-router";
import { Icon, Text } from "@/components";
import { useUserStore } from "@/user/store/useUserStore";
import { useUserVariant } from "@/user/application/useUserVariant";
import { openWhatsAppSupport } from "@/common/utils/support";

type HelpModalProps = {
  open: boolean;
  setOpen: () => void;
  onClose: () => void;
};

export const HelpModal = ({ open, onClose }: HelpModalProps) => {
  const { bottom } = useSafeAreaInsets();
  const ref = useRef<BottomSheetModal>(null);
  const { user } = useUserStore();
  const variant = useUserVariant();
  const segments = useSegments();
  const router = useRouter();

  const isOrganization = variant === "organization";
  const role = isOrganization ? "organization" : "volunteer";

  const handleContactSupport = async () => {
    const currentScreen = segments.length > 0 ? segments.join("/") : "help";
    await openWhatsAppSupport({
      role,
      userId: user.id,
      screen: currentScreen,
    });
    onClose();
  };

  const handleViewOpportunities = () => {
    router.push("/(main)/");
    onClose();
  };

  const handleLoginProblems = () => {
    router.push("/onboarding/auth/login");
    onClose();
  };

  const handleCreateOpportunity = () => {
    router.push("/opportunity/creation");
    onClose();
  };

  const handleVerifyAccount = () => {
    router.push("/(main)/my-profile");
    onClose();
  };

  // Variación (A) Voluntário
  const volunteerContent = {
    title: "Ajuda",
    context: "Precisa de ajuda para encontrar oportunidades ou usar o app?",
    actions: [
      {
        label: "Ver oportunidades perto",
        icon: "map-marker" as const,
        onPress: handleViewOpportunities,
      },
      { label: "Problemas com login", icon: "lock" as const, onPress: handleLoginProblems },
      { label: "Falar com suporte", icon: "email" as const, onPress: handleContactSupport },
    ],
    guideLink: "Ver guia completo",
  };

  // Variación (B) Organização
  const organizationContent = {
    title: "Ajuda",
    context: "Precisa de ajuda para gerenciar missões ou usar o app?",
    actions: [
      {
        label: "Criar Oportunidade / Evento",
        icon: "plus-circle" as const,
        onPress: handleCreateOpportunity,
      },
      { label: "Verificar conta", icon: "check-decagram" as const, onPress: handleVerifyAccount },
      { label: "Falar com suporte", icon: "email" as const, onPress: handleContactSupport },
    ],
    guideLink: "Ver guia completo",
  };

  const content = isOrganization ? organizationContent : volunteerContent;

  useEffect(() => {
    open ? ref.current?.present() : ref.current?.dismiss();
  }, [open]);

  return (
    <BottomSheetModal
      ref={ref}
      name="help"
      backdropComponent={(props) => (
        <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} />
      )}
      animateOnMount
      enablePanDownToClose={!!user.id}
      enableDynamicSizing={false}
      snapPoints={["50%"]}
      onDismiss={onClose}
    >
      <View className="flex-1 px-6 pt-6" style={{ paddingBottom: bottom + 24 }}>
        <Text className="font-bold text-2xl mb-3">{content.title}</Text>
        <Text className="text-base text-neutral-600 mb-6">{content.context}</Text>

        <View className="gap-3 mb-6">
          {content.actions.map((action, index) => (
            <TouchableOpacity
              key={index}
              activeOpacity={0.7}
              onPress={action.onPress}
              className="flex-row items-center bg-neutral-50 border border-neutral-200 rounded-2xl p-4"
            >
              <Icon name={action.icon} className="text-primary text-xl mr-3" />
              <Text className="font-semibold text-base text-neutral-900 flex-1">
                {action.label}
              </Text>
              <Icon name="chevron-right" className="text-neutral-400 text-xl" />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity activeOpacity={0.7} onPress={() => {}} className="self-center">
          <Text className="text-sm text-primary underline">{content.guideLink}</Text>
        </TouchableOpacity>
      </View>
    </BottomSheetModal>
  );
};

export default HelpModal;
