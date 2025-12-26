import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";

import { Container, IconButton, Text, ButtonBar } from "@/components";
import { useListOpportunities } from "@/opportunity/application/useListOpportunities";
import { opportunityListTypes } from "@/opportunity/domain/OpportunityListType";
import HomeHeader from "@/home/components/HomeHeader";
import { useUserStore } from "@/user/store/useUserStore";
import { UserType } from "@/user/domain/User";

import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Opportunities() {
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const router = useRouter();
  const {
    query: { data: opportunities, isFetching, refetch },
    setMode,
    mode,
  } = useListOpportunities();
  const { user } = useUserStore();

  const variant: "visitor" | "volunteer" | "organization" = !user?.id
    ? "visitor"
    : user.user_type === UserType.Organization
    ? "organization"
    : "volunteer";

  const listTypesIcons = {
    myOpportunities: "account",
    applied: "handshake",
  } as const;

  return (
    <View className="flex-1">
      <View className="bg-white" style={{ paddingTop: top }}>
        <HomeHeader
          variant={variant}
          userName={user?.email?.split("@")[0]}
          notificationCount={0}
          title={t("screen.opportunities")}
        />
      </View>
      <Container className="p-0" edges={[]}>
        <ButtonBar
        className="p-4 pt-2"
        options={opportunityListTypes.map((type) => ({
            label: t(`opportunity.list.types.${type}`),
            value: type,
            icon: listTypesIcons[type],
        }))}
        selected={mode}
        onPress={setMode}
        />
        <Text className="p-4">
        Lista de oportunidades - Componente OpportunityList pendiente de migrar
        </Text>
        {mode === "myOpportunities" && (
        <IconButton
            className="absolute bottom-4 right-4"
            variant="primary"
            size="medium"
            icon="plus"
            onPress={() => router.push("/opportunity/creation")}
        />
        )}
      </Container>
    </View>
  );
}


