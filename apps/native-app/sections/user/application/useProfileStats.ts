import { useQuery } from "react-query";
import { useApi } from "@/common/context/ApiContext";
import { useUserStore } from "@/user/store/useUserStore";
import { useUserVariant } from "@/user/application/useUserVariant";
import { ApplicationStatus } from "@/application/domain/Application";

export const useProfileStats = () => {
  const { repo } = useApi();
  const { user } = useUserStore();
  const variant = useUserVariant();

  return useQuery({
    queryKey: ["profile-stats", user?.id, variant],
    queryFn: async () => {
      if (!user?.id || !repo) {
        return { primary: 0, secondary: 0 };
      }

      if (variant === "organization") {
        const metrics = await repo.application.getOrgHomeMetrics(user.id);
        return {
          primary: metrics.activeOpportunities,
          secondary: metrics.totalApplicants,
        };
      }

      const applications = await repo.application.getForUser(user.id);
      const mine = (applications || []).filter((app) => app.user_id === user.id);

      return {
        primary: mine.length,
        secondary: mine.filter(
          (app) =>
            app.status === ApplicationStatus.Approved || app.status === ApplicationStatus.Completed
        ).length,
      };
    },
    enabled: !!user?.id && !!repo?.application && variant !== "visitor",
  });
};
