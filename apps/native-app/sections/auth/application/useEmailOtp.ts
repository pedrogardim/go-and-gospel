import { useMutation } from "react-query";
import { useRouter } from "expo-router";

import { sendOtpToEmail, verifyEmailOtp } from "@/auth/interface/authApi";
import { useApi } from "@/common/context/ApiContext";

export const useSendOtp = () => {
  const { client } = useApi();

  return useMutation(sendOtpToEmail(client));
};

import { navigateToIntendedRoute } from "../utils/intendedRoute";

export const useVerifyOtp = () => {
  const router = useRouter();
  const { client } = useApi();

  const onSuccess = async () => {
    await navigateToIntendedRoute(router, "/(main)");
  };

  return useMutation(verifyEmailOtp(client), { onSuccess });
};
