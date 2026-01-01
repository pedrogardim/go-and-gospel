import { AuthPage } from "@refinedev/antd";

export const Login = () => {
  return (
    <AuthPage
      type="login"
      formProps={{
        initialValues: {
          email: "org1@example.com",
          password: "password123",
        },
      }}
    />
  );
};
