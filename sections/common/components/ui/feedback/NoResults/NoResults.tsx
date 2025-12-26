import { View, ViewProps } from "react-native";

import { useTranslation } from "react-i18next";
import { useRouter, Href } from "expo-router";
// import { Image } from "../../structure/Image";
import { useModal } from "@/auth/context/ModalContext";
import { Text } from "../../foundation/Text";
import { Button } from "../../actions/Button";

export type NoResultsType =
  | "missions"
  | "myMissions"
  | "favorites"
  | "involved"
  | "connections"
  | "opportunities"
  | "myOpportunities"
  | "applied"
  | "applications"
  | "feedbackReceived"
  | "feedbackGiven";

type NoResultsProps = ViewProps & {
  type: NoResultsType;
  variant?: "visitor" | "volunteer" | "organization";
};

const noResultsLinks: Partial<Record<NoResultsType, Href>> = {
  myMissions: "/mission/creation" as Href,
  myOpportunities: "/opportunity/creation" as Href,
};

export const NoResults = ({ type, variant, ...props }: NoResultsProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const { openModal } = useModal();

  const isApplications = type === "applications";

  const getTarget = () => {
    if (!isApplications) return { link: noResultsLinks[type] };

    if (variant === "organization") return { link: "/opportunity/creation" as Href };
    if (variant === "volunteer") return { link: "/explore" as Href };
    if (variant === "visitor") return { action: () => openModal("auth") };

    return {};
  };

  const { link, action } = getTarget();

  const descriptionKey =
    isApplications && variant ? `noResults.${type}.${variant}.text` : `noResults.${type}.text`;

  const buttonLabelKey =
    isApplications && variant ? `noResults.${type}.${variant}.button` : `noResults.${type}.button`;

  return (
    <View className="px-2" {...props}>
      <View className="px-4 py-10">
        <Text className="text-neutral-800 text-xl font-bold mt-2 text-center">
          {t(`noResults.${type}.title`)}
        </Text>
        <Text className="text-neutral-500 font-bold mt-2 text-center">
          {t(descriptionKey)}
        </Text>
        {(link || action) && (
          <View className="px-4 mt-8">
            <Button
              label={t(buttonLabelKey)}
              block={false}
              onPress={() => (action ? action() : router.push(link as Href))}
            />
          </View>
        )}
      </View>
    </View>
  );
};

export default NoResults;
