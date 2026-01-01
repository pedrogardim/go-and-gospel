import { List, useTable, ShowButton, DeleteButton, CreateButton } from "@refinedev/antd";
import { useMany } from "@refinedev/core";
import { Table, Space } from "antd";
import { Link } from "react-router-dom";

export const DocumentList = () => {
  const { tableProps } = useTable({
    syncWithLocation: true,
  });

  const userIds = tableProps?.dataSource?.map((item) => item.user_id) || [];

  const { data: volunteersData } = useMany({
    resource: "profiles_volunteers",
    ids: userIds,
    queryOptions: {
      enabled: !!tableProps?.dataSource && userIds.length > 0,
    },
  });

  const { data: organizationsData } = useMany({
    resource: "profiles_organizations",
    ids: userIds,
    queryOptions: {
      enabled: !!tableProps?.dataSource && userIds.length > 0,
    },
  });

  const getUserName = (userId: string) => {
    const volunteer = volunteersData?.data?.find((v: any) => v.user_id === userId);
    if (volunteer) return volunteer.full_name;
    
    const organization = organizationsData?.data?.find((o: any) => o.user_id === userId);
    if (organization) return organization.org_name;
    
    return userId;
  };

  return (
    <List headerButtons={<CreateButton />}>
      <Table {...tableProps} rowKey="id">
        <Table.Column dataIndex="id" title="ID" />
        <Table.Column
          dataIndex="user_id"
          title="Usuário"
          render={(value: string) => (
            <Link to={`/users/show/${value}`} style={{ color: "#1890ff" }}>
              {getUserName(value)}
            </Link>
          )}
        />
        <Table.Column dataIndex="type" title="Tipo" />
        <Table.Column dataIndex="file_url" title="URL do Arquivo" ellipsis />
        <Table.Column dataIndex="uploaded_at" title="Enviado" />
        <Table.Column
          title="Ações"
          dataIndex="actions"
          render={(_, record: any) => (
            <Space>
              <ShowButton hideText size="small" recordItemId={record.id} />
              <DeleteButton hideText size="small" recordItemId={record.id} />
            </Space>
          )}
        />
      </Table>
    </List>
  );
};

