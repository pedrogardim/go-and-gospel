import { useState } from "react";
import { View, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";
import { Button, Input, Text } from "@/components";
import { UseFormReturn } from "react-hook-form";
import { OpportunityCreationForm } from "@/opportunity/domain/OpportunityCreationForm";
import ExploreOpportunityCard from "@/explore/components/ExploreOpportunityCard";
import { useOrganizationProfile } from "@/user/application/useOrganizationProfile";

interface DescriptionStepProps {
  form: UseFormReturn<OpportunityCreationForm>;
  onSubmit: () => void;
  onNext?: () => void;
}

export const DescriptionStep = ({ form, onSubmit, onNext }: DescriptionStepProps) => {
  const { t } = useTranslation();
  const { profile } = useOrganizationProfile();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const description = form.watch("description");
  const title = form.watch("title");
  const location = form.watch("location");
  const startDate = form.watch("start_date");
  const endDate = form.watch("end_date");
  const isEvent = form.watch("is_event");
  const requirements = form.watch("requirements");

  const characterCount = description?.length || 0;
  const maxCharacters = 150;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Create preview opportunity object
  const previewOpportunity = {
    id: "preview",
    org_user_id: profile.user_id,
    title: title || t("opportunity.creation.preview.defaultTitle"),
    description: description || t("opportunity.creation.preview.defaultDescription"),
    location_address: location?.locationName,
    start_date: startDate,
    end_date: isEvent ? endDate : undefined,
    requirements: requirements || [],
    profiles_organizations: {
      user_id: profile.user_id,
      org_name: profile.org_name,
      photo_url: profile.photo_url,
      is_verified: profile.is_verified,
      lat: location?.latitude,
      long: location?.longitude,
      location_address: location?.locationName,
    },
  };

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <Text className="font-bold text-3xl mb-4">
        {t("opportunity.creation.titles.description")}
      </Text>
      <Text className="text-neutral-500 mb-6">{t("opportunity.creation.helper.description")}</Text>

      <Input
        name="description"
        control={form.control}
        type="textarea"
        label={t("opportunity.creation.fields.description")}
        placeholder={t("opportunity.creation.placeholders.description")}
        maxLength={maxCharacters}
        className="mb-2"
      />

      <Text className="text-xs text-gray-500 mb-6 text-right">
        {characterCount}/{maxCharacters} {t("opportunity.creation.characters")}
      </Text>

      {/* Preview Section */}
      <View className="mb-6">
        <Text className="font-bold text-lg mb-3">{t("opportunity.creation.preview.title")}</Text>
        <ExploreOpportunityCard opportunity={previewOpportunity as any} variant="volunteer" />
      </View>

      <Button
        testID="opportunity-publish"
        label={t("opportunity.creation.saveAndPublish")}
        onPress={async () => {
          const isValid = await form.trigger(["description"]);
          if (isValid) {
            handleSubmit();
          }
        }}
        disabled={isSubmitting}
        className="mb-4"
      />
    </ScrollView>
  );
};
