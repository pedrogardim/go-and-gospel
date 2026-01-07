import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";

import { Icon, Text } from "@/components";

interface ImpactStat {
  label: string;
  value: string | number;
  icon?: string;
}

interface ImpactStatsProps {
  stats: ImpactStat[];
  t: ReturnType<typeof useTranslation>["t"];
}

export const ImpactStats: React.FC<ImpactStatsProps> = ({ stats, t }) => {
  if (!stats || stats.length === 0) return null;

  return (
    <View className="bg-white mb-2">
      <View className="px-4 pt-4 pb-3">
        <Text className="font-bold text-lg">
          {t("user.profile.impact", "Impacto")}
        </Text>
      </View>
      <View className="flex-row flex-wrap px-4 pb-4">
        {stats.map((stat, index) => (
          <View
            key={index}
            className="flex-1 min-w-[33%] items-center mb-3 px-2"
          >
            {stat.icon && (
              <Icon
                name={stat.icon as any}
                className="text-primary mb-2"
                size={24}
              />
            )}
            <Text className="text-2xl font-bold text-primary mb-1">
              {stat.value}
            </Text>
            <Text className="text-xs text-neutral-500 text-center" numberOfLines={2}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

