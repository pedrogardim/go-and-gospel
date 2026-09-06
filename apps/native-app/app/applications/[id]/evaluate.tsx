import { useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Container, Text } from "@/components";
import { useApplicationDetails } from "@/application/application/useApplicationDetails";
import { ApplicationStatus } from "@/application/domain/Application";
import { ApplicationDetailSkeleton } from "@/application/components/ApplicationDetailSkeleton";
import { EvaluateForm } from "@/reviews/components/EvaluateForm";
import { useUserStore } from "@/user/store/useUserStore";

export default function EvaluateApplicationPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const { data: application, isLoading, error } = useApplicationDetails(id!);

  const isParticipant =
    !!application &&
    (user.id === application.user_id ||
      user.id === application.opportunity?.org_user_id ||
      user.id === application.opportunity?.profiles_organizations?.user_id);

  useEffect(() => {
    if (isLoading) return;
    if (!application || error || !isParticipant || application.status !== ApplicationStatus.Completed) {
      router.back();
    }
  }, [application, error, isLoading, isParticipant, router]);

  if (isLoading) {
    return <ApplicationDetailSkeleton />;
  }

  if (!application || error || !isParticipant || application.status !== ApplicationStatus.Completed) {
    return null;
  }

  return (
    <Container showBack scroll>
      <Text accessibilityRole="header" className="font-bold text-3xl mb-6">
        {t("applications.evaluate.title")}
      </Text>
      <EvaluateForm application={application} />
    </Container>
  );
}
