import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";
import { useCallback, useMemo } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import HomeHeader from "@/home/components/HomeHeader";
import { useUserStore } from "@/user/store/useUserStore";
import { useUserVariant } from "@/user/application/useUserVariant";
import { useModal } from "@/auth/context/modalContext";
import { useListApplications } from "@/application/application/useListApplications";
import { ApplicationListItem } from "@/application/components/ApplicationListItem";
import { Application, ApplicationStatus } from "@/application/domain/Application";
import { List } from "@/common/components";

type PipelineStage = "novos" | "conversando" | "aprovados" | "concluidos";

interface PipelineGroup {
  stage: PipelineStage;
  label: string;
  applications: Application[];
}

export default function Candidates() {
  const { top } = useSafeAreaInsets();
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const variant = useUserVariant();
  const { openModal } = useModal();
  const { data: applications, isFetching, refetch } = useListApplications();

  useFocusEffect(
    useCallback(() => {
      if (variant === "visitor") {
        openModal("auth-gate");
        router.replace("/(main)");
      }
    }, [variant, openModal, router])
  );

  if (variant === "visitor") {
    return null;
  }

  // Group applications by pipeline stage
  const pipelineGroups = useMemo((): PipelineGroup[] => {
    const apps = applications || [];
    
    // Filter to only show applications for opportunities owned by this organization
    // Applications where the opportunity's org_user_id matches current user
    const orgApplications = apps.filter((app) => {
      // If the application has an opportunity with org_user_id, check if it matches
      // For now, we'll show all applications where the user is not the applicant
      // (meaning they're the organization receiving the application)
      return app.user_id !== user?.id;
    });

    // Group by status and message presence
    const novos: Application[] = [];
    const conversando: Application[] = [];
    const aprovados: Application[] = [];
    const concluidos: Application[] = [];

    orgApplications.forEach((app) => {
      const hasMessages = app.messages && app.messages.length > 0;

      if (app.status === ApplicationStatus.Approved) {
        // Approved applications could be "aprovados" or "concluidos"
        // For now, we'll treat all approved as "aprovados"
        // "concluidos" would need additional logic (e.g., opportunity completed)
        aprovados.push(app);
      } else if (app.status === ApplicationStatus.Pending) {
        if (hasMessages) {
          conversando.push(app);
        } else {
          novos.push(app);
        }
      }
      // Denied applications are filtered out
    });

    return [
      {
        stage: "novos",
        label: t("candidates.pipeline.novos", "Novos"),
        applications: novos,
      },
      {
        stage: "conversando",
        label: t("candidates.pipeline.conversando", "Conversando"),
        applications: conversando,
      },
      {
        stage: "aprovados",
        label: t("candidates.pipeline.aprovados", "Aprovados"),
        applications: aprovados,
      },
      {
        stage: "concluidos",
        label: t("candidates.pipeline.concluidos", "Concluídos"),
        applications: concluidos,
      },
    ];
  }, [applications, user?.id, t]);

  return (
    <View className="flex-1 bg-neutral-200">
      {/* Brand Header */}
      <View className="bg-white" style={{ paddingTop: top }}>
        <HomeHeader
          userName={user?.email?.split("@")[0]}
          notificationCount={0}
          title={t("screen.candidates")}
        />
      </View>

      {/* Pipeline View */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 8, paddingVertical: 16 }}
      >
        {pipelineGroups.map((group) => (
          <View
            key={group.stage}
            className="bg-white rounded-lg mr-3"
            style={{ width: 320, minHeight: 400 }}
          >
            {/* Stage Header */}
            <View className="px-4 py-3 border-b border-neutral-100">
              <Text className="text-lg font-bold text-neutral-900">
                {group.label}
              </Text>
              <Text className="text-sm text-neutral-500 mt-1">
                {group.applications.length}{" "}
                {group.applications.length === 1
                  ? t("candidates.candidate", "candidato")
                  : t("candidates.candidates", "candidatos")}
              </Text>
            </View>

            {/* Applications List */}
            <ScrollView
              className="flex-1"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ padding: 8 }}
            >
              {group.applications.length === 0 ? (
                <View className="flex-1 items-center justify-center py-8">
                  <Text className="text-neutral-400 text-center">
                    {t("candidates.empty", "Nenhum candidato nesta etapa")}
                  </Text>
                </View>
              ) : (
                group.applications.map((app, index) => (
                  <View key={app.id} className="mb-2">
                    <ApplicationListItem application={app} index={index} />
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

