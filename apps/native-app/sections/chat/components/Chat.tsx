import { Bubble, GiftedChat, IMessage, Send, InputToolbar } from "react-native-gifted-chat";
import { useChatConnection } from "@/chat/application/useChatConnection";
import { useUserStore } from "@/user/store/useUserStore";
import { useMemo } from "react";
import { indigo, neutral } from "tailwindcss/colors";
import { View } from "react-native";

type ChatProps = {
  channelId: string | number;
};

export const Chat = ({ channelId }: ChatProps) => {
  const { messages, handleSend, isLoading } = useChatConnection(channelId);
  const { user } = useUserStore();

  const mappedMessages = useMemo(
    () =>
      messages?.map((msg) => ({
        _id: msg.id,
        user: { _id: msg.user_id },
        text: msg.text,
        createdAt: new Date(msg.sent_at),
        pending: msg.pending,
      })),
    [messages]
  );

  const onSend = (messages: IMessage[]) => {
    const [{ text, user }] = messages;
    handleSend({
      text: text as string,
      user_id: user._id as string,
      sent_at: new Date(),
      application_id: channelId as string,
    });
  };

  return (
    <GiftedChat
      messages={mappedMessages}
      isLoadingEarlier={isLoading}
      renderAvatar={null}
      alwaysShowSend
      onSend={onSend}
      user={{
        _id: user?.id as string,
      }}
      optionTintColor="#000"
      renderBubble={(props) => (
        <Bubble
          {...props}
          wrapperStyle={{
            right: { backgroundColor: indigo[500] },
            left: { backgroundColor: neutral[200] },
          }}
        />
      )}
      renderSend={(props) => <Send {...props} textStyle={{ color: indigo[500] }} />}
      renderInputToolbar={(props) => <InputToolbar {...props} />}
      renderActions={() => <View />}
      onPressActionButton={() => {}}
      minInputToolbarHeight={44}
      bottomOffset={1}
      renderMessageImage={() => null}
      renderMessageVideo={() => null}
      renderCustomView={() => null}
    />
  );
};
