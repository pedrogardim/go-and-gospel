import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

import { Icon, Text } from "@/components";

interface Review {
  id: string;
  rating: number;
  comment: string;
  author_name?: string;
  created_at: string;
}

interface ReviewsPreviewProps {
  reviews: Review[];
  averageRating?: number;
  totalReviews?: number;
  t: ReturnType<typeof useTranslation>["t"];
}

export const ReviewsPreview: React.FC<ReviewsPreviewProps> = ({
  reviews,
  averageRating,
  totalReviews,
  t,
}) => {
  if (!reviews || reviews.length === 0) return null;

  const displayReviews = reviews.slice(0, 3);

  const renderStars = (rating: number) => {
    return (
      <View className="flex-row">
        {[1, 2, 3, 4, 5].map((star) => (
          <Icon
            key={star}
            name={star <= rating ? "star" : "star-outline"}
            className={star <= rating ? "text-amber-400" : "text-neutral-300"}
            size={14}
          />
        ))}
      </View>
    );
  };

  return (
    <View className="bg-white mb-2">
      <View className="px-4 pt-4 pb-3">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="font-bold text-lg mb-1">
              {t("user.profile.reviews", "Avaliações")}
            </Text>
            {averageRating !== undefined && totalReviews !== undefined && (
              <View className="flex-row items-center">
                {renderStars(Math.round(averageRating))}
                <Text className="text-neutral-600 text-sm ml-2">
                  {averageRating.toFixed(1)} ({totalReviews}{" "}
                  {t("user.profile.reviewsCount", "avaliações")})
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>

      <View className="px-4 pb-4">
        {displayReviews.map((review, index) => (
          <View
            key={review.id}
            className={index < displayReviews.length - 1 ? "border-b border-neutral-100 pb-3 mb-3" : ""}
          >
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center">
                {renderStars(review.rating)}
                {review.author_name && (
                  <Text className="text-neutral-600 text-xs ml-2">
                    {review.author_name}
                  </Text>
                )}
              </View>
              <Text className="text-neutral-400 text-xs">
                {dayjs(review.created_at).fromNow()}
              </Text>
            </View>
            {review.comment && (
              <Text className="text-neutral-700 text-sm">{review.comment}</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
};

