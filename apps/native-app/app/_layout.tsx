import React from "react";
import { LogBox, Platform, View } from "react-native";
import { Text } from "@/components";
import { QueryClientProvider } from "react-query";
import { Stack } from "expo-router";
import { ActionSheetProvider } from "@expo/react-native-action-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { configureReanimatedLogger, ReanimatedLogLevel } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import "react-native-reanimated";
import "../global.css";

// Suppress navigation context errors in modals/portals (BottomSheetModal)
// This is a known issue when modals are rendered in Portals outside the NavigationContainer
// The error occurs when NativeWind (CssInterop) tries to access navigation context
if (__DEV__) {
  LogBox.ignoreLogs([
    /Couldn't find a navigation context/,
    /NavigationContainer/,
    /navigation context/,
  ]);
  
  // Also suppress errors (not just logs)
  const originalError = console.error;
  console.error = (...args: any[]) => {
    const message = args[0]?.toString() || '';
    if (message.includes('navigation context') || message.includes('NavigationContainer')) {
      return; // Suppress navigation context errors
    }
    originalError.apply(console, args);
  };
}

// Configure Reanimated to suppress warnings from third-party libraries (like @gorhom/bottom-sheet)
// These warnings are harmless but noisy - they occur when libraries access shared values during render
if (__DEV__) {
  configureReanimatedLogger({
    strict: false, // Disable strict mode warnings
    level: ReanimatedLogLevel.warn, // Only show actual errors, not warnings
  });
}

import "@/utils/axios";
import "@/utils/i18n";
import "@/utils/nativewind";
import "@/common/utils/webAlert";

import useAppSetup from "@/common/hooks/setup/useAppSetup";
import { queryClient } from "@/interface/queryClient";
import { ModalProvider } from "@/auth/context/ModalContext";
import { ApiClientProvider } from "@/common/context/ApiContext";
import { DevUserSwitcher } from "@/common/components";
import WebHeader from "@/home/components/WebHeader";

// Error boundary component for WebHeader
class WebHeaderErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("WebHeader error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // Return a minimal header on error instead of crashing
      return (
        <View className="bg-white px-5 py-3 border-b border-neutral-100">
          <Text className="text-lg font-bold text-primary">Go&Gospel</Text>
        </View>
      );
    }

    return this.props.children;
  }
}

function PersistentHeader() {
  const { top } = useSafeAreaInsets();

  if (Platform.OS !== "web") return null;

  return (
    <View className="bg-white" style={{ paddingTop: top }}>
      <WebHeaderErrorBoundary>
        <WebHeader />
      </WebHeaderErrorBoundary>
    </View>
  );
}

export default function RootLayout() {
  const { loaded } = useAppSetup();
  if (!loaded) return null;

  return (
    <ApiClientProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <QueryClientProvider client={queryClient}>
          <ActionSheetProvider>
            <>
              <ModalProvider>
                <View style={{ flex: 1 }}>
                  <PersistentHeader />
                  <Stack screenOptions={{ headerShown: false }} />
                </View>
              </ModalProvider>
              <DevUserSwitcher />
            </>
          </ActionSheetProvider>
        </QueryClientProvider>
      </GestureHandlerRootView>
    </ApiClientProvider>
  );
}
