import { Refine, Authenticated } from "@refinedev/core";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import {
  ErrorComponent,
  ThemedLayoutV2,
  RefineThemes,
  notificationProvider,
  ThemedSiderV2,
  ThemedHeaderV2,
} from "@refinedev/antd";
import { dataProvider, liveProvider } from "./providers/supabase";
import { authProvider } from "./providers/supabase";
import routerBindings, {
  DocumentTitleHandler,
  NavigateToResource,
  UnsavedChangesNotifier,
} from "@refinedev/react-router-v6";
import { BrowserRouter, Routes, Route, Outlet, Navigate } from "react-router-dom";
import { ConfigProvider, App as AntdApp } from "antd";
import { Login } from "./pages/login";
import { UserList } from "./pages/users/list";
import { UserCreate } from "./pages/users/create";
import { UserEdit } from "./pages/users/edit";
import { UserShow } from "./pages/users/show";
import { VolunteerList } from "./pages/volunteers/list";
import { VolunteerCreate } from "./pages/volunteers/create";
import { VolunteerEdit } from "./pages/volunteers/edit";
import { VolunteerShow } from "./pages/volunteers/show";
import { OrganizationList } from "./pages/organizations/list";
import { OrganizationCreate } from "./pages/organizations/create";
import { OrganizationEdit } from "./pages/organizations/edit";
import { OrganizationShow } from "./pages/organizations/show";
import { OpportunityList } from "./pages/opportunities/list";
import { OpportunityCreate } from "./pages/opportunities/create";
import { OpportunityEdit } from "./pages/opportunities/edit";
import { OpportunityShow } from "./pages/opportunities/show";
import { ApplicationList } from "./pages/applications/list";
import { ApplicationCreate } from "./pages/applications/create";
import { ApplicationEdit } from "./pages/applications/edit";
import { ApplicationShow } from "./pages/applications/show";
import { MessageList } from "./pages/messages/list";
import { MessageShow } from "./pages/messages/show";
import { DocumentList } from "./pages/documents/list";
import { DocumentCreate } from "./pages/documents/create";
import { DocumentShow } from "./pages/documents/show";
import { SkillList } from "./pages/skills/list";
import { SkillCreate } from "./pages/skills/create";
import { SkillEdit } from "./pages/skills/edit";
import { AreaList } from "./pages/areas/list";
import { AreaCreate } from "./pages/areas/create";
import { AreaEdit } from "./pages/areas/edit";
import { VerificationList } from "./pages/verification/list";
import { VerificationCreate } from "./pages/verification/create";
import { VerificationShow } from "./pages/verification/show";
import { InterestSuggestionList } from "./pages/interest-suggestions/list";
import { InterestSuggestionEdit } from "./pages/interest-suggestions/edit";
import { InterestSuggestionShow } from "./pages/interest-suggestions/show";
import { Dashboard } from "./pages/dashboard";
import "@refinedev/antd/dist/reset.css";

