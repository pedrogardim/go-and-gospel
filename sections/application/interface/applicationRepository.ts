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

  getByOpportunityId = async (opportunityId: string): Promise<Application[]> => {
    const query = this.client
      .from<string, Application>(this.tableName)
      .select(`*, profiles_volunteers:profiles_volunteers!user_id(photo_url, full_name, user_id)`)
      .eq("opportunity_id", opportunityId)
      .neq("status", ApplicationStatus.Denied)
      .order("applied_at", { ascending: false });

    const { data, error } = await query;

    if (error) throw error;

    return data as unknown as Application[];
  };

  getUserApplicationForOpportunity = async (
    userId: string,
    opportunityId: string
  ): Promise<Application | null> => {
    const query = this.client
      .from<string, Application>(this.tableName)
      .select("*")
      .eq("user_id", userId)
      .eq("opportunity_id", opportunityId)
      .neq("status", ApplicationStatus.Denied)
      .single();

    const { data, error } = await query;

    if (error && error.code !== "PGRST116") throw error;

    return data as unknown as Application | null;
  };
}
