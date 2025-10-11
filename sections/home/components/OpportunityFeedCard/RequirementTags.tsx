import React from "react";
import { View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";

interface RequirementTagsProps {
  requirements: string[];
  matchScore?: number;
  maxDisplay?: number;
}

export const RequirementTags = React.memo<RequirementTagsProps>(
  ({ requirements, matchScore, maxDisplay = 3 }) => {
    if (!requirements || requirements.length === 0) {
      return null;
    }

    const hasMatch = matchScore !== undefined && matchScore > 0;

    return (
      <View className="flex-row flex-wrap gap-2 mb-3">
        {requirements.slice(0, maxDisplay).map((req, idx) => (
          <View key={idx} className="bg-secondary/10 px-2 py-1 rounded-full flex-row items-center">
            <Text className="text-xs text-secondary font-medium">{req}</Text>
            {hasMatch && (
              <MaterialCommunityIcons name="check" size={12} color="#0EA5E9" className="ml-1" />
            )}
          </View>
        ))}
      </View>
    );
  }
);

RequirementTags.displayName = "RequirementTags";
