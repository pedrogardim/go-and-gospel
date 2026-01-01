import { List, useTable, EditButton, ShowButton, DeleteButton } from "@refinedev/antd";
import { Table, Space, Tag } from "antd";

export const VolunteerList = () => {
  const { tableProps } = useTable({
    syncWithLocation: true,
  });

  return (
    <List>
      <Table {...tableProps} rowKey="user_id">
        <Table.Column dataIndex="user_id" title="ID Usuário" />
        <Table.Column dataIndex="full_name" title="Nome Completo" />
        <Table.Column dataIndex="city" title="Cidade" />
        <Table.Column dataIndex="state" title="Estado" />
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

