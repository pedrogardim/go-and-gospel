import React from "react";
import { View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image, Text } from "@/components";

interface OrganizationHeaderProps {
  orgName: string;
  orgPhotoUrl?: string;
  isVerified?: boolean;
  showBadge?: boolean;
}

export const OrganizationHeader = React.memo<OrganizationHeaderProps>(
  ({ orgName, orgPhotoUrl, isVerified, showBadge = true }) => {
    if (!showBadge) {
      return (
        <View className="flex-row items-center mb-2">
          <View className="bg-secondary/20 px-2 py-1 rounded mr-2">
            <Text className="text-xs text-secondary font-semibold">Mission</Text>
          </View>
          <Text className="text-sm text-neutral-600 flex-1" numberOfLines={1}>
            {orgName}
          </Text>
        </View>
      );
    }

    return (
      <View className="flex-row items-center mb-2">
        {orgPhotoUrl && (
          <Image source={{ uri: orgPhotoUrl }} className="h-5 w-5 rounded-full mr-2" />
        )}
        <Text className="text-sm text-neutral-700 font-semibold flex-1" numberOfLines={1}>
          {orgName}
        </Text>
        {isVerified && <MaterialCommunityIcons name="check-decagram" size={14} color="#F59E0B" />}
      </View>
    );
  }
);

OrganizationHeader.displayName = "OrganizationHeader";
