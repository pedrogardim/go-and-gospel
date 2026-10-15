import { useMemo } from "react";
import { View, ActivityIndicator, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Button, Input, TagCloud, Text } from "@/components";
import { UseFormReturn } from "react-hook-form";
import { OrganizationOnboardingFields } from "@/profiling/domain/OrganizationOnboarding";
import { useOrganizationAreas } from "@/user/application/useOrganizationAreas";
import { LocationAutocomplete } from "@/maps/components/LocationAutocomplete";

interface OrgInfoStepProps {
  form: UseFormReturn<OrganizationOnboardingFields>;
  onNext: () => void;
}

export const OrgInfoStep = ({ form, onNext }: OrgInfoStepProps) => {
  const { t } = useTranslation();
  const { areas, isLoading: areasLoading } = useOrganizationAreas();

  const organizationTypeOptions = useMemo(
    () =>
      areas.map((area) => ({
        value: area.id.toString(),
        label: area.area_name,
        icon: area.icon,
        color: area.color as any,
      })),
    [areas]
  );

  const handleNext = async () => {
    const isValid = await form.trigger(["organizationName", "organizationType", "location"]);
    if (isValid) {
      onNext();
    }
  };

  return (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <Text className="font-bold text-3xl mb-2">{t("onboarding.organization.info.title")}</Text>
        <Text className="text-neutral-600 mb-6">{t("onboarding.organization.info.subtitle")}</Text>

        {/* Organization Name */}
        <Input
          label={t("onboarding.organization.info.name.label")}
          name="organizationName"
          control={form.control}
          placeholder={t("onboarding.organization.info.name.placeholder")}
          className="mb-4"
        />

        {/* Organization Type */}
        {areasLoading ? (
          <View className="py-4">
            <ActivityIndicator size="small" />
            <Text className="text-neutral-500 text-center mt-2">
              {t("common.loading", "Loading...")}
            </Text>
          </View>
        ) : (
          <TagCloud
            name="organizationType"
            control={form.control}
            options={organizationTypeOptions}
            max={1}
            label={t("onboarding.organization.info.type.label")}
            className="mb-6"
          />
        )}

        {/* Location Section */}
        <Text className="font-bold text-xl mb-4">
          {t("onboarding.organization.info.location.title")}
        </Text>

        <LocationAutocomplete
          name="location"
          control={form.control}
          label={t("onboarding.organization.info.location.label")}
          placeholder={t("onboarding.organization.info.location.placeholder")}
        />

        <Button
          label={t("action.continue")}
          onPress={handleNext}
          testID="onboarding-continue"
          className="mt-6 mb-4"
        />
      </ScrollView>
    </View>
  );
};
