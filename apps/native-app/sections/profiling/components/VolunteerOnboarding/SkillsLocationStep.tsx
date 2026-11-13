import { useMemo } from "react";
import { View, ActivityIndicator, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Button, TagCloud, Text } from "@/components";
import { UseFormReturn } from "react-hook-form";
import { VolunteerOnboardingFields } from "@/profiling/domain/VolunteerOnboarding";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { InterestSuggestionField } from "@/user/components/InterestSuggestionField";
import { LocationAutocomplete } from "@/maps/components/LocationAutocomplete";

interface SkillsLocationStepProps {
  form: UseFormReturn<VolunteerOnboardingFields>;
  onNext: () => void;
}

export const SkillsLocationStep = ({ form, onNext }: SkillsLocationStepProps) => {
  const { t } = useTranslation();
  const { skills, isLoading: skillsLoading } = useVolunteerSkills();

  const skillOptions = useMemo(
    () =>
      skills.map((skill) => ({
        value: skill.id.toString(),
        label: skill.skill_name,
        icon: skill.icon,
        color: skill.color as any,
      })),
    [skills]
  );

  const handleNext = async () => {
    const isValid = await form.trigger(["skills", "location"]);
    if (isValid) {
      onNext();
    }
  };

  return (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <Text className="font-bold text-3xl mb-2">{t("onboarding.volunteer.skills.title")}</Text>
        <Text className="text-neutral-600 mb-2">{t("onboarding.volunteer.skills.subtitle")}</Text>

        {/* Skills Selection */}
        {skillsLoading ? (
          <View className="py-4">
            <ActivityIndicator size="small" />
            <Text className="text-neutral-500 text-center mt-2">
              {t("common.loading", "Loading...")}
            </Text>
          </View>
        ) : (
          <TagCloud
            name="skills"
            control={form.control}
            options={skillOptions}
            max={5}
            label={t("onboarding.volunteer.skills.label")}
            className="mb-3"
          />
        )}
        <InterestSuggestionField className="mb-6" />

        {/* Location Section */}
        <Text className="font-bold text-xl mb-2">{t("onboarding.volunteer.location.title")}</Text>

        <LocationAutocomplete
          name="location"
          control={form.control}
          label={t("onboarding.volunteer.location.label")}
          placeholder={t("onboarding.volunteer.location.placeholder")}
        />

        <Button label={t("action.continue")} onPress={handleNext} className="mt-6 mb-4" />
      </ScrollView>
    </View>
  );
};
