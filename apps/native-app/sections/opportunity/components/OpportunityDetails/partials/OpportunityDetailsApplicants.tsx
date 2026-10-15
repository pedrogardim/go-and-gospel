import { View, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Text, UserPhoto, IconButton } from "@/components";
import { Application, ApplicationStatus } from "@/application/domain/Application";
import { useManageApplication } from "@/application/application/useManageApplication";

interface OpportunityDetailsApplicantsProps {
  applications: Application[];
  opportunityId: string;
}

export const OpportunityDetailsApplicants = ({
  applications,
  opportunityId,
}: OpportunityDetailsApplicantsProps) => {
  const { t } = useTranslation();
  const router = useRouter();

  if (applications.length === 0) {
    return (
      <View className="my-4 bg-neutral-50 rounded-lg p-6 items-center">
        <Text className="text-neutral-500 text-center">
          {t("opportunity.details.messages.noApplicants")}
        </Text>
      </View>
    );
  }

  // Show only recent applicants (max 5)
  const recentApplicants = applications.slice(0, 5);
  const hasMore = applications.length > 5;

  return (
    <View className="my-4">
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-xl font-bold">{t("opportunity.details.sections.applicants")}</Text>
        {hasMore && (
          <TouchableOpacity
            testID="opportunity-applicants-see-all"
            onPress={() => router.push(`/applications?opportunityId=${opportunityId}`)}
          >
            <Text className="text-blue-600 font-semibold">
              {t("opportunity.details.actions.seeAll")}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View className="bg-white rounded-lg border border-neutral-200">
        {recentApplicants.map((application, index) => (
          <ApplicantItem
            key={application.id}
            application={application}
            isLast={index === recentApplicants.length - 1}
          />
        ))}
      </View>
    </View>
  );
};

const ApplicantItem = ({ application, isLast }: { application: Application; isLast: boolean }) => {
  const { t } = useTranslation();
  const router = useRouter();

  const openAlert = async (
    message: string,
    text?: string,
    onConfirm?: () => void | Promise<void>
  ) => {
    Alert.alert(message, text, [
      { text: t("action.cancel"), style: "cancel" },
      { text: t("action.next"), onPress: onConfirm },
    ]);
  };

  const { onApplicationManage } = useManageApplication({
    applicationId: application.id,
    t,
    openAlert,
  });

  const isPending = application.status === ApplicationStatus.Pending;
  const isApproved = application.status === ApplicationStatus.Approved;

  return (
    <TouchableOpacity
      onPress={() => router.push(`/applications/${application.id}`)}
      className={`flex-row items-center p-3 ${!isLast ? "border-b border-neutral-100" : ""}`}
    >
      <UserPhoto
        source={{ uri: application.profiles_volunteers?.photo_url }}
        className="h-12 w-12 mr-3"
      />
      <View className="flex-1">
        <Text className="font-bold text-base">{application.profiles_volunteers?.full_name}</Text>
        <Text className="text-neutral-500 text-sm">
          {isApproved && t("opportunity.details.status.approved")}
          {isPending && t("opportunity.details.status.pending")}
        </Text>
      </View>

      {isPending && (
        <View className="flex-row">
          <IconButton
            icon="close"
            className="text-red-400"
            onPress={onApplicationManage(ApplicationStatus.Denied)}
          />
          <IconButton
            icon="check"
            className="text-green-400 ml-2"
            onPress={onApplicationManage(ApplicationStatus.Approved)}
          />
        </View>
      )}
    </TouchableOpacity>
  );
};
