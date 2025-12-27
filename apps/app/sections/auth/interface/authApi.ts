import { ApiConnection } from "@/common/interface/api";

export const login =
  (client: ApiConnection["client"]) => async (data: { email: string; password: string }) => {
    const response = await client.auth.signInWithPassword(data);
    if (response.error) throw response.error;
    return response.data;
  };

export const sendOtpToEmail =
  (client: ApiConnection["client"]) => async (data: { email: string }) => {
    const response = await client.auth.signInWithOtp({
      email: data.email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: undefined, // Prevent magic link, force OTP code
      },
    });
    if (response.error) throw response.error;
    return response.data;
  };

export const verifyEmailOtp =
  (client: ApiConnection["client"]) => async (data: { email: string; token: string }) => {
    const response = await client.auth.verifyOtp({
      email: data.email,
      token: data.token,
      type: "email",
    });
    if (response.error) throw response.error;
    return response.data;
  };

export const signup =
  (client: ApiConnection["client"]) => async (data: { email: string; password: string }) => {
    const response = await client.auth.signUp(data);
    if (response.error) throw response.error;
    return response.data;
  };

export const logout = (client: ApiConnection["client"]) => async () => {
  const response = await client.auth.signOut();
  if (response.error) throw response.error;
  return response;
};
