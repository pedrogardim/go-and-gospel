import { useEffect } from "react";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/auth/store/useAuthStore";
import { User, UserType } from "@/user/domain/User";
import { useUserStore } from "@/user/store/useUserStore";
import { type ProfileVolunteerRepository } from "@/user/interface/profileVolunteerRepository";
import { type ProfileOrganizationRepository } from "@/user/interface/profileOrganizationRepository";

interface UseUserInitParams {
  profileVolunteerRepository?: ProfileVolunteerRepository;
  profileOrganizationRepository?: ProfileOrganizationRepository;
}

export const useUserInit = ({
  profileVolunteerRepository,
  profileOrganizationRepository,
}: UseUserInitParams) => {
  const router = useRouter();
  const { session } = useAuthStore();
  const { setUser } = useUserStore();

  // Check if user has completed onboarding
  const fetchUserProfile = async () => {
    if (!session?.user.id || !profileVolunteerRepository || !profileOrganizationRepository) {
      return;
    }

    // Check if user has a volunteer or organization profile
    const [volunteerProfile, organizationProfile] = await Promise.all([
      profileVolunteerRepository.getByUserId(session.user.id),
      profileOrganizationRepository.getByUserId(session.user.id),
    ]);

    // If user doesn't have any profile, redirect to onboarding
    if (!volunteerProfile && !organizationProfile) {
      router.replace("/onboarding/profile-type");
      return;
    }

    // Set user in store
    const user: User = {
      id: session.user.id,
      email: session.user.email,
      user_type: volunteerProfile ? UserType.Volunteer : UserType.Organization,
    };

    setUser(user);
  };

  useEffect(() => {
    if (session && profileVolunteerRepository && profileOrganizationRepository) {
      fetchUserProfile();
    } else if (!session) {
      // Clear user state when session is null (user signed out)
      setUser({
        id: undefined,
        email: undefined,
        user_type: undefined,
      });
    }
  }, [session, profileVolunteerRepository, profileOrganizationRepository]);
};
