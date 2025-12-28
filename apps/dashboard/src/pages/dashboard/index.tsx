import { useList } from "@refinedev/core";
import { Card, Row, Col, Statistic, Typography } from "antd";
import {
  UserOutlined,
  TeamOutlined,
  BankOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const { Title } = Typography;

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

export const Dashboard = () => {
  const { data: usersData } = useList({
    resource: "users",
  });

  const { data: volunteersData } = useList({
    resource: "profiles_volunteers",
  });

  const { data: organizationsData } = useList({
    resource: "profiles_organizations",
  });

  const { data: opportunitiesData } = useList({
    resource: "opportunities",
  });

  const { data: applicationsData } = useList({
    resource: "applications",
  });

  const totalUsers = usersData?.total || 0;
  const totalVolunteers = volunteersData?.total || 0;
  const totalOrganizations = organizationsData?.total || 0;
  const totalOpportunities = opportunitiesData?.total || 0;
  const totalApplications = applicationsData?.total || 0;

  const approvedOpportunities =
    opportunitiesData?.data?.filter((opp: any) => opp.approved)?.length || 0;
  const activeOpportunities =
    opportunitiesData?.data?.filter((opp: any) => opp.active)?.length || 0;
  const pendingOpportunities = totalOpportunities - approvedOpportunities;

  const pendingApplications =
    applicationsData?.data?.filter((app: any) => app.status === "pending")
      ?.length || 0;
  const approvedApplications =
    applicationsData?.data?.filter((app: any) => app.status === "approved")
      ?.length || 0;
  const deniedApplications =
    applicationsData?.data?.filter((app: any) => app.status === "denied")
      ?.length || 0;

  const userTypeData = [
    { name: "Voluntarios", value: totalVolunteers },
    { name: "Organizaciones", value: totalOrganizations },
  ];

  const opportunityStatusData = [
    { name: "Aprobadas", value: approvedOpportunities },
    { name: "Pendientes", value: pendingOpportunities },
    { name: "Activas", value: activeOpportunities },
  ];

  const applicationStatusData = [
    { name: "Pendientes", value: pendingApplications },
    { name: "Aprobadas", value: approvedApplications },
    { name: "Denegadas", value: deniedApplications },
  ];

  const monthlyData = [
    { month: "Ene", usuarios: 10, oportunidades: 5 },
    { month: "Feb", usuarios: 20, oportunidades: 8 },
    { month: "Mar", usuarios: 30, oportunidades: 12 },
    { month: "Abr", usuarios: 40, oportunidades: 15 },
    { month: "May", usuarios: 50, oportunidades: 18 },
    { month: "Jun", usuarios: 60, oportunidades: 20 },
  ];

  return (
    <div style={{ padding: "24px" }}>
      <Title level={2}>Dashboard</Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Usuarios"
              value={totalUsers}
              prefix={<UserOutlined />}
              valueStyle={{ color: "#3f8600" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Voluntarios"
              value={totalVolunteers}
              prefix={<TeamOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Organizaciones"
              value={totalOrganizations}
              prefix={<BankOutlined />}
              valueStyle={{ color: "#722ed1" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Oportunidades"
              value={totalOpportunities}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: "#fa8c16" }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Aplicaciones Totales"
              value={totalApplications}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Oportunidades Aprobadas"
              value={approvedOpportunities}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title="Aplicaciones Pendientes"
              value={pendingApplications}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: "#faad14" }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Distribución de Usuarios por Tipo">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={userTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {userTypeData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Estado de Oportunidades">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={opportunityStatusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Estado de Aplicaciones">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={applicationStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {applicationStatusData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Crecimiento Mensual">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="usuarios"
                  stroke="#8884d8"
                  name="Usuarios"
                />
                <Line
                  type="monotone"
                  dataKey="oportunidades"
                  stroke="#82ca9d"
                  name="Oportunidades"
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