function App() {
  return (
    <BrowserRouter>
      <RefineKbarProvider>
        <ConfigProvider theme={RefineThemes.Blue}>
          <AntdApp>
            <Refine
              dataProvider={dataProvider}
              liveProvider={liveProvider}
              authProvider={authProvider}
              routerProvider={routerBindings}
              notificationProvider={notificationProvider}
              resources={[
                {
                  name: "dashboard",
                  list: "/dashboard",
                  meta: {
                    label: "Painel",
                    icon: "📊",
                  },
                },
                {
                  name: "users",
                  list: "/users",
                  create: "/users/create",
                  edit: "/users/edit/:id",
                  show: "/users/show/:id",
                  meta: {
                    label: "Usuários",
                    icon: "👥",
                  },
                },
                {
                  name: "profiles_volunteers",
                  list: "/volunteers",
                  create: "/volunteers/create",
                  edit: "/volunteers/edit/:id",
                  show: "/volunteers/show/:id",
                  meta: {
                    label: "Voluntários",
                    icon: "🙋",
                  },
                },
                {
                  name: "profiles_organizations",
                  list: "/organizations",
                  create: "/organizations/create",
                  edit: "/organizations/edit/:id",
                  show: "/organizations/show/:id",
                  meta: {
                    label: "Organizações",
                    icon: "🏢",
                  },
                },
                {
                  name: "opportunities",
                  list: "/opportunities",
                  create: "/opportunities/create",
                  edit: "/opportunities/edit/:id",
                  show: "/opportunities/show/:id",
                  meta: {
                    label: "Oportunidades",
                    icon: "🎯",
                  },
                },
                {
                  name: "applications",
                  list: "/applications",
                  create: "/applications/create",
                  edit: "/applications/edit/:id",
                  show: "/applications/show/:id",
                  meta: {
                    label: "Candidaturas",
                    icon: "📝",
                  },
                },
                {
                  name: "messages",
                  list: "/messages",
                  show: "/messages/show/:id",
                  meta: {
                    label: "Mensagens",
                    icon: "💬",
                  },
                },
                {
                  name: "documents",
                  list: "/documents",
                  create: "/documents/create",
                  show: "/documents/show/:id",
                  meta: {
                    label: "Documentos",
                    icon: "📄",
                  },
                },
                {
                  name: "volunteer_skills",
                  list: "/skills",
                  create: "/skills/create",
                  edit: "/skills/edit/:id",
                  meta: {
                    label: "Habilidades",
                    icon: "🛠️",
                  },
                },
                {
                  name: "interest_suggestions",
                  list: "/interest-suggestions",
                  edit: "/interest-suggestions/edit/:id",
                  show: "/interest-suggestions/show/:id",
                  meta: {
                    label: "Sugestões de Interesses",
                    icon: "💡",
                  },
                },
                {
                  name: "organization_areas",
                  list: "/areas",
                  create: "/areas/create",
                  edit: "/areas/edit/:id",
                  meta: {
                    label: "Áreas",
                    icon: "📍",
                  },
                },
                {
                  name: "verification_code",
                  list: "/verification",
                  create: "/verification/create",
                  show: "/verification/show/:id",
                  meta: {
                    label: "Códigos de Verificação",
                    icon: "🔐",
                  },
                },
              ]}
              options={{
                syncWithLocation: true,
                warnWhenUnsavedChanges: true,
                useNewQueryKeys: true,
                projectId: "gogospel-dashboard",
              }}
            >
              <Routes>
                <Route
                  element={
                    <Authenticated
                      key="authenticated-layout"
                      fallback={<Navigate to="/login" replace />}
                    >
                      <ThemedLayoutV2
                        Header={() => <ThemedHeaderV2 />}
                        Sider={() => <ThemedSiderV2 />}
                      >
                        <Outlet />
                      </ThemedLayoutV2>
                    </Authenticated>
                  }
                >
                  <Route index element={<NavigateToResource resource="dashboard" />} />
                  <Route path="/dashboard">
                    <Route index element={<Dashboard />} />
                  </Route>
                  <Route path="/users">
                    <Route index element={<UserList />} />
                    <Route path="create" element={<UserCreate />} />
                    <Route path="edit/:id" element={<UserEdit />} />
                    <Route path="show/:id" element={<UserShow />} />
                  </Route>
                  <Route path="/volunteers">
                    <Route index element={<VolunteerList />} />
                    <Route path="create" element={<VolunteerCreate />} />
                    <Route path="edit/:id" element={<VolunteerEdit />} />
                    <Route path="show/:id" element={<VolunteerShow />} />
                  </Route>
                  <Route path="/organizations">
                    <Route index element={<OrganizationList />} />
                    <Route path="create" element={<OrganizationCreate />} />
                    <Route path="edit/:id" element={<OrganizationEdit />} />
                    <Route path="show/:id" element={<OrganizationShow />} />
                  </Route>
                  <Route path="/opportunities">
                    <Route index element={<OpportunityList />} />
                    <Route path="create" element={<OpportunityCreate />} />
                    <Route path="edit/:id" element={<OpportunityEdit />} />
                    <Route path="show/:id" element={<OpportunityShow />} />
                  </Route>
                  <Route path="/applications">
                    <Route index element={<ApplicationList />} />
                    <Route path="create" element={<ApplicationCreate />} />
                    <Route path="edit/:id" element={<ApplicationEdit />} />
                    <Route path="show/:id" element={<ApplicationShow />} />
                  </Route>
                  <Route path="/messages">
                    <Route index element={<MessageList />} />
                    <Route path="show/:id" element={<MessageShow />} />
                  </Route>
                  <Route path="/documents">
                    <Route index element={<DocumentList />} />
                    <Route path="create" element={<DocumentCreate />} />
                    <Route path="show/:id" element={<DocumentShow />} />
                  </Route>
                  <Route path="/skills">
                    <Route index element={<SkillList />} />
                    <Route path="create" element={<SkillCreate />} />
                    <Route path="edit/:id" element={<SkillEdit />} />
                  </Route>
                  <Route path="/interest-suggestions">
                    <Route index element={<InterestSuggestionList />} />
                    <Route path="edit/:id" element={<InterestSuggestionEdit />} />
                    <Route path="show/:id" element={<InterestSuggestionShow />} />
                  </Route>
                  <Route path="/areas">
                    <Route index element={<AreaList />} />
                    <Route path="create" element={<AreaCreate />} />
                    <Route path="edit/:id" element={<AreaEdit />} />
                  </Route>
                  <Route path="/verification">
                    <Route index element={<VerificationList />} />
                    <Route path="create" element={<VerificationCreate />} />
                    <Route path="show/:id" element={<VerificationShow />} />
                  </Route>
                  <Route path="*" element={<ErrorComponent />} />
                </Route>
                <Route path="/login" element={<Login />} />
              </Routes>
              <RefineKbar />
              <UnsavedChangesNotifier />
              <DocumentTitleHandler />
            </Refine>
          </AntdApp>
        </ConfigProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

export default App;
