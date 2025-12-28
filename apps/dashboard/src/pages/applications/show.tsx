import { Show } from "@refinedev/antd";
import { useShow, useOne } from "@refinedev/core";
import { Typography, Tag } from "antd";
import { Link } from "react-router-dom";

const { Title, Text } = Typography;

export const ApplicationShow = () => {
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

  const { data: opportunityData } = useOne({
    resource: "opportunities",
    id: record?.opportunity_id || "",
    queryOptions: {
      enabled: !!record?.opportunity_id,
    },
  });

  const statusColors: Record<string, string> = {
    pending: "orange",
    approved: "green",
    denied: "red",
  };

  const statusLabels: Record<string, string> = {
    pending: "Pendiente",
    approved: "Aprobado",
    denied: "Denegado",
  };

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>ID</Title>
      <Text>{record?.id}</Text>

      <Title level={5}>Voluntario</Title>
      <Link to={`/volunteers/show/${record?.user_id}`} style={{ color: "#1890ff" }}>
        {volunteerData?.data?.full_name || record?.user_id}
      </Link>

      <Title level={5}>Oportunidad</Title>
      <Link to={`/opportunities/show/${record?.opportunity_id}`} style={{ color: "#1890ff" }}>
        {opportunityData?.data?.title || record?.opportunity_id}
      </Link>

      <Title level={5}>Estado</Title>
      <Tag color={statusColors[record?.status] || "default"}>
        {statusLabels[record?.status] || record?.status}
      </Tag>

      <Title level={5}>Mensaje de Aplicación</Title>
      <Text>{record?.application_message || "N/A"}</Text>

      <Title level={5}>Fecha de Aplicación</Title>
      <Text>{record?.applied_at || "N/A"}</Text>
    </Show>
  );
};
