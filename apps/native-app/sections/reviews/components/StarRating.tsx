import { Pressable, View } from "react-native";
import { Icon } from "@/components";

type StarRatingProps = {
  value: number;
  onChange?: (rating: number) => void;
  sizeClassName?: string;
  disabled?: boolean;
};

export const StarRating = ({
  value,
  onChange,
  sizeClassName = "text-3xl",
  disabled = false,
}: StarRatingProps) => {
  return (
    <View className="flex-row items-center justify-center">
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable
          key={star}
          disabled={disabled || !onChange}
          onPress={() => onChange?.(star)}
          accessibilityRole="button"
          accessibilityLabel={`${star}`}
          className="px-1"
        >
          <Icon
            name={star <= value ? "star" : "star-outline"}
            className={`${sizeClassName} ${star <= value ? "text-amber-400" : "text-neutral-300"}`}
          />
        </Pressable>
      ))}
    </View>
  );
};
