import { View, ViewProps } from "react-native";

import { useTranslation } from "react-i18next";
import { Href, useRouter } from "expo-router";
import { Image } from "../../structure/Image";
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
};

const noResultsIllustration = {
  missions: require("@/assets/images/illustration/empty.png"),
  myMissions: require("@/assets/images/illustration/fitting.png"),
  favorites: require("@/assets/images/illustration/favorite.png"),
  involved: require("@/assets/images/illustration/collab.png"),
  connections: require("@/assets/images/illustration/chatting.png"),
  opportunities: require("@/assets/images/illustration/empty.png"),
  myOpportunities: require("@/assets/images/illustration/fitting.png"),
  applied: require("@/assets/images/illustration/collab.png"),
  applications: require("@/assets/images/illustration/chatting.png"),
  feedbackReceived: require("@/assets/images/illustration/feedback.png"),
  feedbackGiven: require("@/assets/images/illustration/feedback2.png"),
};

const noResultsLinks: Partial<Record<NoResultsType, Href>> = {
  myMissions: "/mission/creation",
  myOpportunities: "/opportunity/creation",
};

export const NoResults = ({ type, ...props }: NoResultsProps) => {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <View className="px-2" {...props}>
      <Image
        source={noResultsIllustration[type]}
        className="aspect-[1.6] my-8 mx-auto h-40"
        resizeMode="contain"
      />
      <View className="px-4">
        <Text className="text-neutral-800 text-xl font-bold mt-2 text-center">
          {t(`noResults.${type}.title`)}
        </Text>
        <Text className="text-neutral-500 font-bold mt-2 text-center">
          {t(`noResults.${type}.text`)}
        </Text>
        {noResultsLinks[type] && (
          <View className="px-4 mt-4">
            <Button
              label={t(`noResults.${type}.button`)}
              block={false}
              onPress={() => router.push(noResultsLinks[type] as Href)}
            />
          </View>
        )}
      </View>
    </View>
  );
};

export default NoResults;
