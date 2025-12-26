import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";

import { Container, Text, IconButton } from "@/components";
import { UserPhoto } from "@/components/ui/structure/UserPhoto";
import { Chat } from "@/chat/components/Chat";
import { useUserStore } from "@/user/store/useUserStore";
import { Application, ApplicationStatus } from "@/application/domain/Application";
import { useManageApplication } from "@/application/application/useManageApplication";

export const ApplicationDetail = ({ application }: { application: Application }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();

  const { id, opportunity, profiles_volunteers, profiles_organizations, user_id, status } =
    application;

  const isVolunteer = user.id === user_id;
  const volunteerProfile = profiles_volunteers;
  const orgProfile = profiles_organizations || opportunity?.profiles_organizations;

  const data = {
    image: isVolunteer ? orgProfile?.photo_url : volunteerProfile?.photo_url,
    user: isVolunteer ? orgProfile?.org_name : volunteerProfile?.full_name,
    title: opportunity?.title,
  };

  const { onApplicationManage } = useManageApplication({
    applicationId: id,
    t,
    openAlert: async (message, text, onConfirm) => {
      // Simple confirm bridge for manage hook
      if (onConfirm) onConfirm();
    },
  });

  const canManage = !isVolunteer && status === ApplicationStatus.Pending;

  return (
    <Container className="p-0 flex-1" edges={["top", "bottom"]}>
      <View className="flex-row items-center p-4 border-b border-neutral-200 bg-white">
        <IconButton icon="chevron-left" onPress={router.back} size="medium" className="p-0 mr-2" />
        <UserPhoto
          source={{ uri: data.image }}
          className="h-10 w-10 mr-3"
          onPress={() => router.push(`/profile/${isVolunteer ? orgProfile?.user_id : user_id}`)}
        />
        <View className="flex-1">
          <Text className="font-bold text-base" numberOfLines={1}>
            {data.user}
          </Text>
          <Text className="text-neutral-400 text-xs font-bold" numberOfLines={1}>
            {data.title}
          </Text>
        </View>
        {canManage && (
          <View className="flex-row">
            <IconButton
              icon="close"
              className="text-red-400"
              onPress={onApplicationManage(ApplicationStatus.Denied)}
            />
            <IconButton
              icon="check"
              className="text-green-400 ml-2"
              onPress={onApplicationManage(ApplicationStatus.Approved)}
            />
          </View>
        )}
      </View>
      <View className="flex-1 bg-neutral-100">
        <Chat channelId={id} />
      </View>
    </Container>
  );
};
