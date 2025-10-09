import { ApplicationListItem } from "./ApplicationListItem";
import { useListApplications } from "@/application/application/useListApplications";
import { List } from "@/common/components";

export const ApplicationList = () => {
  const { data: applications, isFetching, refetch } = useListApplications();

  return (
    <List
      refreshing={isFetching}
      data={applications}
      onRefresh={refetch}
      renderItem={({ item, index }) => <ApplicationListItem application={item} index={index} />}
      type="applications"
      isLoading={isFetching}
    />
  );
};


