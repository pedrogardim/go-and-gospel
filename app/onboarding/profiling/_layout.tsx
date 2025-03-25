import { Stack, useRouter } from "expo-router";
import { useProfiling } from "@/profiling/hooks/useProfiling";
import { ProfilingProvider } from "@/profiling/context/ProfilingContext";
import { useUserStore } from "@/user/store/useUserStore";
import { useAuthStore } from "@/auth/store/useAuthStore";
import { User } from "@/user/domain/User";

export default function ProfilingLayout() {
  const router = useRouter();
  const { setUser } = useUserStore();
  const { session } = useAuthStore();

  const onSuccess = () => {
    const user: User = {
      id: session?.user?.id,
      email: session?.user?.email,
    };

    setUser(user);
    router.push("/(main)");
  };

  const { form, onSubmit } = useProfiling({ onSuccess });

  return (
    <ProfilingProvider form={form} onSubmit={onSubmit}>
      <Stack screenOptions={{ headerShown: false }} />
    </ProfilingProvider>
  );
}
