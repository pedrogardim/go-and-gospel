export type NotificationType =
  | "application_received"
  | "application_approved"
  | "application_denied"
  | "application_canceled";

export type AppNotification = {
  id: string;
  user_id: string;
  actor_id?: string | null;
  type: NotificationType;
  application_id?: string | null;
  opportunity_id?: string | null;
  read_at?: string | null;
  created_at: string;
  opportunity?: { title?: string } | null;
};
