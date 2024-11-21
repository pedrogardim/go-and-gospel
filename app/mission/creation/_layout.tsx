import { useMissionCreation } from "@/mission/application/useMissionCreation";
import { MissionCreationProvider } from "@/mission/context/MissionCreationContext";
import { Stack, useRouter } from "expo-router";

export default function MissionCreationLayout() {
  const router = useRouter();
  const { form, onSubmit } = useMissionCreation({
    onSuccess: () => router.push("/(main)/missions"),
  });

  return (
    <MissionCreationProvider form={form} onSubmit={onSubmit}>
      <Stack screenOptions={{ headerShown: false }} />
    </MissionCreationProvider>
  );
}
