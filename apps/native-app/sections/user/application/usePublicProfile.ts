import { useQuery } from "react-query";
import { useTranslation } from "react-i18next";
import { useApi } from "@/common/context/ApiContext";
import { ProfileVolunteer } from "@/user/domain/ProfileVolunteer";
import { ProfileOrganization } from "@/user/domain/ProfileOrganization";
import { VolunteerSkill } from "@/user/domain/VolunteerSkill";
import { Opportunity } from "@/opportunity/domain/Opportunity";

export interface PublicProfileData {
  profile: ProfileVolunteer | ProfileOrganization | null;
  profileType: "volunteer" | "organization" | null;
  skills?: VolunteerSkill[];
  areas?: string[];
  opportunities?: Opportunity[];
  impactStats?: Array<{
    label: string;
    value: string | number;
    icon?: string;
  }>;
  reviews?: Array<{
    id: string;
    rating: number;
    comment: string;
    author_name?: string;
    created_at: string;
  }>;
  averageRating?: number;
  totalReviews?: number;
}

export const usePublicProfile = (userId?: string) => {
  const { t, i18n } = useTranslation();
  const { repo, client } = useApi();

  const {
    data: volunteerProfile,
    isLoading: volunteerLoading,
    error: volunteerError,
  } = useQuery({
    queryKey: ["public-profile-volunteer", userId],
    queryFn: async () => {
      if (!userId || !repo?.profileVolunteer) return null;
      return repo.profileVolunteer.getByUserId(userId);
    },
    enabled: !!userId && !!repo?.profileVolunteer,
  });

  const {
    data: orgProfile,
    isLoading: orgLoading,
    error: orgError,
  } = useQuery({
    queryKey: ["public-profile-organization", userId],
    queryFn: async () => {
      if (!userId || !repo?.profileOrganization) return null;
      return repo.profileOrganization.getByUserId(userId);
    },
    enabled: !!userId && !!repo?.profileOrganization,
  });

  // Determine profile type (wait for both queries to finish)
  const profileQueriesFinished = !volunteerLoading && !orgLoading;
  const isVolunteer = !!volunteerProfile;
  const isOrg = !!orgProfile && !isVolunteer;
  const profileType = isVolunteer ? "volunteer" : isOrg ? "organization" : null;
  const profile = isVolunteer ? volunteerProfile : isOrg ? orgProfile : null;

  // Fetch skills for volunteer
  const { data: skills = [] } = useQuery({
    queryKey: ["volunteer-skills", userId],
    queryFn: async () => {
      if (!client || !userId) return [];
      const { data: mappings } = await client
        .from("volunteer_skills_mapping")
        .select("skill_id")
        .eq("user_id", userId);
      const skillIds = mappings?.map((m: { skill_id: number }) => m.skill_id) || [];
      if (skillIds.length === 0) return [];
      const { data: skillsData } = await client
        .from("volunteer_skills")
        .select("*")
        .in("id", skillIds);
      return (skillsData as VolunteerSkill[]) || [];
    },
    enabled: !!client && !!userId && profileQueriesFinished && isVolunteer,
  });

  // Fetch organization areas
  const { data: areas = [] } = useQuery({
    queryKey: ["organization-areas", userId],
    queryFn: async () => {
      if (!client || !userId) return [];
      const { data: mappings } = await client
        .from("organization_areas_mapping")
        .select("area")
        .eq("user_id", userId);
      return (mappings?.map((m: { area: string }) => m.area) || []) as string[];
    },
    enabled: !!client && !!userId && profileQueriesFinished && isOrg,
  });

  // Fetch organization opportunities
  const { data: opportunities = [] } = useQuery({
    queryKey: ["organization-opportunities", userId],
    queryFn: async () => {
      if (!repo?.opportunity || !userId) return [];
      return repo.opportunity.list("myOpportunities", userId);
    },
    enabled: !!repo?.opportunity && !!userId && profileQueriesFinished && isOrg,
  });

  // Calculate impact stats
  const { data: impactStats = [] } = useQuery({
    queryKey: ["profile-impact-stats", userId, profileType, i18n.language],
    queryFn: async () => {
      if (!client || !userId || !profileType) return [];

      if (profileType === "volunteer") {
        const { data: applications } = await client
          .from("applications")
          .select("id, status, opportunity:opportunities(duration)")
          .eq("user_id", userId)
          .in("status", ["approved", "completed"]);

        const opportunitiesServed = applications?.length || 0;
        const hours = (applications || [])
          .filter((app: { status?: string }) => app.status === "completed")
          .reduce(
            (
              sum: number,
              app: { opportunity?: { duration?: number } | { duration?: number }[] | null }
            ) => {
              const opportunity = Array.isArray(app.opportunity)
                ? app.opportunity[0]
                : app.opportunity;
              return sum + (Number(opportunity?.duration) || 0);
            },
            0
          );

        return [
          {
            label: t("user.profile.impact.opportunitiesServed"),
            value: opportunitiesServed,
            icon: "hand-heart",
          },
          { label: t("user.profile.impact.hours"), value: hours, icon: "clock-outline" },
        ];
      } else {
        const { data: orgOpportunities } = await client
          .from("opportunities")
          .select("id, duration")
          .eq("org_user_id", userId)
          .eq("active", true);

        const opportunitiesPublished = orgOpportunities?.length || 0;
        const opportunityIds = orgOpportunities?.map((opportunity) => opportunity.id) || [];
        const durationByOpportunity = Object.fromEntries(
          (orgOpportunities || []).map((opportunity) => [
            opportunity.id,
            Number(opportunity.duration) || 0,
          ])
        );

        const { data: applications } =
          opportunityIds.length === 0
            ? { data: [] }
            : await client
                .from("applications")
                .select("id, user_id, status, opportunity_id")
                .in("opportunity_id", opportunityIds)
                .in("status", ["approved", "completed"]);

        const volunteersServed = new Set(
          (applications || []).map((application: { user_id: string }) => application.user_id)
        ).size;
        const hours = (applications || [])
          .filter((application: { status?: string }) => application.status === "completed")
          .reduce((sum: number, application: { opportunity_id: string }) => {
            return sum + (durationByOpportunity[application.opportunity_id] || 0);
          }, 0);

        return [
          {
            label: t("user.profile.impact.opportunitiesPublished"),
            value: opportunitiesPublished,
            icon: "bullhorn",
          },
          {
            label: t("user.profile.impact.volunteersServed"),
            value: volunteersServed,
            icon: "account-group",
          },
          { label: t("user.profile.impact.hours"), value: hours, icon: "clock-outline" },
        ];
      }
    },
    enabled: !!client && !!userId && profileQueriesFinished && !!profileType,
  });

  const { data: reviewsData } = useQuery({
    queryKey: ["profile-reviews", userId],
    queryFn: () => repo!.review.getForReviewee(userId!),
    enabled: !!repo?.review && !!userId && profileQueriesFinished && !!profileType,
  });

  const isLoading = volunteerLoading || orgLoading;
  const error = volunteerError || orgError;

  return {
    data: {
      profile,
      profileType,
      skills: isVolunteer ? skills : undefined,
      areas: isOrg ? areas : undefined,
      opportunities: isOrg ? opportunities : undefined,
      impactStats: impactStats || [],
      reviews: reviewsData?.reviews || [],
      averageRating: reviewsData?.averageRating,
      totalReviews: reviewsData?.totalReviews,
    } as PublicProfileData,
    isLoading,
    error,
  };
};
