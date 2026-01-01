import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Typography, Tag } from "antd";

const { Title, Text } = Typography;

export const VolunteerShow = () => {
  const { queryResult } = useShow();
  const { data, isLoading } = queryResult;

  const record = data?.data;

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>ID Usuário</Title>
      <Text>{record?.user_id}</Text>

      <Title level={5}>Nome Completo</Title>
      <Text>{record?.full_name}</Text>

      <Title level={5}>Data de Nascimento</Title>
      <Text>{record?.birth_date || "N/A"}</Text>

      <Title level={5}>Gênero</Title>
      <Text>{record?.gender || "N/A"}</Text>

      <Title level={5}>Telefone</Title>
      <Text>{record?.phone || "N/A"}</Text>

      <Title level={5}>Cidade</Title>
      <Text>{record?.city || "N/A"}</Text>

      <Title level={5}>Estado</Title>
      <Text>{record?.state || "N/A"}</Text>

      <Title level={5}>Biografia</Title>
      <Text>{record?.bio || "N/A"}</Text>

      <Title level={5}>Verificado</Title>
      <Tag color={record?.is_verified ? "green" : "red"}>
        {record?.is_verified ? "Sim" : "Não"}
      </Tag>
    </Show>
  );
};

