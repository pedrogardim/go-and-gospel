import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Typography, Tag } from "antd";

const { Title, Text } = Typography;

export const OrganizationShow = () => {
  const { queryResult } = useShow();
  const { data, isLoading } = queryResult;

  const record = data?.data;

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>ID Usuário</Title>
      <Text>{record?.user_id}</Text>

      <Title level={5}>Nome</Title>
      <Text>{record?.org_name}</Text>

      <Title level={5}>Site Web</Title>
      <Text>{record?.website || "N/A"}</Text>

      <Title level={5}>CNPJ</Title>
      <Text>{record?.cnpj || "N/A"}</Text>

      <Title level={5}>Descrição</Title>
      <Text>{record?.description || "N/A"}</Text>

      <Title level={5}>Endereço</Title>
      <Text>{record?.location_address || "N/A"}</Text>

      <Title level={5}>Verificado</Title>
      <Tag color={record?.is_verified ? "green" : "red"}>
        {record?.is_verified ? "Sim" : "Não"}
      </Tag>
    </Show>
  );
};

