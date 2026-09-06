import { SupabaseClient } from "@supabase/supabase-js";
import { Repository } from "@/interface/repository";
import { Application, ApplicationStatus } from "../domain/Application";

export class ApplicationRepository extends Repository<Application> {
  constructor(client: SupabaseClient) {
    super("applications", client);
  }

  getForUser = async (userId?: string): Promise<Application[]> => {
    if (!userId) return [];

    // PostgREST doesn't support filtering on nested relation fields in .or() clauses
    // So we need to split into two queries:
    // 1. Applications where user_id = userId (applications user submitted)
    // 2. Applications for opportunities where org_user_id = userId (applications for user's opportunities)

    const select = `*, profiles_volunteers:profiles_volunteers!user_id(photo_url, full_name), opportunity:opportunities(title, profiles_organizations:profiles_organizations!org_user_id(photo_url, org_name)), messages(content)`;

    // Query 1: Applications submitted by the user
    const userApplicationsQuery = this.client
      .from<string, Application>(this.tableName)
      .select(select)
      .eq("user_id", userId)
      .neq("status", ApplicationStatus.Denied)
      .order("sent_at", { referencedTable: "messages", ascending: false })
      .limit(1, { foreignTable: "messages" });

    // Query 2: Get opportunity IDs owned by the user, then get applications for those opportunities
    const { data: userOpportunities, error: opportunitiesError } = await this.client
      .from("opportunities")
      .select("id")
      .eq("org_user_id", userId);

    if (opportunitiesError) throw opportunitiesError;

    const opportunityIds = userOpportunities?.map((opp) => opp.id) || [];

    let orgApplicationsQuery;
    if (opportunityIds.length > 0) {
      orgApplicationsQuery = this.client
        .from<string, Application>(this.tableName)
        .select(select)
        .in("opportunity_id", opportunityIds)
        .neq("status", ApplicationStatus.Denied)
        .order("sent_at", { referencedTable: "messages", ascending: false })
        .limit(1, { foreignTable: "messages" });
    }

    // Execute both queries in parallel
    const [userAppsResult, orgAppsResult] = await Promise.all([
      userApplicationsQuery,
      orgApplicationsQuery || Promise.resolve({ data: [], error: null }),
    ]);

    if (userAppsResult.error) throw userAppsResult.error;
    if (orgAppsResult.error) throw orgAppsResult.error;

    // Combine and deduplicate by application ID
    const allApplications = [
      ...(userAppsResult.data || []),
      ...(orgAppsResult.data || []),
    ];

    const uniqueApplications = Array.from(
      new Map(allApplications.map((app) => [app.id, app])).values()
    );

    return uniqueApplications as unknown as Application[];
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

  getUserApplicationsForOpportunities = async (
    userId: string,
    opportunityIds: string[]
  ): Promise<Record<string, Application | null>> => {
    if (opportunityIds.length === 0) return {};

    const { data, error } = await this.client
      .from<string, Application>(this.tableName)
      .select("*")
      .eq("user_id", userId)
      .in("opportunity_id", opportunityIds)
      .neq("status", ApplicationStatus.Denied);

    if (error) throw error;

    // Create map of opportunity_id -> Application
    const applicationsMap: Record<string, Application | null> = {};
    opportunityIds.forEach((id) => {
      applicationsMap[id] = null;
    });

    data?.forEach((application: Application) => {
      if (application.opportunity_id) {
        applicationsMap[application.opportunity_id] = application;
      }
    });

    return applicationsMap;
  };

  getCountsByOpportunityIds = async (opportunityIds: string[]): Promise<Record<string, number>> => {
    if (opportunityIds.length === 0) return {};

    const { data, error } = await this.client
      .from(this.tableName)
      .select("opportunity_id")
      .in("opportunity_id", opportunityIds)
      .neq("status", ApplicationStatus.Denied);

    if (error) throw error;

    // Count applications per opportunity
    const counts: Record<string, number> = {};
    opportunityIds.forEach((id) => {
      counts[id] = 0;
    });

    data?.forEach((application: any) => {
      counts[application.opportunity_id] = (counts[application.opportunity_id] || 0) + 1;
    });

    return counts;
  };

  findSharedWithUser = async (
    currentUserId: string,
    targetUserId: string
  ): Promise<Application | null> => {
    const [{ data: targetOpps, error: targetOppsError }, { data: myOpps, error: myOppsError }] =
      await Promise.all([
        this.client.from("opportunities").select("id").eq("org_user_id", targetUserId),
        this.client.from("opportunities").select("id").eq("org_user_id", currentUserId),
      ]);

    if (targetOppsError) throw targetOppsError;
    if (myOppsError) throw myOppsError;

    const targetOppIds = (targetOpps || []).map((opp) => opp.id);
    const myOppIds = (myOpps || []).map((opp) => opp.id);

    const queries = [];
    if (targetOppIds.length > 0) {
      queries.push(
        this.client
          .from(this.tableName)
          .select("id, updated_at, applied_at, user_id, opportunity_id")
          .eq("user_id", currentUserId)
          .in("opportunity_id", targetOppIds)
          .neq("status", ApplicationStatus.Denied)
          .order("updated_at", { ascending: false })
          .limit(1)
      );
    }
    if (myOppIds.length > 0) {
      queries.push(
        this.client
          .from(this.tableName)
          .select("id, updated_at, applied_at, user_id, opportunity_id")
          .eq("user_id", targetUserId)
          .in("opportunity_id", myOppIds)
          .neq("status", ApplicationStatus.Denied)
          .order("updated_at", { ascending: false })
          .limit(1)
      );
    }

    if (queries.length === 0) return null;

    const results = await Promise.all(queries);
    const apps = results.flatMap((result) => {
      if (result.error) throw result.error;
      return result.data || [];
    });

    if (apps.length === 0) return null;

    apps.sort((a, b) => {
      const aTime = new Date(a.updated_at || a.applied_at || 0).getTime();
      const bTime = new Date(b.updated_at || b.applied_at || 0).getTime();
      return bTime - aTime;
    });

    return apps[0] as Application;
  };

  getOrgHomeMetrics = async (orgUserId: string) => {
    const { data: opportunities, error: opportunitiesError } = await this.client
      .from("opportunities")
      .select("id, active, duration")
      .eq("org_user_id", orgUserId);

    if (opportunitiesError) throw opportunitiesError;

    const opportunityIds = (opportunities || []).map((opp) => opp.id);
    const durationByOpportunity = Object.fromEntries(
      (opportunities || []).map((opp) => [opp.id, Number(opp.duration) || 0])
    );

    if (opportunityIds.length === 0) {
      return {
        activeOpportunities: 0,
        pendingApplications: 0,
        volunteersToday: 0,
        impactHoursMonth: 0,
        totalApplicants: 0,
      };
    }

    const { data: applications, error: applicationsError } = await this.client
      .from("applications")
      .select("id, user_id, status, applied_at, updated_at, opportunity_id")
      .in("opportunity_id", opportunityIds)
      .neq("status", ApplicationStatus.Denied);

    if (applicationsError) throw applicationsError;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const pendingApplications = (applications || []).filter(
      (app) => app.status === ApplicationStatus.Pending
    ).length;

    const volunteersToday = new Set(
      (applications || [])
        .filter((app) => app.applied_at && new Date(app.applied_at) >= startOfToday)
        .map((app) => app.user_id)
    ).size;

    const impactHoursMonth = (applications || [])
      .filter((app) => {
        const activityDate = app.updated_at || app.applied_at;
        if (!activityDate) return false;
        const isThisMonth = new Date(activityDate) >= startOfMonth;
        const counts =
          app.status === ApplicationStatus.Approved || app.status === ApplicationStatus.Completed;
        return isThisMonth && counts;
      })
      .reduce((sum, app) => sum + (durationByOpportunity[app.opportunity_id] || 0), 0);

    return {
      activeOpportunities: (opportunities || []).filter((opp) => opp.active).length,
      pendingApplications,
      volunteersToday,
      impactHoursMonth,
      totalApplicants: applications?.length || 0,
    };
  };

  getUnreadMessageCounts = async (
    applicationIds: string[],
    currentUserId: string
  ): Promise<Record<string, number>> => {
    if (applicationIds.length === 0) return {};

    const { data, error } = await this.client
      .from("messages")
      .select("application_id")
      .in("application_id", applicationIds)
      .is("read_at", null)
      .neq("sender_id", currentUserId);

    if (error) throw error;

    // Count unread messages per application
    const counts: Record<string, number> = {};
    applicationIds.forEach((id) => {
      counts[id] = 0;
    });

    data?.forEach((message: any) => {
      if (message.application_id) {
        counts[message.application_id] = (counts[message.application_id] || 0) + 1;
      }
    });

    return counts;
  };
}
