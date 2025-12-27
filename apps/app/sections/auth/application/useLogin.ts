import { useRouter } from "expo-router";
import { useMutation } from "react-query";

import { login } from "@/auth/interface/authApi";
import { useApi } from "@/common/context/ApiContext";
import { navigateToIntendedRoute } from "../utils/intendedRoute";

export const useLogin = () => {
  const router = useRouter();
  const { client } = useApi();

  const onSuccess = async () => {
    await navigateToIntendedRoute(router, "/(main)");
  };

  const loginMutation = useMutation(login(client), { onSuccess });

  return loginMutation;
};
