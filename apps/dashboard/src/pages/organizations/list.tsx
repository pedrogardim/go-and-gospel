import { List, useTable, EditButton, ShowButton, DeleteButton } from "@refinedev/antd";
import { Table, Space, Tag } from "antd";

export const OrganizationList = () => {
  const { tableProps } = useTable({
    syncWithLocation: true,
  });

  return (
    <List>
      <Table {...tableProps} rowKey="user_id">
        <Table.Column dataIndex="user_id" title="ID Usuário" />
        <Table.Column dataIndex="org_name" title="Nome" />
        <Table.Column dataIndex="cnpj" title="CNPJ" />
        <Table.Column dataIndex="location_address" title="Endereço" />
        <Table.Column
          dataIndex="is_verified"
          title="Verificado"
          render={(value: boolean) => (
            <Tag color={value ? "green" : "red"}>
              {value ? "Sim" : "Não"}
            </Tag>
          )}
        />
        <Table.Column
          title="Ações"
          dataIndex="actions"
          render={(_, record: any) => (
            <Space>
              <EditButton hideText size="small" recordItemId={record.user_id} />
              <ShowButton hideText size="small" recordItemId={record.user_id} />
              <DeleteButton hideText size="small" recordItemId={record.user_id} />
            </Space>
          )}
        />
      </Table>
    </List>
  );
};

