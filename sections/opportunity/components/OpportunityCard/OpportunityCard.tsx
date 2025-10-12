import React from "react";
import { TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { capitalize } from "lodash";
import dayjs from "dayjs";
import colors from "tailwindcss/colors";

import { Icon, Text, Image, TagCloud } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { useTranslation } from "react-i18next";

interface OpportunityCardProps {
  opportunity: Opportunity;
  className?: string;
}

const OpportunityCard: React.FC<OpportunityCardProps> = ({ opportunity, className }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { skills } = useVolunteerSkills();

  const handlePress = () => {
    router.push(`/opportunity/${opportunity.id}`);
  };

  const { title, requirements, duration, images, profiles_organizations, location_address } =
    opportunity;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      className={`bg-white rounded-2xl shadow-lg overflow-hidden mx-5 ${className}`}
    >
      <View className="relative">
        <Image
          source={{ uri: images?.[0] || profiles_organizations?.photo_url }}
          className="w-full h-40"
        />
        <View className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
          <Text className="text-white text-xl font-bold" numberOfLines={1}>
            {title}
          </Text>
        </View>
      </View>

      <View className="p-4">
        <View className="flex-row items-center mb-2">
          <Image
            source={{ uri: profiles_organizations?.photo_url }}
            className="h-6 w-6 rounded-full mr-2"
          />
          <Text className="text-neutral-600 font-semibold flex-1" numberOfLines={1}>
            {profiles_organizations?.org_name}
          </Text>
        </View>

        {duration && (
          <View className="flex-row items-center mb-2">
            <Icon name="clock" className="text-neutral-500 text-sm mr-2" />
            <Text className="text-neutral-500">
              {capitalize(dayjs.duration(duration, "days").humanize())}
            </Text>
          </View>
        )}

        {location_address && (
          <View className="flex-row items-center mb-3">
            <Icon name="map-marker" className="text-neutral-500 text-sm mr-2" />
            <Text className="text-neutral-500 flex-1" numberOfLines={1}>
              {location_address}
            </Text>
          </View>
        )}

        <TagCloud
          compact
          allSelected
          options={requirements
            .slice(0, 3)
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
      </View>
    </TouchableOpacity>
  );
};

export default OpportunityCard;
