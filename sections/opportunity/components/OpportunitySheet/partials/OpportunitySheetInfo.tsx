import { View } from "react-native";
import { capitalize } from "lodash";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";

import { Icon, TagCloud, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { opportunityTypes } from "@/opportunity/domain/OpportunityType";
import { MaterialIconType } from "@/components/ui/foundation/Icon/Icon";

type OpportunitySheetInfoProps = {
  opportunity: Opportunity;
};

export const OpportunitySheetInfo = ({ opportunity }: OpportunitySheetInfoProps) => {
  const { t } = useTranslation();

  const { start_date, requirements, duration, distance, location_address } = opportunity;

  const info = [
    start_date && { icon: "calendar", text: dayjs(start_date as Date).format("DD/MM/YYYY") },
    duration && {
      icon: "clock-time-eight-outline",
      text: capitalize(dayjs.duration(duration as number, "days").humanize()),
    },
    { icon: "map-marker", text: location_address },
    { icon: "map-marker-distance", text: t("maps.distance", { distance }) },
  ].filter(Boolean) as { icon: MaterialIconType; text: string }[];

  return (
    <>
      <TagCloud
        className="w-full my-2"
        allSelected
        options={requirements.map((requirement) => ({
          label: t(`opportunity.types.${requirement}`),
          value: requirement,
          color: opportunityTypes[requirement].color,
          icon: opportunityTypes[requirement].icon,
        }))}
      />

      <View className="flex-row flex-wrap items-center gap-y-1">
        {info.map((item) => (
          <View key={item.icon} className="w-1/2 flex-row items-center px-1">
            <Icon name={item.icon} className="text-lg text-neutral-500 mr-1" />
            <Text className="flex-1 text-base font-semibold text-neutral-500" numberOfLines={1}>
              {item.text}
            </Text>
          </View>
        ))}
      </View>

      <Text className="text-base text-neutral-400 text-center my-4 w-full">
        {opportunity.description}
      </Text>
    </>
  );
};
