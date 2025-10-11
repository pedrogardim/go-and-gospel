import { useMutation } from "react-query";
import { useRouter } from "expo-router";

import { sendOtpToEmail, verifyEmailOtp } from "@/auth/interface/authApi";
import { useApi } from "@/common/context/ApiContext";

export const useSendOtp = () => {
  const { client } = useApi();

  return useMutation(sendOtpToEmail(client));
};

export const useVerifyOtp = () => {
  const router = useRouter();
  const { client } = useApi();

  const onSuccess = async () => {
    router.push("/(main)");
  };

  return useMutation(verifyEmailOtp(client), { onSuccess });
};
