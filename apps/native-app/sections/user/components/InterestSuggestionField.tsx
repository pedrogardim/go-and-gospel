import { useState } from "react";
import { View, TouchableOpacity, Alert } from "react-native";
import { useTranslation } from "react-i18next";
import { Button, Input, Text } from "@/components";
import { useForm } from "react-hook-form";
import { useSuggestInterest } from "@/user/application/useSuggestInterest";
import { useUserStore } from "@/user/store/useUserStore";
import { useRouter } from "expo-router";
import clsx from "clsx";

type SuggestionForm = {
  suggested_name: string;
};

type InterestSuggestionFieldProps = {
  className?: string;
};

export const InterestSuggestionField = ({ className }: InterestSuggestionFieldProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const [open, setOpen] = useState(false);
  const { suggest, isLoading, success, resetFeedback } = useSuggestInterest();
  const form = useForm<SuggestionForm>({
    defaultValues: { suggested_name: "" },
  });

  const handleOpen = () => {
    if (!user?.id) {
      Alert.alert(
        t("interestSuggestion.loginRequiredTitle"),
        t("interestSuggestion.loginRequiredText")
      );
      router.push("/onboarding/auth/login");
      return;
    }
    resetFeedback();
    setOpen(true);
  };

  const handleSubmit = form.handleSubmit(async ({ suggested_name }) => {
    const trimmed = suggested_name?.trim();
    if (!trimmed) {
      form.setError("suggested_name", {
        message: t("interestSuggestion.errorRequired"),
      });
      return;
    }
    if (trimmed.length < 3) {
      form.setError("suggested_name", {
        message: t("interestSuggestion.errorMin"),
      });
      return;
    }

    try {
      await suggest(trimmed);
      form.reset({ suggested_name: "" });
    } catch {
      Alert.alert(t("interestSuggestion.errorTitle"), t("interestSuggestion.errorText"));
    }
  });

  return (
    <View className={clsx(className)}>
      {!open ? (
        <TouchableOpacity
          onPress={handleOpen}
          className="self-start py-2 px-3 rounded-full border border-dashed border-neutral-400"
          accessibilityRole="button"
        >
          <Text className="text-sm text-neutral-600">
            {t("interestSuggestion.otherLabel")}
          </Text>
        </TouchableOpacity>
      ) : (
        <View className="gap-y-2 p-3 rounded-xl border border-neutral-200 bg-neutral-50">
          <Text className="text-sm font-medium text-neutral-800">
            {t("interestSuggestion.title")}
          </Text>
          <Text className="text-xs text-neutral-500 mb-1">
            {t("interestSuggestion.helper")}
          </Text>
          <Input
            name="suggested_name"
            control={form.control}
            placeholder={t("interestSuggestion.placeholder")}
            maxLength={100}
          />
          {success ? (
            <Text className="text-sm text-green-700">{t("interestSuggestion.success")}</Text>
          ) : null}
          <View className="flex-row gap-2 mt-1">
            <Button
              label={t("action.cancel")}
              variant="secondary"
              className="flex-1"
              onPress={() => {
                setOpen(false);
                resetFeedback();
                form.reset({ suggested_name: "" });
              }}
            />
            <Button
              label={t("interestSuggestion.submit")}
              className="flex-1"
              onPress={handleSubmit}
              disabled={isLoading}
            />
          </View>
        </View>
      )}
    </View>
  );
};

export default InterestSuggestionField;
