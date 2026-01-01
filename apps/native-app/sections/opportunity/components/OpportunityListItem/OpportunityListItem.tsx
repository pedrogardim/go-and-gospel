import React, { useEffect, useMemo } from "react";
import dayjs from "dayjs";
import { ScrollView, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { capitalize } from "lodash";
import clsx from "clsx";
import colors from "tailwindcss/colors";

import { Icon, Text, Image, TagCloud, MaterialIconType } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { useTranslation } from "react-i18next";
import { getLocation } from "@/maps/utils/location";
import { haversineDistance } from "@/maps/utils/distance";
import { useUserStore } from "@/user/store/useUserStore";

export interface OpportunityListItemProps {
  opportunity: Opportunity;
  index: number;
  style?: object;
  className?: string;
}

const OpportunityListItem: React.FC<OpportunityListItemProps> = ({ opportunity, style, index }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useUserStore();
  const { skills } = useVolunteerSkills();

  const [distance, setDistance] = React.useState<number | null>(null);

  const onCardPress = () => {
    router.push(`/opportunity/${opportunity.id}`);
  };

  const getOpportunityDistance = async () => {
    const userLocation = await getLocation();
    if (!userLocation || !opportunity.lat || !opportunity.long) return;
    const distance = haversineDistance(
      userLocation?.latitude,
      userLocation?.longitude,
      opportunity.lat,
      opportunity.long
    );
    setDistance(Math.floor(distance));
  };

  const statusIcon = useMemo((): MaterialIconType | false => {
    if (!opportunity.approved) return "clock-outline";
    if (!opportunity.active) return "eye-off";
    return false;
  }, [opportunity]);

  useEffect(() => {
    getOpportunityDistance();
  }, []);

  if (!opportunity.id) return null;

  const { title, requirements, duration, images, profiles_organizations, approved } = opportunity;

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onCardPress} style={style}>
      <View
        className={clsx(
          "bg-white p-3 w-full border-b border-neutral-300",
          index === 0 && "border-t",
          !opportunity.active && "opacity-60"
        )}
      >
        <View className="flex-row justify-between w-full gap-x-3">
          <View className="max-h-full aspect-square rounded-2xl overflow-hidden self-center">
            <Image
              source={{ uri: images ? images[0] : profiles_organizations?.photo_url }}
              className="flex-1"
            />
          </View>
          <View className="flex-col flex-1 items-start justify-between">
            <Text className="text-lg font-bold" numberOfLines={1}>
              {title}
            </Text>
            <View className="flex w-full">
              <View className="flex flex-row items-center">
                <Image
                  source={{ uri: profiles_organizations?.photo_url }}
                  className="h-5 w-5 rounded-full mr-1"
                />
                <Text bold className="text-neutral-500 font-bold w-full" numberOfLines={1}>
                  {profiles_organizations?.org_name}
                </Text>
              </View>

              <View className="flex flex-row items-center space-x-1">
                {duration && (
                  <>
                    <Icon name="clock" className="text-neutral-500 text-base mr-1" />
                    <Text className="text-md text-neutral-500 font-bold">
                      {capitalize(dayjs.duration(duration, "days").humanize())}
                    </Text>
                  </>
                )}
                <Icon name="map-marker" className="text-neutral-500 text-base" />
                <Text className="text-md text-neutral-500 font-bold">
                  {t("maps.distance", { distance })}
                </Text>
              </View>
            </View>
            <ScrollView className="h-5 mt-1" showsVerticalScrollIndicator={false}>
              <TagCloud
                compact
                allSelected
                options={requirements
                  .map((reqId) => {
                    const skill = skills.find((s) => s.id === reqId);
                    return skill
                      ? {
                          label: skill.skill_name,
                          value: reqId.toString(),
                          color: skill.color as keyof typeof colors,
                          icon: skill.icon,
                        }
                      : null;
                  })
                  .filter((item): item is NonNullable<typeof item> => item !== null)}
              />
            </ScrollView>
            {!!statusIcon && user.id === opportunity.org_user_id && (
              <Icon
                name={statusIcon as MaterialIconType}
                className="absolute right-0 top-1/2 -mt-4 text-2xl text-neutral-400"
              />
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};
export default OpportunityListItem;
