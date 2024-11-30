import { ConnectionListItem } from "./ConnectionListItem";
import { useListConnections } from "@/connections/application/useListConnections";
import { List } from "@/common/components";

export const ConnectionList = () => {
  const { data: connections, isFetching, refetch } = useListConnections();

  return (
    <List
      refreshing={isFetching}
      data={connections}
      onRefresh={refetch}
      renderItem={({ item, index }) => <ConnectionListItem connection={item} index={index} />}
      type="connections"
      isLoading={isFetching}
    />
  );
};
