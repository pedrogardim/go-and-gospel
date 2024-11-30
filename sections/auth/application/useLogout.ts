import { useRouter } from "expo-router";
import { useMutation } from "react-query";

import { useApi } from "@/common/context/ApiContext";
import { logout } from "@/auth/interface/authApi";

export const useLogout = () => {
  const router = useRouter();
  const { client } = useApi();

  const onSuccess = async () => {
    router.push("/onboarding/welcome");
  };

  const logoutMutation = useMutation(logout(client), { onSuccess });

  return logoutMutation.mutate;
};
