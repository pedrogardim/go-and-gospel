import { Alert, View } from "react-native";
import { SubmitHandler, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";

import { Button, Input, Text } from "@/components";
import { useResetPasswordRequest } from "../../../shared/auth/application/useResetPassword";
import {
  resetPasswordRequestSchema,
  ResetPassowordRequestFields,
} from "@/auth/domain/ResetPassword";

export const ResetPasswordForm = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const {
    sendResetEmailMutation: { mutate: sendResetEmail, error },
  } = useResetPasswordRequest({
    onSuccess: () => {
      Alert.alert(t("auth.resetPassword.emailSent"), t("auth.resetPassword.loginAgain"));
      router.push("./login");
    },
  });

  const { control, handleSubmit } = useForm<ResetPassowordRequestFields>({
    resolver: zodResolver(resetPasswordRequestSchema),
  });

  const onSubmit: SubmitHandler<ResetPassowordRequestFields> = (data) => sendResetEmail(data);

  return (
    <View className="gap-y-6">
      <Text className="font-bold text-neutral-500">{t("auth.resetPassword.enterEmail")}</Text>
      <Input
        label={t("auth.fields.email")}
        name="email"
        inputMode="email"
        autoCapitalize="none"
        control={control}
        error={!!error}
      />
      {!!error && <Text className="text-red-500 my-4">{error.message || t("error.unknown")}</Text>}
      <Button className="mt-3" label={t("action.next")} onPress={handleSubmit(onSubmit)} />
    </View>
  );
};

export default ResetPasswordForm;
