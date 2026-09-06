import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

import { useAuthInit } from "@/auth/hooks/useAuthInit";
import { ApiConnection, initializeApiConnection } from "@/interface/api";
import { useUserStore } from "@/user/store/useUserStore";
import { User } from "@/user/domain/User";
import { useRegisterPushToken } from "@/notifications/application/useRegisterPushToken";

const ApiContext = createContext({} as ApiConnection);

export const useApi = () => useContext(ApiContext);

export const ApiClientProvider = ({ children }: { children: React.ReactElement }) => {
  const [apiConnection, setApiConnection] = useState({} as ApiConnection);
  const { setUser } = useUserStore();

  const init = useCallback(async () => {
    const connection = initializeApiConnection();
    const { data } = await connection.client.auth.getUser();
    const user: User = {
      id: data.user?.id,
      email: data.user?.email,
    };
    setUser(user);
    setApiConnection(connection);
  }, [setUser]);

  useEffect(() => {
    init();
  }, [init]);

  useAuthInit(apiConnection);
  useRegisterPushToken();

  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => apiConnection, [apiConnection]);

  return <ApiContext.Provider value={contextValue}>{children}</ApiContext.Provider>;
};
