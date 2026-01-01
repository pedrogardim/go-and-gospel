import { Show } from "@refinedev/antd";
import { useShow, useOne } from "@refinedev/core";
import { Typography } from "antd";
import { Link } from "react-router-dom";

const { Title, Text } = Typography;

export const MessageShow = () => {
  const { queryResult } = useShow();
  const { data, isLoading } = queryResult;

  const record = data?.data;

  const { data: senderVolunteerData } = useOne({
    resource: "profiles_volunteers",
    id: record?.sender_id || "",
    queryOptions: {
      enabled: !!record?.sender_id,
    },
  });

  const { data: senderOrgData } = useOne({
    resource: "profiles_organizations",
    id: record?.sender_id || "",
    queryOptions: {
      enabled: !!record?.sender_id,
    },
  });

  const { data: receiverVolunteerData } = useOne({
    resource: "profiles_volunteers",
    id: record?.receiver_id || "",
    queryOptions: {
      enabled: !!record?.receiver_id,
    },
  });

  const { data: receiverOrgData } = useOne({
    resource: "profiles_organizations",
    id: record?.receiver_id || "",
    queryOptions: {
      enabled: !!record?.receiver_id,
    },
  });

  const { data: applicationData } = useOne({
    resource: "applications",
    id: record?.application_id || "",
    queryOptions: {
      enabled: !!record?.application_id,
    },
  });

  const getSenderName = () => {
    return senderVolunteerData?.data?.full_name || senderOrgData?.data?.org_name || record?.sender_id;
  };

  const getReceiverName = () => {
    return receiverVolunteerData?.data?.full_name || receiverOrgData?.data?.org_name || record?.receiver_id;
  };

  return (
    <Show isLoading={isLoading}>
      <Title level={5}>ID</Title>
      <Text>{record?.id}</Text>

      <Title level={5}>Remetente</Title>
      <Link to={`/users/show/${record?.sender_id}`} style={{ color: "#1890ff" }}>
        {getSenderName()}
      </Link>

      <Title level={5}>Destinatário</Title>
      <Link to={`/users/show/${record?.receiver_id}`} style={{ color: "#1890ff" }}>
        {getReceiverName()}
      </Link>

      <Title level={5}>Candidatura</Title>
      {record?.application_id ? (
        <Link to={`/applications/show/${record?.application_id}`} style={{ color: "#1890ff" }}>
          {applicationData?.data?.id || record?.application_id}
        </Link>
      ) : (
        <Text>N/A</Text>
      )}

      <Title level={5}>Conteúdo</Title>
      <Text>{record?.content}</Text>

      <Title level={5}>Enviado</Title>
      <Text>{record?.sent_at}</Text>

      <Title level={5}>Lido</Title>
      <Text>{record?.read_at || "Não lido"}</Text>
    </Show>
  );
};

