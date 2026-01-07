import { useQuery } from "react-query";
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
    queryKey: ["profile-impact-stats", userId, profileType],
    queryFn: async () => {
      if (!client || !userId || !profileType) return [];

      if (profileType === "volunteer") {
        // For volunteers: opportunities served, hours, check-ins
        const { data: applications } = await client
          .from("applications")
          .select("id, opportunity_id, status")
          .eq("user_id", userId)
          .in("status", ["approved", "completed"]);

        const opportunitiesServed = applications?.length || 0;
        // TODO: Calculate hours from completed opportunities
        const hours = 0; // Placeholder
        const checkIns = 0; // Placeholder

        return [
          {
            label: "Oportunidades servidas",
            value: opportunitiesServed,
            icon: "hand-heart",
          },
          // { label: "Horas", value: hours, icon: "clock-outline" },
          // { label: "Check-ins", value: checkIns, icon: "check-circle" },
        ];
      } else {
        // For organizations: opportunities published, volunteers served, hours
        const { data: orgOpportunities } = await client
          .from("opportunities")
          .select("id")
          .eq("org_user_id", userId)
          .eq("active", true);

        const opportunitiesPublished = orgOpportunities?.length || 0;

        const { data: applications } = await client
          .from("applications")
          .select("id, user_id")
          .in("opportunity_id", orgOpportunities?.map((o) => o.id) || [])
          .in("status", ["approved", "completed"]);

        const volunteersServed = new Set(applications?.map((a) => a.user_id) || []).size;
        const hours = 0; // Placeholder

        return [
          {
            label: "Oportunidades publicadas",
            value: opportunitiesPublished,
            icon: "bullhorn",
          },
          {
            label: "Voluntários servidos",
            value: volunteersServed,
            icon: "account-group",
          },
          // { label: "Horas", value: hours, icon: "clock-outline" },
        ];
      }
    },
    enabled: !!client && !!userId && profileQueriesFinished && !!profileType,
  });

  // Fetch reviews (placeholder - implement when reviews table exists)
  const { data: reviewsData } = useQuery({
    queryKey: ["profile-reviews", userId],
    queryFn: async () => {
      // TODO: Implement when reviews/feedback table exists
      return {
        reviews: [],
        averageRating: 0,
        totalReviews: 0,
      };
    },
    enabled: false, // Disabled until reviews are implemented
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
