import { useUserStore } from "../store/useUserStore";
import { UserType } from "../domain/User";

export type UserVariant = "visitor" | "volunteer" | "organization";

export const useUserVariant = (): UserVariant => {
  const { user } = useUserStore();

  if (!user?.id) {
    return "visitor";
  }

  return user.user_type === UserType.Organization ? "organization" : "volunteer";
};
