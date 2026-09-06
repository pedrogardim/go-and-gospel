export type Message = {
  id: string;
  content: string;
  sender_id: string;
  receiver_id: string;
  sent_at: string | Date;
  application_id: string;
  read_at?: string | Date | null;
  pending?: boolean;
};

export type SendMessageInput = Pick<
  Message,
  "sender_id" | "receiver_id" | "application_id" | "content"
>;
