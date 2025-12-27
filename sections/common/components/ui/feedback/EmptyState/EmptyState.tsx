import React from "react";
import { View, TouchableOpacity, ViewProps } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";
import { useRouter, Href } from "expo-router";
import { useModal } from "@/auth/context/ModalContext";
import { Button } from "../../actions/Button";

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
  | "feedbackGiven";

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
    applications: "clipboard-list-outline",
    feedbackReceived: "message-text-outline",
    feedbackGiven: "message-reply-text-outline",
  };

  // Determine if this is a "home" type or "noResults" type
  const isHomeType = ["visitor", "volunteer", "organization"].includes(type);
  const isApplications = type === "applications";

  const getTarget = () => {
    if (onAction) return { action: onAction };
    
    if (!isApplications) return { link: emptyStateLinks[type] };

    if (variant === "organization") return { link: "/opportunity/creation" as Href };
    if (variant === "volunteer") return { link: "/explore" as Href };
    if (variant === "visitor") return { action: () => openModal("auth") };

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

  // Use the home-style layout for home types, simpler layout for noResults types
  if (isHomeType) {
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
  }

  // NoResults-style layout (simpler, no large icon)
  return (
    <View className="px-2" {...props}>
      <View className="px-4 py-10">
        <Text className="text-neutral-800 text-xl font-bold mt-2 text-center">
          {title}
        </Text>
        <Text className="text-neutral-500 font-bold mt-2 text-center">
          {subtitle}
        </Text>
        {(link || action) && (
          <View className="px-4 mt-8">
            <Button
              label={actionText}
              block={false}
              onPress={() => (action ? action() : router.push(link as Href))}
            />
          </View>
        )}
      </View>
    </View>
  );
};

export default EmptyState;
