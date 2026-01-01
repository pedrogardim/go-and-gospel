import React, { useState } from "react";
import { View, TouchableOpacity, Animated } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Text } from "@/components";
import { HomeMetrics } from "../domain/HomeMetrics";
import { useTranslation } from "react-i18next";

interface CompactMetricsHeaderProps {
  metrics: HomeMetrics;
  loading?: boolean;
}

const CompactMetricsHeader: React.FC<CompactMetricsHeaderProps> = ({ metrics, loading }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const animatedHeight = useState(new Animated.Value(0))[0];

  const toggleExpand = () => {
    const toValue = expanded ? 0 : 1;
    Animated.spring(animatedHeight, {
      toValue,
      useNativeDriver: false,
      tension: 50,
      friction: 7,
      overshootClamping: true, // Prevents bounce/overshoot that causes flicker
    }).start();
    setExpanded(!expanded);
  };

  if (loading) {
    return (
      <View className="bg-white border-b border-neutral-100 px-5 py-2">
        <View className="h-6 bg-neutral-200 rounded w-3/4" />
      </View>
    );
  }

  const expandedHeight = animatedHeight.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 205], // Height of expanded metrics
    extrapolate: "clamp", // Prevents values outside range that cause flicker
  });

  return (
    <View className="bg-white border-b border-neutral-100">
      {/* Compact Bar */}
      <TouchableOpacity
        onPress={toggleExpand}
        className="px-5 py-2 flex-row items-center justify-between"
        activeOpacity={0.7}
      >
        <View className="flex-row items-center gap-4 flex-1">
          {/* Primary Metric - Active Opportunities */}
          <View className="flex-row items-center gap-1.5">
            <MaterialCommunityIcons name="bulletin-board" size={20} color="#0EA5E9" />
            <Text className="text-primary font-bold text-lg">{metrics.activeOpportunities}</Text>
            <Text className="text-neutral-600">{t("home.metrics.compact.active")}</Text>
          </View>

          {/* Secondary Metric - Pending Applications with Badge */}
          {metrics.pendingApplications > 0 && (
            <View className="flex-row items-center gap-1.5 px-2 py-1 bg-amber-50 rounded-full">
              <MaterialCommunityIcons name="account-clock" size={24} color="#F59E0B" />
              <Text className="text-amber-600 font-semibold">
                {metrics.pendingApplications} {t("home.metrics.compact.pending")}
              </Text>
            </View>
          )}
        </View>

        {/* Expand/Collapse Icon */}
        <MaterialCommunityIcons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color="#6B7280"
        />
      </TouchableOpacity>

      {/* Expanded Metrics */}
      <Animated.View
        style={{ height: expandedHeight, overflow: "hidden" }}
        className="border-t border-neutral-100"
      >
        <View className="px-5 py-4">
          {/* Grid 2x2 */}
          <View className="flex-row gap-3 mb-3">
            {/* Active Opportunities */}
            <View className="flex-1 bg-blue-50 rounded-lg p-3 border-l-4 border-secondary">
              <View className="flex-row items-center mb-1">
                <MaterialCommunityIcons name="bulletin-board" size={20} color="#0EA5E9" />
              </View>
              <Text className="text-xl font-bold text-neutral-800 mb-0.5">
                {metrics.activeOpportunities}
              </Text>
              <Text className="text-xs text-neutral-600">
                {t("home.metrics.activeOpportunities", "Active Opportunities")}
              </Text>
            </View>

            {/* Pending Applications */}
            <View className="flex-1 bg-amber-50 rounded-lg p-3 border-l-4 border-accent relative">
              <View className="flex-row items-center mb-1">
                <MaterialCommunityIcons name="account-multiple-check" size={20} color="#F59E0B" />
                {metrics.pendingApplications > 0 && (
                  <View className="absolute top-1 right-1 bg-red-500 rounded-full px-1.5 py-0.5 min-w-[18px] items-center">
                    <Text className="text-white text-[10px] font-bold">
                      {metrics.pendingApplications > 9 ? "9+" : metrics.pendingApplications}
                    </Text>
                  </View>
                )}
              </View>
              <Text className="text-xl font-bold text-neutral-800 mb-0.5">
                {metrics.pendingApplications}
              </Text>
              <Text className="text-xs text-neutral-600">
                {t("home.metrics.pendingApplications", "Pending Applications")}
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3">
            {/* Volunteers Today */}
            <View className="flex-1 bg-indigo-50 rounded-lg p-3 border-l-4 border-primary">
              <View className="flex-row items-center mb-1">
                <MaterialCommunityIcons name="account-group" size={20} color="#1E3A8A" />
              </View>
              <Text className="text-xl font-bold text-neutral-800 mb-0.5">
                {metrics.volunteersToday}
              </Text>
              <Text className="text-xs text-neutral-600">
                {t("home.metrics.volunteersToday", "Volunteers Today")}
              </Text>
            </View>

            {/* Impact Hours */}
            <View className="flex-1 bg-amber-50 rounded-lg p-3 border-l-4 border-accent">
              <View className="flex-row items-center mb-1">
                <MaterialCommunityIcons name="trophy" size={20} color="#F59E0B" />
              </View>
              <Text className="text-xl font-bold text-neutral-800 mb-0.5">
                {metrics.impactHoursMonth}h
              </Text>
              <Text className="text-xs text-neutral-600">
                {t("home.metrics.impactHoursMonth", "Impact Hours (Month)")}
              </Text>
              {metrics.impactChange !== undefined && metrics.impactChange !== 0 && (
                <View className="flex-row items-center mt-0.5">
                  <MaterialCommunityIcons
                    name={metrics.impactChange > 0 ? "arrow-up" : "arrow-down"}
                    size={12}
                    color={metrics.impactChange > 0 ? "#7ED321" : "#EF4444"}
                  />
                  <Text
                    className={`text-[10px] ml-0.5 ${
                      metrics.impactChange > 0 ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {Math.abs(metrics.impactChange)}%
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </Animated.View>
    </View>
  );
};

export default CompactMetricsHeader;
