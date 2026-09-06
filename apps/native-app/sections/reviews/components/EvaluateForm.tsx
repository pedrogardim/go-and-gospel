import { useEffect, useState } from "react";
import { Alert, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

import { Button, Input, Text } from "@/components";
import { Application } from "@/application/domain/Application";
import { useUserStore } from "@/user/store/useUserStore";
import { useMyReview } from "../application/useMyReview";
import { StarRating } from "./StarRating";

export const EvaluateForm = ({ application }: { application: Application }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUserStore();
  const { review, isLoading, save, isSaving } = useMyReview(application.id);

  const isVolunteer = user.id === application.user_id;
  const revieweeId = isVolunteer
    ? application.opportunity?.org_user_id || application.opportunity?.profiles_organizations?.user_id
    : application.user_id;
  const revieweeName = isVolunteer
    ? application.opportunity?.profiles_organizations?.org_name
    : application.profiles_volunteers?.full_name;

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (!review) return;
    setRating(review.rating);
    setComment(review.comment || "");
  }, [review]);

  const onSubmit = async () => {
    if (!revieweeId || rating < 1) {
      Alert.alert(t("applications.evaluate.errors.ratingRequired"));
      return;
    }

    try {
      await save({
        application_id: application.id,
        reviewee_id: revieweeId,
        rating,
        comment,
      });
      Alert.alert(t("applications.evaluate.success"), undefined, [
        { text: t("action.done"), onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert(t("applications.evaluate.errors.unknown"));
    }
  };

  if (isLoading) return null;

  const alreadySubmitted = !!review;

  return (
    <View className="gap-y-6">
      <Text className="text-base text-neutral-600 leading-relaxed">
        {t("applications.evaluate.subtitle", { name: revieweeName || "—" })}
      </Text>
      {application.opportunity?.title && (
        <Text className="text-sm text-neutral-500">{application.opportunity.title}</Text>
      )}

      <View>
        <Text className="font-semibold text-neutral-700 mb-3">
          {t("applications.evaluate.rating")}
        </Text>
        <StarRating value={rating} onChange={alreadySubmitted ? undefined : setRating} />
      </View>

      <Input
        type="textarea"
        label={t("applications.evaluate.comment")}
        placeholder={t("applications.evaluate.commentPlaceholder")}
        value={comment}
        onChange={(text) => setComment(String(text))}
        maxLength={500}
        disabled={alreadySubmitted}
      />

      {alreadySubmitted ? (
        <Text className="text-center text-neutral-500">{t("applications.evaluate.alreadySent")}</Text>
      ) : (
        <Button
          label={isSaving ? t("action.sending") : t("applications.evaluate.submit")}
          onPress={onSubmit}
          disabled={isSaving || rating < 1}
        />
      )}
    </View>
  );
};
