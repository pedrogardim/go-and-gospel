import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Text, Container } from "@/components";
import { useUserVariant } from "@/user/application/useUserVariant";
import { EditProfileSkeleton } from "@/user/components/EditProfileSkeleton";
import { EditVolunteerProfile } from "@/user/components/EditVolunteerProfile";
import { EditOrganizationProfile } from "@/user/components/EditOrganizationProfile";
import { useVolunteerSkills } from "@/user/application/useVolunteerSkills";
import { useOrganizationAreas } from "@/user/application/useOrganizationAreas";

export default function EditProfile() {
  const { t } = useTranslation();
  const router = useRouter();
  const variant = useUserVariant();
  const isOrganization = variant === "organization";

  // Check loading states
  const { isLoading: skillsLoading } = useVolunteerSkills();
  const { isLoading: areasLoading } = useOrganizationAreas();
  const isLoading = isOrganization ? areasLoading : skillsLoading;

  if (isLoading) {
    return (
      <Container showBack>
        <EditProfileSkeleton />
      </Container>
    );
  }

  return (
    <Container showBack scroll>
      <View className="px-4 pt-4">
        <Text className="font-bold text-3xl mb-4">{t("profiling.titles.edit")}</Text>
      </View>
      {isOrganization ? (
        <EditOrganizationProfile onSuccess={() => router.back()} />
      ) : (
        <EditVolunteerProfile onSuccess={() => router.back()} />
      )}
    </Container>
  );
}
