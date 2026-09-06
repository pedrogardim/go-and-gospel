import { RealtimeChannel, RealtimePostgresInsertPayload } from "@supabase/supabase-js";
import { ApiConnection } from "@/common/interface/api";
import { Message, SendMessageInput } from "../domain/Message";

export const subscribe =
  (client: ApiConnection["client"]) =>
  (
    room: string | number,
    _userId: string,
    onMessage: (payload: RealtimePostgresInsertPayload<Message>) => void
  ) => {
    if (!client) return;
    return client
      .channel(`room:${room}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `application_id=eq.${room}`,
        },
        onMessage
      )
      .subscribe();
  };

export const unsubscribe = (client: ApiConnection["client"]) => (channel: RealtimeChannel) => {
  if (!client) return;
  client.removeChannel(channel);
};

export const sendMessage =
  (client: ApiConnection["client"]) => async (message: SendMessageInput) => {
    if (!client) return;
    const { error } = await client.from("messages").insert({
      sender_id: message.sender_id,
      receiver_id: message.receiver_id,
      application_id: message.application_id,
      content: message.content,
    });
    if (error) throw error;
  };

export const getMessages =
  (client: ApiConnection["client"]) => async (channelId: string | number) => {
    if (!client) return [];
    const { data, error } = await client
      .from("messages")
      .select("id, content, sender_id, receiver_id, sent_at, application_id, read_at")
      .eq("application_id", channelId)
      .order("sent_at", { ascending: false });
    if (error) throw error;
    return (data || []) as Message[];
  };
