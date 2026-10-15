import { ActivityIndicator, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Button, Input, TagCloud, Text } from "@/components";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { useMemo } from "react";
import { UseFormReturn } from "react-hook-form";
import { OpportunityCreationForm } from "@/opportunity/domain/OpportunityCreationForm";

interface BasicInfoStepProps {
  form: UseFormReturn<OpportunityCreationForm>;
  onNext?: () => void;
}

export const BasicInfoStep = ({ form, onNext }: BasicInfoStepProps) => {
  const { t } = useTranslation();
  const { skills, isLoading: skillsLoading } = useVolunteerSkills();

  const skillOptions = useMemo(
    () =>
      skills.map((skill) => ({
        value: skill.id,
        label: skill.skill_name,
        icon: skill.icon,
        color: skill.color as any,
      })),
    [skills]
  );

  return (
    <View className="flex-1">
      <Text className="font-bold text-3xl mb-4">{t("opportunity.creation.titles.basicInfo")}</Text>
      <Text className="text-neutral-500 mb-6">{t("opportunity.creation.helper.basicInfo")}</Text>

      <Input
        name="title"
        control={form.control}
        label={t("opportunity.creation.fields.title")}
        placeholder={t("opportunity.creation.placeholders.title")}
        className="mb-4"
      />

      {skillsLoading ? (
        <View className="py-4">
          <ActivityIndicator size="small" />
          <Text className="text-neutral-500 text-center mt-2">
            {t("common.loading", "Loading...")}
          </Text>
        </View>
      ) : (
        <TagCloud
          name="requirements"
          control={form.control}
          options={skillOptions}
          max={3}
          label={t("opportunity.creation.fields.ministryType")}
          className="mb-6"
        />
      )}

      <Button
        testID="opportunity-next"
        label={t("action.next")}
        onPress={async () => {
          const isValid = await form.trigger(["title", "requirements"]);
          if (isValid) {
            onNext?.();
          }
        }}
        className="mt-4"
      />
    </View>
  );
};
