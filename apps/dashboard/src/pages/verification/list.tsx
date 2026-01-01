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
        <Table.Column dataIndex="description" title="Descrição" />
        <Table.Column dataIndex="created_by_user_id" title="Criado por" />
        <Table.Column dataIndex="usage_limit" title="Limite de Uso" />
        <Table.Column dataIndex="created_at" title="Criado" />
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

