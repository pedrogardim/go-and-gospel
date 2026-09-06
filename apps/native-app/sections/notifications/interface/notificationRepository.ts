import { SupabaseClient } from "@supabase/supabase-js";
import { AppNotification } from "../domain/Notification";

export class NotificationRepository {
  constructor(private client: SupabaseClient) {}

  list = async (userId: string): Promise<AppNotification[]> => {
    const { data, error } = await this.client
      .from("notifications")
      .select("*, opportunity:opportunities(title)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw error;
    return (data || []) as AppNotification[];
  };

  unreadCount = async (userId: string): Promise<number> => {
    const { count, error } = await this.client
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .is("read_at", null);

    if (error) throw error;
    return count || 0;
  };

  markRead = async (id: string): Promise<void> => {
    const { error } = await this.client
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", id)
      .is("read_at", null);

    if (error) throw error;
  };

  markAllRead = async (userId: string): Promise<void> => {
    const { error } = await this.client
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .is("read_at", null);

    if (error) throw error;
  };

  saveDeviceToken = async (userId: string, token: string, platform?: string): Promise<void> => {
    const { error } = await this.client.from("device_tokens").upsert(
      {
        user_id: userId,
        token,
        platform,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,token" }
    );

    if (error) throw error;
  };
}
