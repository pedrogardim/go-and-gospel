import { useMemo } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "react-query";

import { Button, Container, Input, Text, UserPhoto } from "@/components";
import { useSendFeedback } from "@/feedback/application/useSendFeedback";
import { useUserStore } from "@/user/store/useUserStore";
import { useLocalSearchParams } from "expo-router";
import { Connection } from "@/connections/domain/Connection";

export default function AddFeedback() {
  const id = parseInt(useLocalSearchParams().id as string);
  const { t } = useTranslation();
  const { user } = useUserStore();
  const { form, onSubmit } = useSendFeedback(id);
  const queryClient = useQueryClient();

  const connection = useMemo(() => {
    const connections = queryClient.getQueryData<Connection[]>(["connections", user.id]);
    if (!connections) return;
    return connections.find((connection) => connection.id === id);
  }, [queryClient, user?.id]);

  const targetUser = useMemo(() => {
    if (!connection) return;
    return user.id === connection.user1_id ? connection.user2 : connection.user1;
  }, [connection, user?.id]);

  return (
    <Container showBack scroll>
      <Text className="font-bold text-3xl mb-4">{t("feedback.creation.title")}</Text>
      <View className="h-40">
        <UserPhoto
          source={{ uri: connection?.user1?.images[0] }}
          className="h-20 w-20 mb-4 mx-auto shadow-md left-5"
        />
        <UserPhoto
          source={{ uri: connection?.user2?.images[0] }}
          className="h-20 w-20 mb-4 mx-auto shadow-md -top-10 right-5"
        />
      </View>
      <Text className="font-bold mb-4">
        {t("feedback.creation.text", { name: targetUser?.name || "" })}
      </Text>
      <Input
        name="title"
        control={form.control}
        label={t("feedback.creation.fields.title")}
        placeholder={t("feedback.creation.placeholder.title")}
        className="mb-4"
      />
      <Input
        name="description"
        control={form.control}
        label={t("feedback.creation.fields.description")}
        placeholder={t("feedback.creation.placeholder.description")}
        type="textarea"
      />
      <Button className="mt-8" label={t("action.next")} onPress={onSubmit} />
    </Container>
  );
}
