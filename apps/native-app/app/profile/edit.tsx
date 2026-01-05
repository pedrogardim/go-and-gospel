import { useMemo } from "react";
import { View, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "tailwindcss/colors";

import { Button, Collapsable, Container, ImagePicker, Input, TagCloud, Text } from "@/components";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { useEditProfile } from "@/user/application/useEditProfile";
import { useEditOrganizationProfile } from "@/user/application/useEditOrganizationProfile";
import { useOrganizationAreas } from "@/user/application/useOrganizationAreas";
import { useUserVariant } from "@/user/application/useUserVariant";
import { LocationAutocomplete } from "@/maps/components/LocationAutocomplete";

export default function EditProfile() {
  const { t } = useTranslation();
  const router = useRouter();
  const variant = useUserVariant();
  const isOrganization = variant === "organization";
  const { bottom } = useSafeAreaInsets();

  // Volunteer-specific hooks
  const { skills } = useVolunteerSkills();
  const { form: volunteerForm, onSubmit: volunteerOnSubmit } = useEditProfile({
    onSuccess: () => router.back(),
  });

  // Organization-specific hooks
  const { areas, isLoading: areasLoading } = useOrganizationAreas();
  const {
    form: orgForm,
    onSubmit: orgOnSubmit,
    isLoading: orgLoading,
  } = useEditOrganizationProfile({
    onSuccess: () => router.back(),
  });

  // Use appropriate form and submit handler
  const form = isOrganization ? orgForm : volunteerForm;
  const onSubmit = isOrganization ? orgOnSubmit : volunteerOnSubmit;

  // Volunteer-specific options
  const volunteerOptions = useMemo(
    () =>
      skills.map((skill) => ({
        value: skill.id.toString(),
        label: skill.skill_name,
        icon: skill.icon,
        color: skill.color as keyof typeof colors,
      })),
    [skills]
  );

  // Organization-specific options
  const organizationTypeOptions = useMemo(
    () =>
      areas.map((area) => ({
        value: area.id.toString(),
        label: area.area_name,
        icon: area.icon,
        color: area.color as keyof typeof colors,
      })),
    [areas]
  );

  if (isOrganization && areasLoading) {
    return (
      <Container showBack scroll>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text className="text-neutral-500 mt-4">{t("common.loading", "Loading...")}</Text>
        </View>
      </Container>
    );
  }

  return (
    <Container showBack scroll>
      <View className="gap-y-6" style={{ paddingBottom: bottom }}>
        <Text className="font-bold text-3xl mb-4">{t("profiling.titles.edit")}</Text>

        {isOrganization ? (
          // Organization form
          <>
            <ImagePicker icon="camera" name="photo_url" control={form.control} />
            <Input
              label={t("onboarding.organization.info.name.label", "Organization Name")}
              name="org_name"
              control={form.control}
            />
            <Input
              label={t("profiling.fields.bio.label", "Description")}
              name="description"
              type="textarea"
              className="min-h-32"
              control={form.control}
            />
            <Input
              label={t("organization.fields.website", "Website")}
              name="website"
              control={form.control}
              placeholder="https://example.com"
            />
            <Input
              label={t("organization.fields.cnpj", "CNPJ")}
              name="cnpj"
              control={form.control}
              placeholder="00.000.000/0000-00"
            />
            <LocationAutocomplete
              name="location"
              control={form.control}
              label={t("onboarding.organization.info.location.label", "Location")}
              placeholder={t(
                "onboarding.organization.info.location.placeholder",
                "Search for a location"
              )}
            />
            <Collapsable className="flex-1 mb-4">
              {areasLoading ? (
                <View className="py-4">
                  <ActivityIndicator size="small" />
                  <Text className="text-neutral-500 text-center mt-2">
                    {t("common.loading", "Loading...")}
                  </Text>
                </View>
              ) : (
                <TagCloud
                  label={t("onboarding.organization.info.type.label", "Organization Type")}
                  name="organizationType"
                  max={1}
                  options={organizationTypeOptions}
                  control={form.control}
                />
              )}
            </Collapsable>
            <Button label={t("action.save", "Save")} onPress={onSubmit} disabled={orgLoading} />
          </>
        ) : (
          // Volunteer form
          <>
            <ImagePicker icon="camera" name="picture" control={form.control} />
            <Input label={t(`profiling.fields.name.label`)} name="name" control={form.control} />
            <Input
              label={t(`profiling.fields.bio.label`)}
              name="bio"
              type="textarea"
              className="min-h-32"
              control={form.control}
            />
            <Collapsable className="flex-1 mb-4">
              <TagCloud
                label={t(`profiling.fields.interests.label`)}
                name="interests"
                control={form.control}
                options={volunteerOptions}
              />
            </Collapsable>

            <Button label={t("action.save")} onPress={onSubmit} />
          </>
        )}
      </View>
    </Container>
  );
}
