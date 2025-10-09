import { useMemo } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Collapsable, Container, ImagePicker, Input, TagCloud, Text } from "@/components";
import { opportunityTypes } from "@/opportunity/domain/OpportunityType";
import { useEditProfile } from "@/user/application/useEditProfile";
import { ministryTypes } from "@/user/domain/MinistryType";

export default function EditProfile() {
  const { t } = useTranslation();
  const router = useRouter();

  const { form, onSubmit } = useEditProfile({
    onSuccess: () => router.back(),
  });
  const { bottom } = useSafeAreaInsets();

  const options = useMemo(
    () =>
      Object.entries(opportunityTypes).map(([key, value]) => ({
        ...value,
        value: key,
        label: t(`opportunity.types.${key}`),
      })),
    [t]
  );

  const ministryTypesOptions = useMemo(
    () =>
      Object.entries(ministryTypes).map(([key, value]) => ({
        ...value,
        value: key,
        label: t(`ministry.types.${key}`),
      })),
    [t]
  );

  return (
    <Container showBack scroll>
      <View className="gap-y-6" style={{ paddingBottom: bottom }}>
        <Text className="font-bold text-3xl mb-4">{t("profiling.titles.edit")}</Text>
        <ImagePicker icon="camera" name="picture" control={form.control} />
        <Input label={t(`profiling.fields.name.label`)} name="name" control={form.control} />
        <Collapsable className="flex-1">
          <TagCloud
            label={t(`profiling.fields.ministryType.label`)}
            name="ministryType"
            max={1}
            options={ministryTypesOptions}
            control={form.control}
          />
        </Collapsable>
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
            options={options}
          />
        </Collapsable>

        <Button label={t("action.save")} onPress={onSubmit} />
      </View>
    </Container>
  );
}
