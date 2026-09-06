import { useEffect } from "react";
import { RealtimeChannel, RealtimePostgresInsertPayload } from "@supabase/supabase-js";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { Updater } from "react-query/types/core/utils";

import { useUserStore } from "@/user/store/useUserStore";
import { useApi } from "@/common/context/ApiContext";
import { Message, SendMessageInput } from "../domain/Message";
import { subscribe, unsubscribe, sendMessage, getMessages } from "../interface/chatApi";

export const useChatConnection = (channelId: string | number, onError?: () => void) => {
  const queryClient = useQueryClient();
  const { user } = useUserStore();
  const { client } = useApi();

  const setMessages = (setter: Updater<Message[] | undefined, Message[]>) =>
    queryClient.setQueryData(["messages", channelId], setter);

  const { data: messages, isLoading } = useQuery({
    queryKey: ["messages", channelId],
    queryFn: () => getMessages(client)(channelId),
    enabled: !!client && !!channelId,
    initialData: [],
  });

  const { mutate: sendMessageMutation } = useMutation({
    mutationKey: ["sendMessage"],
    mutationFn: sendMessage(client),
    onSuccess: (_data, variables) => {
      setMessages((prev: Message[] | undefined) =>
        (prev as Message[]).map((msg) =>
          msg.pending && msg.content === variables.content ? { ...msg, pending: false } : msg
        )
      );
    },
    onError: () => {
      onError?.();
    },
  });

  const onMessage = (payload: RealtimePostgresInsertPayload<Message>) => {
    if (payload.new.sender_id === user.id) return;
    setMessages((prev: Message[] | undefined) => [payload.new, ...(prev as Message[])]);
  };

  const handleSend = (message: SendMessageInput) => {
    setMessages((prev: Message[] | undefined) => [
      {
        ...message,
        id: `temp-${Date.now()}`,
        sent_at: new Date(),
        pending: true,
      },
      ...(prev as Message[]),
    ]);
    sendMessageMutation(message);
  };

  useEffect(() => {
    if (!client || !channelId) return;
    const channel = subscribe(client)(channelId, user.id as string, onMessage);
    return () => {
      if (channel) unsubscribe(client)(channel as RealtimeChannel);
    };
  }, [client, channelId, user.id]);

  return { messages, handleSend, isLoading };
};
