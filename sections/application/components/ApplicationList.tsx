import { ApplicationListItem } from "./ApplicationListItem";
import { useListApplications } from "@/application/application/useListApplications";
import { List } from "@/common/components";
import { useUserVariant } from "@/user/application/useUserVariant";

export const ApplicationList = ({ 
  search = "", 
}: { 
  search?: string;
}) => {
  const { data: applications, isFetching, refetch } = useListApplications();
  const variant = useUserVariant();

  const filteredApplications = (applications || []).filter((app) => {
    const searchLower = search.toLowerCase();
    const title = app.opportunity?.title?.toLowerCase() ?? "";
    const volunteer = app.profiles_volunteers?.full_name?.toLowerCase() ?? "";
    const org = app.profiles_organizations?.org_name?.toLowerCase() ?? "";
    const message = app.application_message?.toLowerCase() ?? "";

    return (
      title.includes(searchLower) ||
      volunteer.includes(searchLower) ||
      org.includes(searchLower) ||
      message.includes(searchLower)
    );
  });

  return (
    <List
      refreshing={isFetching}
      data={filteredApplications}
      onRefresh={refetch}
      renderItem={({ item, index }) => <ApplicationListItem application={item} index={index} />}
      type="applications"
      isLoading={isFetching}
      variant={variant}
    />
  );
};


