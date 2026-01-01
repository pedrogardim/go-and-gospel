import { List, useTable, ShowButton, DeleteButton } from "@refinedev/antd";
import { useMany } from "@refinedev/core";
import { Table, Space } from "antd";
import { Link } from "react-router-dom";

export const MessageList = () => {
  const { tableProps } = useTable({
    syncWithLocation: true,
  });

  const allUserIds = [
    ...new Set([
      ...(tableProps?.dataSource?.map((item) => item.sender_id) || []),
      ...(tableProps?.dataSource?.map((item) => item.receiver_id) || []),
    ]),
  ];

  // Note: usersData is fetched but not currently used - keeping for future use
  useMany({
    resource: "users",
    ids: allUserIds,
    queryOptions: {
      enabled: !!tableProps?.dataSource && allUserIds.length > 0,
    },
  });

  const { data: volunteersData } = useMany({
    resource: "profiles_volunteers",
    ids: allUserIds,
    queryOptions: {
      enabled: !!tableProps?.dataSource && allUserIds.length > 0,
    },
  });

  const { data: organizationsData } = useMany({
    resource: "profiles_organizations",
    ids: allUserIds,
    queryOptions: {
      enabled: !!tableProps?.dataSource && allUserIds.length > 0,
    },
  });

  const { data: applicationsData } = useMany({
    resource: "applications",
    ids: tableProps?.dataSource?.map((item) => item.application_id).filter(Boolean) || [],
    queryOptions: {
      enabled: !!tableProps?.dataSource,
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
    <List>
      <Table {...tableProps} rowKey="id">
        <Table.Column dataIndex="id" title="ID" />
        <Table.Column
          dataIndex="sender_id"
          title="Remetente"
          render={(value: string) => (
            <Link to={`/users/show/${value}`} style={{ color: "#1890ff" }}>
              {getUserName(value)}
            </Link>
          )}
        />
        <Table.Column
          dataIndex="receiver_id"
          title="Destinatário"
          render={(value: string) => (
            <Link to={`/users/show/${value}`} style={{ color: "#1890ff" }}>
              {getUserName(value)}
            </Link>
          )}
        />
        <Table.Column
          dataIndex="application_id"
          title="Candidatura"
          render={(value: string) => {
            if (!value) return "N/A";
            const application = applicationsData?.data?.find((app: any) => app.id === value);
            return (
              <Link to={`/applications/show/${value}`} style={{ color: "#1890ff" }}>
                {application?.id || value}
              </Link>
            );
          }}
        />
        <Table.Column dataIndex="content" title="Conteúdo" ellipsis />
        <Table.Column dataIndex="sent_at" title="Enviado" />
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

