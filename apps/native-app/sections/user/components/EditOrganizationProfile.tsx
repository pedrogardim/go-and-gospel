import { useMemo } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "tailwindcss/colors";

import { Button, Collapsable, Container, ImagePicker, Input, TagCloud } from "@/components";
import { useOrganizationAreas } from "@/user/application/useOrganizationAreas";
import { useEditOrganizationProfile } from "@/user/application/useEditOrganizationProfile";
import { LocationAutocomplete } from "@/maps/components/LocationAutocomplete";

interface EditOrganizationProfileProps {
  onSuccess: () => void;
}

export const EditOrganizationProfile = ({ onSuccess }: EditOrganizationProfileProps) => {
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  const { areas } = useOrganizationAreas();
  const { form, onSubmit, isLoading } = useEditOrganizationProfile({ onSuccess });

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

  return (
    <Container showBack scroll>
      <View className="gap-y-6" style={{ paddingBottom: bottom }}>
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
          <TagCloud
            label={t("onboarding.organization.info.type.label", "Organization Type")}
            name="organizationType"
            max={1}
            options={organizationTypeOptions}
            control={form.control}
          />
        </Collapsable>
        <Button label={t("action.save", "Save")} onPress={onSubmit} disabled={isLoading} />
      </View>
    </Container>
  );
};

