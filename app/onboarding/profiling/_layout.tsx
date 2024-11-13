import { Stack, useRouter } from "expo-router";
import { useProfiling } from "@/profiling/hooks/useProfiling";
import { ProfilingProvider } from "@/profiling/context/ProfilingContext";

export default function ProfilingLayout() {
  const router = useRouter();

  const onSuccess = () => router.push("/(main)");

  const { form, onSubmit } = useProfiling({ onSuccess });

  return (
    <ProfilingProvider form={form} onSubmit={onSubmit}>
      <Stack screenOptions={{ headerShown: false }} />
    </ProfilingProvider>
  );
}
