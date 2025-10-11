import React from "react";
import { View, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";

interface EmptyStateProps {
  type: "visitor" | "volunteer" | "organization";
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({ type, onAction }) => {
  const { t } = useTranslation();

  const config = {
    visitor: {
      icon: "hand-heart-outline" as const,
      title: t("home.empty.visitor.title", "Discover missionary opportunities"),
      subtitle: t("home.empty.visitor.subtitle", "Sign up to see opportunities near you"),
      actionText: t("home.empty.visitor.action", "Sign Up"),
    },
    volunteer: {
      icon: "magnify" as const,
      title: t("home.empty.volunteer.title", "No opportunities right now"),
      subtitle: t("home.empty.volunteer.subtitle", "Try adjusting your skills or location"),
      actionText: t("home.empty.volunteer.action", "Update Profile"),
    },
    organization: {
      icon: "bulletin-board" as const,
      title: t("home.empty.organization.title", "No active opportunities"),
      subtitle: t("home.empty.organization.subtitle", "Create your first opportunity"),
      actionText: t("home.empty.organization.action", "Create Opportunity"),
    },
  };

  const { icon, title, subtitle, actionText } = config[type];

  return (
    <View className="flex-1 items-center justify-center px-8 py-16">
      {/* Icon illustration */}
      <View className="items-center justify-center w-48 h-48 mb-6">
        <View className="absolute w-full h-full bg-neutral-100 rounded-full opacity-50" />
        <MaterialCommunityIcons name={icon} size={100} color="#6B7280" />
      </View>

      {/* Text */}
      <Text className="text-xl font-bold text-center text-neutral-800 mb-2">{title}</Text>
      <Text className="text-base text-center text-neutral-500 mb-6">{subtitle}</Text>

      {/* Action button */}
      {onAction && (
        <TouchableOpacity
          onPress={onAction}
          className="bg-secondary px-6 py-3 rounded-lg"
          accessibilityLabel={actionText}
          accessibilityRole="button"
        >
          <Text className="text-white font-semibold text-base">{actionText}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default EmptyState;
