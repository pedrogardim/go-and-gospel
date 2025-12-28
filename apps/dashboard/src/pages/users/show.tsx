import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Typography } from "antd";

const { Title, Text } = Typography;

export const UserShow = () => {
  const { queryResult } = useShow();
  const { data, isLoading } = queryResult;

  const record = data?.data;

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>ID</Title>
      <Text>{record?.id}</Text>

      <Title level={5}>Tipo de Usuario</Title>
      <Text>{record?.user_type}</Text>

      <Title level={5}>Creado</Title>
      <Text>{record?.created_at}</Text>

      <Title level={5}>Último Login</Title>
      <Text>{record?.last_login || "Nunca"}</Text>
    </Show>
  );
};

