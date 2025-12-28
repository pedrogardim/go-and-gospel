import { List, useTable, EditButton, ShowButton, DeleteButton } from "@refinedev/antd";
import { useMany } from "@refinedev/core";
import { Table, Space, Tag } from "antd";
import { Link } from "react-router-dom";

export const ApplicationList = () => {
  const { tableProps } = useTable({
    syncWithLocation: true,
  });

  const { data: volunteersData } = useMany({
    resource: "profiles_volunteers",
    ids: tableProps?.dataSource?.map((item) => item.user_id) || [],
    queryOptions: {
      enabled: !!tableProps?.dataSource,
    },
  });

  const { data: opportunitiesData } = useMany({
    resource: "opportunities",
    ids: tableProps?.dataSource?.map((item) => item.opportunity_id) || [],
    queryOptions: {
      enabled: !!tableProps?.dataSource,
    },
  });

  return (
    <List>
      <Table {...tableProps} rowKey="id">
        <Table.Column dataIndex="id" title="ID" />
        <Table.Column
          dataIndex="user_id"
          title="Voluntario"
          render={(value: string) => {
            const volunteer = volunteersData?.data?.find((vol: any) => vol.user_id === value);
            return (
              <Link to={`/volunteers/show/${value}`} style={{ color: "#1890ff" }}>
                {volunteer?.full_name || value}
              </Link>
            );
          }}
        />
        <Table.Column
          dataIndex="opportunity_id"
          title="Oportunidad"
          render={(value: string) => {
            const opportunity = opportunitiesData?.data?.find((opp: any) => opp.id === value);
            return (
              <Link to={`/opportunities/show/${value}`} style={{ color: "#1890ff" }}>
                {opportunity?.title || value}
              </Link>
            );
          }}
        />
        <Table.Column
          dataIndex="status"
          title="Estado"
          render={(value: string) => {
            const colors: Record<string, string> = {
              pending: "orange",
              approved: "green",
              denied: "red",
            };
            return (
              <Tag color={colors[value] || "default"}>
                {value === "pending" ? "Pendiente" : value === "approved" ? "Aprobado" : "Denegado"}
              </Tag>
            );
          }}
        />
        <Table.Column dataIndex="applied_at" title="Fecha Aplicación" />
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

