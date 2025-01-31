import { TouchableOpacity, View } from "react-native";

import { IconButton, Text, UserPhoto } from "@/components";
import { useUserStore } from "@/user/store/useUserStore";
import { ListFeedbackModes, Feedback } from "@/feedback/domain/Feedback";
import { useFeedbackActions } from "@/feedback/application/useFeedbackActions";
import clsx from "clsx";

type FeedbackListProps = {
  feedback: Feedback;
  mode: ListFeedbackModes;
  index: number;
};

export const FeedbackItem = ({ feedback, mode, index }: FeedbackListProps) => {
  const { title, description, mission, user_id } = feedback;
  const { open: openActions } = useFeedbackActions(feedback.id);
  const { user } = useUserStore();

  const userData = mode === "received" ? feedback.user : feedback.target_user;

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={() => {}}>
      <View
        className={clsx(
          "bg-white p-3 px-5 w-full border-b border-neutral-300",
          index === 0 && "border-t"
        )}
      >
        <View className="flex w-full gap-y-1">
          <View className="flex-row flex-1">
            <View className="flex-1">
              <Text className="text-lg font-bold" numberOfLines={1}>
                {title}
              </Text>
              <View className="flex flex-row items-center">
                <UserPhoto source={{ uri: userData?.images[0] }} className="h-6 w-6 mr-2" />
                <Text bold className="text-neutral-600 font-bold flex-1" numberOfLines={1}>
                  {userData?.name}
                </Text>
              </View>
              <Text bold className="text-neutral-400 font-bold w-full mt-[2px]" numberOfLines={1}>
                {mission?.title}
              </Text>
            </View>
            {user_id === user.id && (
              <IconButton icon="dots-vertical" onPress={openActions} className="ml-1" />
            )}
          </View>
          <Text className="font-regular text-neutral-500" numberOfLines={3}>
            {description}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
