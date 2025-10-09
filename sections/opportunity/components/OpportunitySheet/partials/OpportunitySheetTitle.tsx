import { TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useTranslation } from "react-i18next";

import { TagCloud, UserPhoto, Text } from "@/components";
import { Opportunity } from "@/opportunity/domain/Opportunity";
import { opportunityTypes } from "@/opportunity/domain/OpportunityType";

type OpportunitySheetTitleProps = {
  opportunity: Opportunity;
  position: number;
};

export const OpportunitySheetTitle = ({ opportunity, position }: OpportunitySheetTitleProps) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { title, requirements, profiles_organizations } = opportunity;

  return (
    <>
      <Text className="text-2xl font-bold mb-1" numberOfLines={1}>
        {title}
      </Text>
      <View className="flex-row items-center w-full mb-3 overflow-hidden">
        <TouchableOpacity
          onPress={() => router.push(`/profile/${profiles_organizations?.user_id}`)}
        >
          <View className="flex flex-row items-center w-full overflow-hidden ">
            <UserPhoto
              source={{ uri: profiles_organizations?.photo_url }}
              className="h-6 w-6 mr-2"
            />
            {position >= 2 && (
              <Animated.View entering={FadeIn} exiting={FadeOut}>
                <Text className="text-base text-neutral-500 font-bold" numberOfLines={1}>
                  {profiles_organizations?.org_name}
                </Text>
              </Animated.View>
            )}
          </View>
        </TouchableOpacity>
        {position < 2 && (
          <Animated.View entering={FadeIn} exiting={FadeOut}>
            <TagCloud
              className="max-h-5 overflow-hidden"
              allSelected
              compact
              options={requirements.map((requirement) => ({
                label: t(`opportunity.types.${requirement}`),
                value: requirement,
                color: opportunityTypes[requirement].color,
                icon: opportunityTypes[requirement].icon,
              }))}
            />
          </Animated.View>
        )}
      </View>
    </>
  );
};
