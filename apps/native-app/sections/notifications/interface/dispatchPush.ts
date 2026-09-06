import { SupabaseClient } from "@supabase/supabase-js";
import { NotificationType } from "../domain/Notification";

export const dispatchPush = async (
  client: SupabaseClient | undefined,
  payload: { applicationId: string; type: NotificationType }
) => {
  if (!client) return;
  try {
    await client.functions.invoke("dispatch-push", { body: payload });
  } catch (error) {
    console.warn("[Push] dispatch failed", error);
  }
};
