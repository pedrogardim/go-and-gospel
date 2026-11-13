import { useMemo } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "tailwindcss/colors";

import { Button, Collapsable, ImagePicker, Input, TagCloud } from "@/components";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { InterestSuggestionField } from "@/user/components/InterestSuggestionField";
import { useEditProfile } from "@/user/application/useEditProfile";


interface EditVolunteerProfileProps {
  onSuccess: () => void;
}

export const EditVolunteerProfile = ({ onSuccess }: EditVolunteerProfileProps) => {
  const { t } = useTranslation();
  const { bottom } = useSafeAreaInsets();
  const { skills } = useVolunteerSkills();
  const { form, onSubmit, isLoading, savePhotoOnly } = useEditProfile({ onSuccess });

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

  return (
    <View className="gap-y-6" style={{ paddingBottom: bottom }}>
      <ImagePicker
        icon="camera"
        name="picture"
        control={form.control}
        onImageUploaded={savePhotoOnly}
      />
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
        <InterestSuggestionField className="mt-3" />
      </Collapsable>

      <Button label={t("action.save")} onPress={onSubmit} disabled={isLoading} />
    </View>
  );
};
