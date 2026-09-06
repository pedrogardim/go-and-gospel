import React from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";

import { Text } from "@/components";
import { StarRating } from "@/reviews/components/StarRating";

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

  const renderStars = (rating: number) => (
    <StarRating value={rating} sizeClassName="text-sm" disabled />
  );

  return (
    <View className="bg-white mb-2">
      <View className="px-4 pt-4 pb-3">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="font-bold text-lg mb-1">{t("user.profile.reviews")}</Text>
            {averageRating !== undefined && totalReviews !== undefined && (
              <View className="flex-row items-center">
                {renderStars(Math.round(averageRating))}
                <Text className="text-neutral-600 text-sm ml-2">
                  {averageRating.toFixed(1)} ({totalReviews} {t("user.profile.reviewsCount")})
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

