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
      <Title level={5}>ID Usuario</Title>
      <Text>{record?.user_id}</Text>

      <Title level={5}>Nombre Completo</Title>
      <Text>{record?.full_name}</Text>

      <Title level={5}>Fecha de Nacimiento</Title>
      <Text>{record?.birth_date || "N/A"}</Text>

      <Title level={5}>Género</Title>
      <Text>{record?.gender || "N/A"}</Text>

      <Title level={5}>Teléfono</Title>
      <Text>{record?.phone || "N/A"}</Text>

      <Title level={5}>Ciudad</Title>
      <Text>{record?.city || "N/A"}</Text>

      <Title level={5}>Estado</Title>
      <Text>{record?.state || "N/A"}</Text>

      <Title level={5}>Biografía</Title>
      <Text>{record?.bio || "N/A"}</Text>

      <Title level={5}>Verificado</Title>
      <Tag color={record?.is_verified ? "green" : "red"}>
        {record?.is_verified ? "Sí" : "No"}
      </Tag>
    </Show>
  );
};

