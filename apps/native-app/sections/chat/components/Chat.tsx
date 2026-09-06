import { Bubble, GiftedChat, IMessage, Send, InputToolbar } from "react-native-gifted-chat";
import { useChatConnection } from "@/chat/application/useChatConnection";
import { useUserStore } from "@/user/store/useUserStore";
import { useMemo } from "react";
import { indigo, neutral } from "tailwindcss/colors";
import { View } from "react-native";

type ChatProps = {
  channelId: string | number;
  receiverId: string;
};

export const Chat = ({ channelId, receiverId }: ChatProps) => {
  const { messages, handleSend, isLoading } = useChatConnection(channelId);
  const { user } = useUserStore();

  const mappedMessages = useMemo(
    () =>
      messages?.map((msg) => ({
        _id: msg.id,
        user: { _id: msg.sender_id },
        text: msg.content,
        createdAt: new Date(msg.sent_at),
        pending: msg.pending,
      })),
    [messages]
  );

  const onSend = (newMessages: IMessage[]) => {
    const [{ text }] = newMessages;
    if (!text || !user?.id || !receiverId) return;
    handleSend({
      content: text,
      sender_id: user.id,
      receiver_id: receiverId,
      application_id: String(channelId),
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
