import React from "react";
import { View, TouchableOpacity, ViewProps } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "../../foundation/Text";
import { useTranslation } from "react-i18next";
import { useRouter, Href } from "expo-router";
import { useModal } from "@/auth/context/modalContext";

export type EmptyStateType =
    | "visitor"
    | "volunteer"
    | "organization"
    // NoResults types
    | "missions"
    | "myMissions"
    | "favorites"
    | "involved"
    | "connections"
    | "opportunities"
    | "myOpportunities"
    | "applied"
    | "applications"
    | "feedbackReceived"
    | "feedbackGiven"
    | "notifications"
    | "ministries";

type EmptyStateProps = ViewProps & {
  type: EmptyStateType;
  variant?: "visitor" | "volunteer" | "organization";
  onAction?: () => void;
};

const emptyStateLinks: Partial<Record<EmptyStateType, Href>> = {
  myMissions: "/mission/creation" as Href,
  myOpportunities: "/opportunity/creation" as Href,
};

const EmptyState: React.FC<EmptyStateProps> = ({ type, variant, onAction, ...props }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { openModal } = useModal();

  // Icon mapping for different types
  const iconMap: Record<EmptyStateType, keyof typeof MaterialCommunityIcons.glyphMap> = {
    visitor: "hand-heart-outline",
    volunteer: "magnify",
    organization: "bulletin-board",
    missions: "earth",
    myMissions: "earth",
    favorites: "heart-outline",
    involved: "account-group",
    connections: "account-multiple",
    opportunities: "hand-heart-outline",
    myOpportunities: "hand-heart-outline",
    applied: "check-circle-outline",
    applications: "message-outline",
    feedbackReceived: "message-text-outline",
    feedbackGiven: "message-reply-text-outline",
    notifications: "bell-outline",
    ministries: "office-building-outline",
  };

  const isApplications = type === "applications";

  const getTarget = () => {
    if (onAction) return { action: onAction };

    if (!isApplications) return { link: emptyStateLinks[type] };

    if (variant === "organization") return { link: "/opportunity/creation" as Href };
    if (variant === "volunteer") return { link: "/opportunities" as Href };
    if (variant === "visitor") return { action: () => openModal("auth-gate") };

    return {};
  };

  const { link, action } = getTarget();

  // Get translation keys - all under noResults namespace
  const getTitleKey = () => `noResults.${type}.title`;

  const getSubtitleKey = () => {
    if (isApplications && variant) return `noResults.${type}.${variant}.text`;
    return `noResults.${type}.text`;
  };

  const getActionTextKey = () => {
    if (isApplications && variant) return `noResults.${type}.${variant}.button`;
    return `noResults.${type}.button`;
  };

  const icon = iconMap[type] || "alert-circle-outline";
  const title = t(getTitleKey());
  const subtitle = t(getSubtitleKey());
  const actionText = t(getActionTextKey());

  // Use home-style layout for all types
  return (
    <View className="flex-1 items-center justify-center px-8 py-16" {...props}>
      {/* Icon illustration */}
      <View className="items-center justify-center w-48 h-48 mb-6">
        <View className="absolute w-full h-full bg-neutral-100 rounded-full opacity-50" />
        <MaterialCommunityIcons name={icon} size={100} color="#6B7280" />
      </View>

      {/* Text */}
      <Text className="text-xl font-bold text-center text-neutral-800 mb-2">{title}</Text>
      <Text className="text-base text-center text-neutral-500 mb-6">{subtitle}</Text>

      {/* Action button */}
      {(action || link) && (
        <TouchableOpacity
          onPress={() => (action ? action() : router.push(link as Href))}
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
