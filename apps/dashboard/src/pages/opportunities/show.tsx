import { Show } from "@refinedev/antd";
import { useShow, useOne } from "@refinedev/core";
import { Typography, Tag } from "antd";
import { Link } from "react-router-dom";

const { Title, Text } = Typography;

export const OpportunityShow = () => {
  const { queryResult } = useShow();
  const { data, isLoading } = queryResult;

  const record = data?.data;

  const { data: organizationData } = useOne({
    resource: "profiles_organizations",
    id: record?.org_user_id || "",
    queryOptions: {
      enabled: !!record?.org_user_id,
    },
  });

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>ID</Title>
      <Text>{record?.id}</Text>

      <Title level={5}>Título</Title>
      <Text>{record?.title}</Text>

      <Title level={5}>Organização</Title>
      <Link to={`/organizations/show/${record?.org_user_id}`} style={{ color: "#1890ff" }}>
        {organizationData?.data?.org_name || record?.org_user_id}
      </Link>

      <Title level={5}>Descrição</Title>
      <Text>{record?.description}</Text>

      <Title level={5}>Localização</Title>
      <Text>{record?.location_address || "N/A"}</Text>

      <Title level={5}>Aprovado</Title>
      <Tag color={record?.approved ? "green" : "orange"}>
        {record?.approved ? "Sim" : "Pendente"}
      </Tag>

      <Title level={5}>Ativo</Title>
      <Tag color={record?.active ? "blue" : "red"}>
        {record?.active ? "Sim" : "Não"}
      </Tag>
    </Show>
  );
};

