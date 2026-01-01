import React from "react";
import { View } from "react-native";
import { Text } from "@/components";
import { useTranslation } from "react-i18next";

interface ProgressBarProps {
  current: number;
  total: number;
}

export const ProgressBar = React.memo<ProgressBarProps>(({ current, total }) => {
  const { t } = useTranslation();
  const percentage = Math.min((current / total) * 100, 100);
  const roundedPercentage = Math.round(percentage);

  return (
    <View className="mb-2">
      <View className="flex-row justify-between items-center mb-1">
        <Text className="text-sm text-neutral-600">
          {current}/{total} {t("home.card.filled", "filled")}
        </Text>
        <Text className="text-sm text-neutral-600">{roundedPercentage}%</Text>
      </View>
      <View className="h-2 bg-neutral-200 rounded-full overflow-hidden">
        <View className="h-full bg-secondary rounded-full" style={{ width: `${percentage}%` }} />
      </View>
    </View>
  );
});

ProgressBar.displayName = "ProgressBar";
