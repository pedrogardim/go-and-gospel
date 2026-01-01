import { QueryClientProvider } from "react-query";
import { Stack } from "expo-router";
import { ActionSheetProvider } from "@expo/react-native-action-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "react-native-reanimated";
import "../global.css";

import "@/utils/axios";
import "@/utils/i18n";
import "@/utils/nativewind";

import useAppSetup from "@/common/hooks/setup/useAppSetup";
import { queryClient } from "@/interface/queryClient";
import { ModalProvider } from "@/auth/context/ModalContext";
import { ApiClientProvider } from "@/common/context/ApiContext";
import { DevUserSwitcher } from "@/common/components";

export default function RootLayout() {
  const { loaded } = useAppSetup();
  if (!loaded) return null;

  return (
    <ApiClientProvider>
      <GestureHandlerRootView>
        <ActionSheetProvider>
          <ModalProvider>
            <QueryClientProvider client={queryClient}>
              <Stack screenOptions={{ headerShown: false }} />
              <DevUserSwitcher />
            </QueryClientProvider>
          </ModalProvider>
        </ActionSheetProvider>
      </GestureHandlerRootView>
    </ApiClientProvider>
  );
}
