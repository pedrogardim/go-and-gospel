import { Alert, TouchableOpacity, View } from "react-native";
import clsx from "clsx";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { UserPhoto } from "@/components/ui/structure/UserPhoto";
import { Icon, IconButton, Text } from "@/components";
import { useUserStore } from "@/user/store/useUserStore";
import { Application, ApplicationStatus } from "@/application/domain/Application";
import { useManageApplication } from "@/application/application/useManageApplication";
import { useApplicationActions } from "@/application/application/useApplicationActions";

export const ApplicationListItem = ({
  application,
  index,
}: {
  application: Application;
  index: number;
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useUserStore();
  const {
    id,
    opportunity,
    profiles_volunteers,
    profiles_organizations,
    user_id,
    status,
    messages,
  } = application;

  const openAlert = async (
    message: string,
    text?: string,
    onConfirm?: () => void | Promise<void>
  ) => {
    Alert.alert(message, text, [
      { text: t("action.cancel"), style: "cancel" },
      { text: t("action.next"), onPress: onConfirm },
    ]);
  };

  const { onApplicationManage } = useManageApplication({ applicationId: id, t, openAlert });
  const { open: openActions } = useApplicationActions(id);

  // Determine if current user is the volunteer or the organization
  const isVolunteer = user.id === user_id;
  const volunteerProfile = profiles_volunteers;
  const orgProfile = profiles_organizations || opportunity?.profiles_organizations;

  const data = {
    image: isVolunteer ? orgProfile?.photo_url : volunteerProfile?.photo_url,
    user: isVolunteer ? orgProfile?.org_name : volunteerProfile?.full_name,
    title: opportunity?.title,
    lastMessage: messages && messages[0] && messages[0].content,
  };

  // Only volunteers see pending status, organizations can manage
  const isPending = isVolunteer && status === ApplicationStatus.Pending;
  const canManage = !isVolunteer && status === ApplicationStatus.Pending;
  const canRestore = !isVolunteer && status === ApplicationStatus.Denied;

  const onItemPress = () => {
    if (isPending) return Alert.alert(t("applications.submission.errors.notAccepted"));
    router.push(`/applications/${id}`);
  };

  return (
    <TouchableOpacity onPress={onItemPress}>
      <View
        className={clsx(
          "py-3 px-4 flex-row items-center",
          "bg-white border-b border-neutral-300",
          index === 0 && "border-t"
        )}
      >
        <UserPhoto
          source={{ uri: data.image }}
          onPress={() => router.push(`/profile/${isVolunteer ? orgProfile?.user_id : user_id}`)}
          className={clsx("h-12 w-12 mr-3", status === ApplicationStatus.Denied && "opacity-50")}
        />
        <View className={clsx("flex-1", status === ApplicationStatus.Denied && "opacity-50")}>
          <Text className={"font-bold text-base"}>{data.user}</Text>
          <Text className="text-neutral-400 font-bold mb-[2px]">{data.title}</Text>
          <Text numberOfLines={1}>{data.lastMessage}</Text>
        </View>
        {isPending && <Icon name="clock-outline" className="ml-auto text-3xl text-neutral-400" />}
        {canManage && (
          <>
            <IconButton
              icon="close"
              className="text-red-400 ml-auto"
              onPress={onApplicationManage(ApplicationStatus.Denied)}
            />
            <IconButton
              icon="check"
              className="text-green-400 ml-2"
              onPress={onApplicationManage(ApplicationStatus.Approved)}
            />
          </>
        )}
        {canRestore && (
          <IconButton
            icon="undo"
            className="text-yellow-400 ml-auto"
            onPress={onApplicationManage(ApplicationStatus.Pending)}
          />
        )}
        <IconButton icon="dots-vertical" onPress={openActions} className="ml-2" />
      </View>
    </TouchableOpacity>
  );
};


