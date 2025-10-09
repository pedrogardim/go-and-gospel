import { SupabaseClient } from "@supabase/supabase-js";
import { Repository } from "@/interface/repository";
import { Application, ApplicationStatus } from "../domain/Application";

export class ApplicationRepository extends Repository<Application> {
  constructor(client: SupabaseClient) {
    super("applications", client);
  }

  getForUser = async (userId?: string): Promise<Application[]> => {
    if (!userId) return [];
    const query = this.client
      .from<string, Application>(this.tableName)
      .select(
        `*, profiles_volunteers:profiles_volunteers!user_id(photo_url, full_name), profiles_organizations:profiles_organizations!user_id(photo_url, org_name), opportunity:opportunities(title), messages(content)`
      )
      .or(`user_id.eq.${userId},opportunity.org_user_id.eq.${userId}`)
      .neq("status", ApplicationStatus.Denied)
      .order("sent_at", { referencedTable: "messages", ascending: false })
      .limit(1, { foreignTable: "messages" });

    const { data, error } = await query;

    if (error) throw error;

    return data as unknown as Application[];
  };
}


