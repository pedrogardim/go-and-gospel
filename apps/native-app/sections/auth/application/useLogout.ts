import { useRouter } from "expo-router";
import { useMutation } from "react-query";

import { useApi } from "@/common/context/ApiContext";
import { logout } from "@/auth/interface/authApi";
import { useUserStore } from "@/user/store/useUserStore";

export const useLogout = () => {
  const router = useRouter();
  const { client } = useApi();
  const { setUser } = useUserStore();

  const onSuccess = async () => {
    setUser({});
    router.replace("/onboarding/welcome");
  };

  const logoutMutation = useMutation(logout(client), { onSuccess });

  return logoutMutation.mutate;
};
