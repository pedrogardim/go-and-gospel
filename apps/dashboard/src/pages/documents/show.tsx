import { Show } from "@refinedev/antd";
import { useShow, useOne } from "@refinedev/core";
import { Typography } from "antd";
import { Link } from "react-router-dom";

const { Title, Text } = Typography;

export const DocumentShow = () => {
  const { queryResult } = useShow();
  const { data, isLoading } = queryResult;

  const record = data?.data;

  const { data: volunteerData } = useOne({
    resource: "profiles_volunteers",
    id: record?.user_id || "",
    queryOptions: {
      enabled: !!record?.user_id,
    },
  });

  const { data: organizationData } = useOne({
    resource: "profiles_organizations",
    id: record?.user_id || "",
    queryOptions: {
      enabled: !!record?.user_id && !volunteerData?.data,
    },
  });

  const getUserName = () => {
    return volunteerData?.data?.full_name || organizationData?.data?.org_name || record?.user_id;
  };

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>ID</Title>
      <Text>{record?.id}</Text>

      <Title level={5}>Usuário</Title>
      <Link to={`/users/show/${record?.user_id}`} style={{ color: "#1890ff" }}>
        {getUserName()}
      </Link>

      <Title level={5}>Tipo</Title>
      <Text>{record?.type}</Text>

      <Title level={5}>URL do Arquivo</Title>
      <Text>{record?.file_url}</Text>

      <Title level={5}>Enviado</Title>
      <Text>{record?.uploaded_at}</Text>
    </Show>
  );
};

