import { View } from "react-native";
import { useTranslation } from "react-i18next";
import colors from "tailwindcss/colors";

import { Container, Icon, Tag, TagCloud, Text, UserPhoto } from "@/components";
import { ProfileOptions } from "@/user/components/ProfileOptions";
import { getPublicProfileOptions } from "@/user/domain/profileOptions";
import { useUserProfile } from "@/user/application/useUserProfile";
import { useLocalSearchParams } from "expo-router";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { ministryTypes } from "@/user/domain/MinistryType";

export default function Profile() {
  const { t } = useTranslation();
  const id = useLocalSearchParams().id as string;
  const user = useUserProfile(id);
  const { skills } = useVolunteerSkills();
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
        options={interests
          ?.map((skillId) => {
            const skill = skills.find((s) => s.id === skillId);
            return skill
              ? {
                  label: skill.skill_name,
                  value: skillId.toString(),
                  color: skill.color as keyof typeof colors,
                  icon: skill.icon,
                }
              : null;
          })
          .filter((item): item is NonNullable<typeof item> => item !== null)}
        className="mt-4"
      />
      <ProfileOptions options={getPublicProfileOptions(user)} className="mt-4" />
    </Container>
  );
}
