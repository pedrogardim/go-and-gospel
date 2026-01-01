import React from "react";
import { View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { HomeMetrics } from "../domain/HomeMetrics";
import { useTranslation } from "react-i18next";

interface MetricsGridProps {
  metrics: HomeMetrics;
  loading?: boolean;
}

interface MetricCardProps {
  icon: string;
  label: string;
  value: number | string;
  color: string;
  badge?: number;
  change?: number;
}

const MetricCard: React.FC<MetricCardProps> = ({ icon, label, value, color, badge, change }) => {
  return (
    <View
      className={`bg-white rounded-xl p-4 shadow-sm flex-1 ${color}`}
      style={{ minHeight: 100 }}
    >
      <View className="flex-row items-start justify-between mb-2">
        <MaterialCommunityIcons name={icon as any} size={24} color="#1E3A8A" />
        {badge !== undefined && badge > 0 && (
          <View className="bg-red-500 rounded-full px-2 py-0.5 min-w-[20px] items-center">
            <Text className="text-white text-xs font-bold">{badge}</Text>
          </View>
        )}
      </View>

      <Text className="text-2xl font-bold text-neutral-800 mb-1">{value}</Text>
      <Text className="text-sm text-neutral-600">{label}</Text>

      {change !== undefined && change !== 0 && (
        <View className="flex-row items-center mt-1">
          <MaterialCommunityIcons
            name={change > 0 ? "arrow-up" : "arrow-down"}
            size={14}
            color={change > 0 ? "#7ED321" : "#EF4444"}
          />
          <Text className={`text-xs ml-1 ${change > 0 ? "text-green-600" : "text-red-500"}`}>
            {Math.abs(change)}%
          </Text>
        </View>
      )}
    </View>
  );
};

const MetricsGrid: React.FC<MetricsGridProps> = ({ metrics, loading }) => {
  const { t } = useTranslation();

  if (loading) {
    return (
      <View className="px-5 py-4">
        <View className="flex-row gap-3 mb-3">
          <View className="flex-1 h-24 bg-neutral-200 rounded-xl" />
          <View className="flex-1 h-24 bg-neutral-200 rounded-xl" />
        </View>
        <View className="flex-row gap-3">
          <View className="flex-1 h-24 bg-neutral-200 rounded-xl" />
          <View className="flex-1 h-24 bg-neutral-200 rounded-xl" />
        </View>
      </View>
    );
  }

  return (
    <View className="px-5 py-4">
      <View className="flex-row gap-3 mb-3">
        <MetricCard
          icon="bulletin-board"
          label={t("home.metrics.activeOpportunities", "Active Opportunities")}
          value={metrics.activeOpportunities}
          color="border-l-4 border-secondary"
        />
        <MetricCard
          icon="account-multiple-check"
          label={t("home.metrics.pendingApplications", "Pending Applications")}
          value={metrics.pendingApplications}
          color="border-l-4 border-accent"
          badge={metrics.pendingApplications > 0 ? metrics.pendingApplications : undefined}
        />
      </View>

      <View className="flex-row gap-3">
        <MetricCard
          icon="account-group"
          label={t("home.metrics.volunteersToday", "Volunteers Today")}
          value={metrics.volunteersToday}
          color="border-l-4 border-primary"
        />
        <MetricCard
          icon="trophy"
          label={t("home.metrics.impactHoursMonth", "Impact Hours (Month)")}
          value={`${metrics.impactHoursMonth}h`}
          color="border-l-4 border-accent"
          change={metrics.impactChange}
        />
      </View>
    </View>
  );
};

export default MetricsGrid;
