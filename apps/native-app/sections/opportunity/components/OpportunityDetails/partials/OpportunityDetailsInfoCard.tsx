import { View } from "react-native";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

import { Icon, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { MaterialIconType } from "@/components/ui/foundation/Icon/Icon";

interface OpportunityDetailsInfoCardProps {
  opportunity: Opportunity;
}

interface InfoCardItemProps {
  icon: MaterialIconType;
  label: string;
  value: string;
  valueColor?: string;
  subtext?: string;
}

const InfoCardItem = ({ icon, label, value, valueColor, subtext }: InfoCardItemProps) => (
  <View
    className="flex-1 bg-neutral-50 border border-neutral-200 rounded-lg p-2"
    style={{ minWidth: "48%" }}
  >
    <Icon name={icon} className="text-neutral-500 text-xl mb-1" />
    <Text className="text-xs font-medium text-neutral-600 uppercase mb-1">{label}</Text>
    <Text
      className={`text-base font-semibold ${valueColor || "text-neutral-900"}`}
      numberOfLines={2}
    >
      {value}
    </Text>
    {subtext && <Text className="text-xs text-neutral-500 mt-1">{subtext}</Text>}
  </View>
);

export const OpportunityDetailsInfoCard = ({ opportunity }: OpportunityDetailsInfoCardProps) => {
  const { t } = useTranslation();
  const { start_date, end_date, period, location_address, vacancies, distance } = opportunity;

  // Date display with special "Hoje" handling and event ranges
  const getDateDisplay = () => {
    if (!start_date) return { value: t("opportunity.details.noDate"), color: undefined };

    const oppDate = dayjs(start_date as Date);
    const oppEndDate = end_date ? dayjs(end_date) : null;
    const isToday = oppDate.isSame(dayjs(), "day");

    if (oppEndDate && !oppDate.isSame(oppEndDate, "day")) {
      return {
        value: `${oppDate.format("DD/MM/YYYY")} – ${oppEndDate.format("DD/MM/YYYY")}`,
        color: undefined,
      };
    }

    if (isToday) {
      return { value: t("opportunity.details.today"), color: "text-orange-500" };
    }

    return { value: oppDate.format("DD/MM/YYYY"), color: undefined };
  };

  // Time display
  const getTimeDisplay = () => {
    if (!period) return t("opportunity.details.flexible");
    return t(`opportunity.details.period.${period}`);
  };

  // Location display with distance
  const getLocationDisplay = () => {
    if (!location_address) return { value: t("opportunity.details.remote"), subtext: undefined };

    // Extract city/state from full address
    const parts = location_address.split(",");
    const cityState = parts.length > 1 ? parts[0].trim() : location_address;

    // Add distance if available
    const subtext =
      distance !== undefined && distance !== null
        ? `${distance} km ${t("opportunity.details.fromYou")}`
        : undefined;

    return { value: cityState, subtext };
  };

  // Vacancies display - simplified calculation
  const getVacanciesDisplay = () => {
    // If no vacancies data, return null to hide the card
    if (vacancies === undefined || vacancies === null) {
      return null;
    }
    
    // Show available slots
    return {
      value: `Vagas: ${vacancies}`,
      color: vacancies === 0 ? "text-red-500" : undefined,
    };
  };

  const dateInfo = getDateDisplay();
  const locationInfo = getLocationDisplay();
  const vacanciesInfo = getVacanciesDisplay();

  return (
    <View className="my-4">
      {/* 2x2 Grid with 12px gap */}
      <View className="flex-row mb-3" style={{ gap: 8 }}>
        <InfoCardItem
          icon="calendar"
          label={t("opportunity.details.labels.date")}
          value={dateInfo.value}
          valueColor={dateInfo.color}
        />
        <InfoCardItem
          icon="map-marker"
          label={t("opportunity.details.labels.location")}
          value={locationInfo.value}
          subtext={locationInfo.subtext}
        />
      </View>

      <View className="flex-row" style={{ gap: 8 }}>
        <InfoCardItem
          icon="clock-outline"
          label={t("opportunity.details.labels.time")}
          value={getTimeDisplay()}
        />
        {vacanciesInfo && (
          <InfoCardItem
            icon="account-multiple"
            label={t("opportunity.details.labels.spots")}
            value={vacanciesInfo.value}
            valueColor={vacanciesInfo.color}
          />
        )}
      </View>
    </View>
  );
};
