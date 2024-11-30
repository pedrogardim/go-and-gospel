import { Alert, TouchableOpacity, View } from "react-native";
import clsx from "clsx";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { UserPhoto } from "@/components/ui/structure/UserPhoto";
import { Icon, IconButton, Text } from "@/components";
import { useUserStore } from "@/user/store/useUserStore";
import { Connection, ConnectionStatus } from "@/connections/domain/Connection";
import { useManageSubmission } from "@/connections/application/useManageSubmission";
import { useConnectionActions } from "@/connections/application/useConnectionActions";

export const ConnectionListItem = ({
  connection,
  index,
}: {
  connection: Connection;
  index: number;
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const { user } = useUserStore();
  const { id, mission, user1, user2, user1_id, user2_id, status, messages } = connection;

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

  const { onSubmissionManage } = useManageSubmission({ connectionId: id, t, openAlert });
  const { open: openActions } = useConnectionActions(id);

  const data = {
    image: user.id === user1_id ? user2?.images[0] : user1?.images[0],
    user: user.id === user1_id ? user2?.name : user1?.name,
    title: mission?.title,
    lastMessage: messages && messages[0] && messages[0].text,
  };

  // User 1 is the connection creator, user 2 is the connection receiver
  const isPending = user.id === user1_id && status === ConnectionStatus.Pending;
  const canManage = user.id === user2_id && status === ConnectionStatus.Pending;
  const canRestore = user.id === user2_id && status === ConnectionStatus.Rejected;

  const onItemPress = () => {
    if (isPending) return Alert.alert(t("connections.submission.errors.notAccepted"));
    router.push(`/connections/${id}`);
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
          onPress={() => router.push(`/profile/${user.id === user1_id ? user2_id : user1_id}`)}
          className={clsx("h-12 w-12 mr-3", status === ConnectionStatus.Rejected && "opacity-50")}
        />
        <View className={clsx("flex-1", status === ConnectionStatus.Rejected && "opacity-50")}>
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
              onPress={onSubmissionManage(ConnectionStatus.Rejected)}
            />
            <IconButton
              icon="check"
              className="text-green-400 ml-2"
              onPress={onSubmissionManage(ConnectionStatus.Accepted)}
            />
          </>
        )}
        {canRestore && (
          <IconButton
            icon="undo"
            className="text-yellow-400 ml-auto"
            onPress={onSubmissionManage(ConnectionStatus.Pending)}
          />
        )}
        <IconButton icon="dots-vertical" onPress={openActions} className="ml-2" />
      </View>
    </TouchableOpacity>
  );
};
