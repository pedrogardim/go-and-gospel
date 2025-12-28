import { List, useTable, EditButton, ShowButton, DeleteButton } from "@refinedev/antd";
import { useMany } from "@refinedev/core";
import { Table, Space, Tag } from "antd";
import { Link } from "react-router-dom";

export const OpportunityList = () => {
  const { tableProps } = useTable({
    syncWithLocation: true,
  });

  const { data: organizationsData } = useMany({
    resource: "profiles_organizations",
    ids: tableProps?.dataSource?.map((item) => item.org_user_id) || [],
    queryOptions: {
      enabled: !!tableProps?.dataSource,
    },
  });

  return (
    <List>
      <Table {...tableProps} rowKey="id">
        <Table.Column dataIndex="title" title="Título" />
        <Table.Column
          dataIndex="org_user_id"
          title="Organización"
          render={(value: string) => {
            console.log(organizationsData?.data);
            const organization = organizationsData?.data?.find((org: any) => org.user_id === value);
            return (
              <Link to={`/organizations/show/${value}`} style={{ color: "#1890ff" }}>
                {organization?.org_name || value}
              </Link>
            );
          }}
        />
        <Table.Column dataIndex="location_address" title="Ubicación" />
        <Table.Column
          dataIndex="approved"
          title="Aprobado"
          render={(value: boolean) => (
            <Tag color={value ? "green" : "orange"}>{value ? "Sí" : "Pendiente"}</Tag>
          )}
        />
        <Table.Column
          dataIndex="active"
          title="Activo"
          render={(value: boolean) => (
            <Tag color={value ? "blue" : "red"}>{value ? "Sí" : "No"}</Tag>
          )}
        />
        <Table.Column
          title="Acciones"
          dataIndex="actions"
          render={(_, record: any) => (
            <Space>
              <EditButton hideText size="small" recordItemId={record.id} />
              <ShowButton hideText size="small" recordItemId={record.id} />
              <DeleteButton hideText size="small" recordItemId={record.id} />
            </Space>
          )}
        />
      </Table>
    </List>
  );
};
