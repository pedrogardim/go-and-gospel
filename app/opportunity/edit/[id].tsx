import React, { useMemo, useState } from "react";
import { Alert, View } from "react-native";
import { useTranslation } from "react-i18next";
import colors from "tailwindcss/colors";

import {
  Button,
  Collapsable,
  Container,
  DatePicker,
  ImagePicker,
  Input,
  Picker,
  Spinner,
  Switch,
  TagCloud,
  Text,
} from "@/components";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { useOpportunityEdit } from "@/opportunity/application/useOpportunityEdit";
import { MapPicker } from "@/maps/components/MapPicker";
import { useOpportunityDelete } from "@/opportunity/application/useOpportunityDelete";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQueryClient } from "react-query";
import { OpportunityApprovalStatus } from "@/opportunity/components/OpportunityApprovalStatus";

export default function OpportunityEdit() {
  const { t } = useTranslation();
  const id = useLocalSearchParams().id as string;
  const queryClient = useQueryClient();
  const router = useRouter();
  const { skills } = useVolunteerSkills();

  const [mapOpen, setMapOpen] = useState(false);

  const { opportunity, form, onSubmit, isLoading } = useOpportunityEdit({
    id,
    onSuccess: () => {
      queryClient.invalidateQueries(["opportunity", id]);
      router.push("/opportunities");
    },
  });
  const { onDelete, isLoading: isDeleteLoading } = useOpportunityDelete();

  const { location, noDuration, noStartDate } = form.getValues();

  const types = useMemo(
    () =>
      skills.map((skill) => ({
        value: skill.id.toString(),
        label: skill.skill_name,
        icon: skill.icon,
        color: skill.color as keyof typeof colors,
      })),
    [skills]
  );

  const handleDeletePress = () => {
    Alert.alert(t("opportunity.delete.title"), t("opportunity.delete.text"), [
      { text: t("action.cancel"), style: "cancel" },
      { text: t("action.delete"), style: "destructive", onPress: onDelete },
    ]);
  };

  return (
    <Container showBack scroll className="pb-12">
      <Text className="font-bold text-3xl mb-6">{t("opportunity.edit.title")}</Text>
      <ImagePicker icon="camera" name="image" control={form.control} />
      <OpportunityApprovalStatus opportunity={opportunity} className="mt-5" />
      <Input
        name="title"
        control={form.control}
        label={t("opportunity.creation.fields.title")}
        placeholder={t("opportunity.creation.placeholder.title")}
        className="my-4"
      />
      <Input
        name="description"
        control={form.control}
        label={t("opportunity.creation.fields.description")}
        placeholder={t("opportunity.creation.placeholder.description")}
        type="textarea"
      />
      <Switch
        className="mt-4"
        name="active"
        control={form.control}
        label={t("opportunity.creation.fields.active")}
      />
      <View className="h-[1px] bg-neutral-300 w-[80%] my-8 mx-auto" />
      <Text className="font-bold text-neutral-500 mb-2">
        {t("opportunity.creation.helper.duration")}
      </Text>
      <DatePicker
        name="startDate"
        control={form.control}
        label={t("opportunity.creation.fields.startDate")}
        className="mb-2"
        disabled={noStartDate}
      />
      <Switch
        className="my-4"
        name="noStartDate"
        control={form.control}
        label={t("opportunity.creation.fields.noStartDate")}
      />
      <View className="flex flex-row gap-x-2">
        <Input
          name="duration"
          control={form.control}
          label={t("opportunity.creation.fields.duration")}
          className="flex-1"
          inputMode="numeric"
          keyboardType="numeric"
          maxLength={2}
          disabled={noDuration}
        />
        <Picker
          name="durationMultiplier"
          label=" "
          items={[
            { label: t("opportunity.creation.duration.days"), value: 1 },
            { label: t("opportunity.creation.duration.weeks"), value: 7 },
            { label: t("opportunity.creation.duration.months"), value: 30 },
          ]}
          control={form.control}
          className="flex-1"
          disabled={noDuration}
        />
      </View>
      <Switch
        className="mt-4"
        name="noDuration"
        control={form.control}
        label={t("opportunity.creation.fields.noDuration")}
      />
      <View className="h-[1px] bg-neutral-300 w-[80%] my-8 mx-auto" />
      <Text className="font-bold text-neutral-500 mb-4">
        {t("opportunity.creation.helper.categories")}
      </Text>
      <Collapsable className="flex-1">
        <TagCloud name="categories" control={form.control} options={types} hasMain />
      </Collapsable>
      <View className="h-[1px] bg-neutral-300 w-[80%] my-8 mx-auto" />
      <Text className="font-bold text-neutral-500 mb-6 text-center">
        {t("opportunity.creation.helper.location")}
      </Text>
      <Button
        icon="map-marker"
        variant="secondary"
        label={location?.locationName || t("opportunity.creation.location.pick")}
        onPress={() => setMapOpen((p) => !p)}
      />
      <MapPicker
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        name="location"
        control={form.control}
      />
      <Button
        onPress={handleDeletePress}
        label={t("opportunity.delete.title")}
        variant="text"
        className="text-red-400 mt-6"
      />
      <Button onPress={onSubmit} label={t("action.save")} className="my-4" />
      <Spinner visible={isLoading || isDeleteLoading} />
    </Container>
  );
}
