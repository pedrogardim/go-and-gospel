import { List, useTable, ShowButton, DeleteButton, CreateButton } from "@refinedev/antd";
import { Table, Space } from "antd";

export const VerificationList = () => {
  const { tableProps } = useTable({
    syncWithLocation: true,
  });

  return (
    <List headerButtons={<CreateButton />}>
      <Table {...tableProps} rowKey="id">
        <Table.Column dataIndex="id" title="ID" />
        <Table.Column dataIndex="code" title="Código" />
        <Table.Column dataIndex="description" title="Descripción" />
        <Table.Column dataIndex="created_by_user_id" title="Creado por" />
        <Table.Column dataIndex="usage_limit" title="Límite de Uso" />
        <Table.Column dataIndex="created_at" title="Creado" />
        <Table.Column
          title="Acciones"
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

