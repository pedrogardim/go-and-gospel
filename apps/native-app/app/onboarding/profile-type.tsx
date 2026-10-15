import { View, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Container, Icon, Text } from "@/components";
import { MaterialIconType } from "@/components/ui";

export default function ProfileType() {
  const router = useRouter();
  const { t } = useTranslation();

  const profileOptions: Array<{
    id: string;
    icon: MaterialIconType;
    iconBgColor: string;
    iconColor: string;
    route: string;
  }> = [
    {
      id: "volunteer",
      icon: "hand-heart" as MaterialIconType,
      iconBgColor: "bg-amber-100 bg-opacity-20",
      iconColor: "text-accent",
      route: "/onboarding/volunteer",
    },
    {
      id: "organization",
      icon: "office-building" as MaterialIconType,
      iconBgColor: "bg-blue-100",
      iconColor: "text-primary",
      route: "/onboarding/organization",
    },
  ];

  return (
    <Container scroll>
      <Text className="font-bold text-3xl mb-4 text-center">
        {t("onboarding.profileType.title")}
      </Text>
      <Text className="text-lg text-neutral-600 mb-6 text-center">
        {t("onboarding.profileType.subtitle")}
      </Text>

      {profileOptions.map((option, index) => (
        <TouchableOpacity
          key={option.id}
          testID={`profile-type-${option.id}`}
          activeOpacity={0.8}
          onPress={() => router.push(option.route as any)}
        >
          <View
            className={`items-center bg-white rounded-2xl p-5 shadow-lg border border-neutral-200 ${
              index === profileOptions.length - 1 ? "mb-8" : "mb-4"
            }`}
          >
            <View className={`${option.iconBgColor} rounded-full p-4 mb-4`}>
              <Icon name={option.icon} className={`text-3xl ${option.iconColor}`} />
            </View>
            <Text className="font-bold text-2xl mb-2">
              {t(`onboarding.profileType.${option.id}.title`)}
            </Text>
            <Text className="text-neutral-600 text-center">
              {t(`onboarding.profileType.${option.id}.description`)}
            </Text>
          </View>
        </TouchableOpacity>
      ))}
    </Container>
  );
}
