import { List, useTable, EditButton, ShowButton } from "@refinedev/antd";
import { Table, Tag } from "antd";

const statusColor: Record<string, string> = {
  pending: "orange",
  approved: "green",
  rejected: "red",
};

export const InterestSuggestionList = () => {
  const { tableProps } = useTable({
    syncWithLocation: true,
    sorters: {
      initial: [{ field: "created_at", order: "desc" }],
    },
  });

  return (
    <List>
      <Table {...tableProps} rowKey="id">
        <Table.Column dataIndex="suggested_name" title="Sugestão" />
        <Table.Column
          dataIndex="status"
          title="Status"
          render={(value: string) => (
            <Tag color={statusColor[value] || "default"}>{value}</Tag>
          )}
        />
        <Table.Column dataIndex="user_id" title="User ID" ellipsis />
        <Table.Column dataIndex="created_at" title="Criado em" />
        <Table.Column
          title="Ações"
          dataIndex="actions"
          render={(_, record: { id: string }) => (
            <>
              <ShowButton hideText size="small" recordItemId={record.id} />
              <EditButton hideText size="small" recordItemId={record.id} />
            </>
          )}
        />
      </Table>
    </List>
  );
};
