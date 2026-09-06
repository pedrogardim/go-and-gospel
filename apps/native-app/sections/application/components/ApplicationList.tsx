import { ApplicationListItem } from "./ApplicationListItem";
import { useListApplications } from "@/application/application/useListApplications";
import { useUnreadMessageCounts } from "@/application/application/useUnreadMessageCounts";
import { List } from "@/common/components";
import { useUserVariant } from "@/user/application/useUserVariant";
import { ApplicationStatus } from "@/application/domain/Application";
import { useMemo } from "react";
import { useUserStore } from "@/user/store/useUserStore";

type ApplicationTab = "pending" | "approved" | "history";

export const ApplicationList = ({
  search = "",
  tab = "pending",
  userFilter = "mine",
  opportunityId,
  targetUserId,
}: {
  search?: string;
  tab?: ApplicationTab;
  userFilter?: "mine" | "others";
  opportunityId?: string;
  targetUserId?: string;
}) => {
  const { data: applications, isLoading, isFetching, refetch } = useListApplications();
  const variant = useUserVariant();
  const { user } = useUserStore();

  const filteredApplications = useMemo(() => {
    return (applications || []).filter((app) => {
      // Filter by user (mine = user's applications, others = applications for user's opportunities)
      if (userFilter === "mine") {
        if (app.user_id !== user?.id) return false;
      } else {
        if (app.user_id === user?.id) return false;
      }

      if (opportunityId && app.opportunity_id !== opportunityId) return false;
      if (targetUserId && app.user_id !== targetUserId) return false;

      // Filter by tab/status
      const status = app.status || ApplicationStatus.Pending;
      let matchesTab = false;

      if (tab === "pending") {
        matchesTab = status === ApplicationStatus.Pending;
      } else if (tab === "approved") {
        matchesTab = status === ApplicationStatus.Approved;
      } else if (tab === "history") {
        matchesTab =
          status === ApplicationStatus.Completed ||
          status === ApplicationStatus.Canceled ||
          status === ApplicationStatus.Denied;
      }

      if (!matchesTab) return false;

      // Filter by search
      if (search) {
        const searchLower = search.toLowerCase();
        const title = app.opportunity?.title?.toLowerCase() ?? "";
        const volunteer = app.profiles_volunteers?.full_name?.toLowerCase() ?? "";
        const org = app.opportunity?.profiles_organizations?.org_name?.toLowerCase() ?? "";
        const message = app.application_message?.toLowerCase() ?? "";

        const matchesSearch =
          title.includes(searchLower) ||
          volunteer.includes(searchLower) ||
          org.includes(searchLower) ||
          message.includes(searchLower);

        if (!matchesSearch) return false;
      }

      return true;
    });
  }, [applications, tab, search, userFilter, user?.id, opportunityId, targetUserId]);

  // Get unread message counts for filtered applications
  const applicationIds = useMemo(
    () => filteredApplications.map((app) => app.id),
    [filteredApplications]
  );
  const { data: unreadCounts = {} } = useUnreadMessageCounts(applicationIds);

  return (
    <List
      refreshing={isFetching && !isLoading && applications !== undefined}
      data={filteredApplications}
      onRefresh={refetch}
      renderItem={({ item, index }) => (
        <ApplicationListItem
          application={item}
          index={index}
          unreadCount={unreadCounts[item.id] || 0}
        />
      )}
      type="applications"
      isLoading={isLoading}
      variant={variant}
    />
  );
};
