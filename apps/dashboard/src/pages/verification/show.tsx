import { Show } from "@refinedev/antd";
import { useShow } from "@refinedev/core";
import { Typography } from "antd";

const { Title, Text } = Typography;

export const VerificationShow = () => {
  const { queryResult } = useShow();
  const { data, isLoading } = queryResult;

  const record = data?.data;

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>ID</Title>
      <Text>{record?.id}</Text>

      <Title level={5}>Código</Title>
      <Text>{record?.code}</Text>

      <Title level={5}>Descripción</Title>
      <Text>{record?.description || "N/A"}</Text>

      <Title level={5}>Creado por</Title>
      <Text>{record?.created_by_user_id || "N/A"}</Text>

      <Title level={5}>Límite de Uso</Title>
      <Text>{record?.usage_limit || "Ilimitado"}</Text>

      <Title level={5}>Creado</Title>
      <Text>{record?.created_at}</Text>
    </Show>
  );
};

