import { Show, TextField, DateField } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Typography, Tag } from "antd";

const { Title } = Typography;

export const InterestSuggestionShow = () => {
  const { queryResult } = useShow();
  const { data, isLoading } = queryResult;
  const record = data?.data;

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>Sugestão</Title>
      <TextField value={record?.suggested_name} />

      <Title level={5}>Status</Title>
      <Tag>{record?.status}</Tag>

      <Title level={5}>User ID</Title>
      <TextField value={record?.user_id} />

      <Title level={5}>Notas do admin</Title>
      <TextField value={record?.admin_notes || "—"} />

      <Title level={5}>Criado em</Title>
      <DateField value={record?.created_at} />

      <Title level={5}>Revisado em</Title>
      <DateField value={record?.reviewed_at} />
    </Show>
  );
};
