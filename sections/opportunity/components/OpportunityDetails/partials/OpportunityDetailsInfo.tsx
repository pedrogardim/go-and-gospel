import { View } from "react-native";
import { capitalize } from "lodash";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

import { Icon, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { MaterialIconType } from "@/components/ui/foundation/Icon/Icon";

interface OpportunityDetailsInfoProps {
  opportunity: Opportunity;
}

export const OpportunityDetailsInfo = ({ opportunity }: OpportunityDetailsInfoProps) => {
  const { t } = useTranslation();

  const { duration, location_address, contact_name, contact_email, contact_phone } = opportunity;

  const details: { icon: MaterialIconType; label: string; value: string }[] = [];

  // Duration (only if present)
  if (duration) {
    details.push({
      icon: "clock-time-eight-outline",
      label: t("opportunity.details.labels.duration"),
      value: capitalize(dayjs.duration(duration as number, "days").humanize()),
    });
  }

  // Full Address with Map Link
  if (location_address) {
    details.push({
      icon: "map-marker",
      label: t("opportunity.details.labels.fullAddress"),
      value: location_address,
    });
  }

  // Only show section if there are details or contact info
  const hasContent = details.length > 0 || contact_name || contact_email || contact_phone;

  if (!hasContent) {
    return null;
  }

  return (
    <View className="mt-6 mb-4">
      {/* Section Header with Divider */}
      <Text className="text-xl font-semibold text-neutral-900 mb-2">
        {t("opportunity.details.sections.details")}
      </Text>
      <View className="h-px bg-neutral-200 mb-4" />

      {/* Details Items */}
      {details.length > 0 && (
        <View className="gap-y-3 mb-4">
          {details.map((item, index) => (
            <View key={index} className="bg-neutral-50 rounded-lg p-3">
              <View className="flex-row items-start">
                <Icon name={item.icon} className="text-neutral-500 mr-3 mt-0.5 text-2xl" />
                <View className="flex-1">
                  <Text className="text-sm font-medium text-neutral-600 mb-1">{item.label}</Text>
                  <Text className="text-base font-normal text-neutral-900">{item.value}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Contact Information */}
      {(contact_name || contact_email || contact_phone) && (
        <View className="bg-blue-50 rounded-lg p-4">
          <Text className="text-base font-semibold mb-3 text-blue-900">
            {t("opportunity.details.sections.contact")}
          </Text>
          {contact_name && (
            <View className="flex-row items-center mb-2">
              <Icon name="account" className="text-lg text-blue-600 mr-2" />
              <Text className="text-sm text-neutral-800">{contact_name}</Text>
            </View>
          )}
          {contact_phone && (
            <View className="flex-row items-center mb-2">
              <Icon name="phone" className="text-lg text-blue-600 mr-2" />
              <Text className="text-sm text-neutral-800">{contact_phone}</Text>
            </View>
          )}
          {contact_email && (
            <View className="flex-row items-center">
              <Icon name="email" className="text-lg text-blue-600 mr-2" />
              <Text className="text-sm text-neutral-800">{contact_email}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};
