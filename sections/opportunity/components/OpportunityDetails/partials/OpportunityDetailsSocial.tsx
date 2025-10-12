import { View } from "react-native";
import { useTranslation } from "react-i18next";

import { Text, UserPhoto } from "@/components";
import { Application, ApplicationStatus } from "@/application/domain/Application";

interface OpportunityDetailsSocialProps {
  applications: Application[];
}

export const OpportunityDetailsSocial = ({ applications }: OpportunityDetailsSocialProps) => {
  const { t } = useTranslation();

  // Filter approved volunteers
  const approvedVolunteers = applications.filter(
    (app) => app.status === ApplicationStatus.Approved
  );

  const count = approvedVolunteers.length;

  // Smart metrics display - same logic as org view
  const getSmartMessage = () => {
    if (count === 0) {
      return {
        text: t("opportunity.details.social.beFirst"),
        color: "text-yellow-700",
        bg: "bg-yellow-50",
        borderColor: "#F59E0B",
      };
    }
    if (count >= 1 && count <= 5) {
      return {
        text: t("opportunity.details.social.peopleInterested", { count }),
        color: "text-blue-700",
        bg: "bg-blue-50",
        borderColor: "#3B82F6",
      };
    }
    return {
      text: t("opportunity.details.social.manyVolunteers", { count }),
      color: "text-green-700",
      bg: "bg-green-50",
      borderColor: "#10B981",
    };
  };

  const message = getSmartMessage();

  return (
    <View className="my-4">
      <View
        className={`${message.bg} rounded-lg p-3`}
        style={{ borderLeftWidth: 4, borderLeftColor: message.borderColor }}
      >
        <Text className={`text-sm font-normal ${message.color}`}>{message.text}</Text>

        {/* Show volunteers photos only if there are approved volunteers */}
        {count > 0 && (
          <View className="flex-row flex-wrap mt-3">
            {approvedVolunteers.slice(0, 10).map((application) => (
              <View key={application.id} className="mr-2 mb-2">
                <UserPhoto
                  source={{ uri: application.profiles_volunteers?.photo_url }}
                  className="h-10 w-10"
                />
              </View>
            ))}
            {count > 10 && (
              <View className="h-10 w-10 rounded-full bg-neutral-300 items-center justify-center">
                <Text className="text-white font-bold text-xs">+{count - 10}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
};
