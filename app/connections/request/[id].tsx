import { Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useQuery } from "react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button, Container, Input, Text } from "@/components";
import { useSendSubmission } from "@/connections/application/useSendSubmission";
import { submissionSchema, Submission } from "@/connections/domain/Submission";
import { useApi } from "@/common/context/ApiContext";

export default function MissionRequest() {
  const { id } = useLocalSearchParams();
  const { t } = useTranslation();
  const router = useRouter();
  const { repo } = useApi();
  const { control, handleSubmit } = useForm<Submission>({
    resolver: zodResolver(submissionSchema),
  });

  const { data: mission } = useQuery({
    queryKey: ["mission", id],
    queryFn: () => repo?.mission.getById(id as string, "*, user_profile(user_id, name, images)"),
  });

  const { sendSubmission } = useSendSubmission({
    mission,
    onError: (error: string) => Alert.alert(t(error)),
    onSuccess: () => router.push("/(main)/connections"),
  });

  return (
    <Container showBack>
      <Text className="font-bold text-3xl mb-4">
        {t("connections.submission.title", { name: mission?.title })}
      </Text>
      <Text className="font-bold text-neutral-500 mb-4">
        {t("connections.submission.text", {
          ministry: mission?.user_profile?.name,
        })}
      </Text>
      <Input type="textarea" control={control} name="message" />
      <Button label={t("action.send")} className="mt-auto" onPress={handleSubmit(sendSubmission)} />
    </Container>
  );
}
