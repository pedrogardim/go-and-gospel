import { View } from "react-native";
import { useTranslation } from "react-i18next";

import { Container, Icon, Tag, TagCloud, Text, UserPhoto } from "@/components";
import { ProfileOptions } from "@/user/components/ProfileOptions";
import { getPublicProfileOptions } from "@/user/domain/profileOptions";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useLocalSearchParams } from "expo-router";
import { opportunityTypes } from "@/opportunity/domain/OpportunityType";
import { ministryTypes } from "@/user/domain/MinistryType";

export default function Profile() {
  const { t } = useTranslation();
  const id = useLocalSearchParams().id as string;
  const user = useUserProfile(id);
  const { name, is_verified, images, description, type, interests } = user;

  return (
    <Container showBack scroll>
      <UserPhoto source={{ uri: images[0] }} disabled className="w-1/2 mx-auto" />
      <View className="flex-row items-center mt-4 justify-center">
        <Text numberOfLines={2} className="font-bold text-3xl text-center" ellipsizeMode="middle">
          {name}
          {is_verified && (
            <>
              {" "}
              <Icon name="check-decagram" className="text-amber-400 ml-2" />
            </>
          )}
        </Text>
      </View>
      <Tag
        icon={ministryTypes[type].icon}
        color={ministryTypes[type].color}
        label={t(`ministry.types.${type}`)}
        className="mt-4 mx-auto"
      />
      <Text className="mt-4 px-2 text-center text-neutral-500">{description}</Text>
      <TagCloud
        compact
        allSelected
        options={interests?.map((category) => ({
          label: t(`opportunity.types.${category}`),
          value: category,
          color: opportunityTypes[category].color,
          icon: opportunityTypes[category].icon,
        }))}
        className="mt-4"
      />
      <ProfileOptions options={getPublicProfileOptions(user)} className="mt-4" />
    </Container>
  );
}
