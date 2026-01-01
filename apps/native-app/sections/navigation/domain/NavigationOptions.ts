import { UserType } from "@/user/domain/User";

export const navigationOptions = [
  {
    title: "screen.home",
    url: "/index" as const,
    icon: "home-outline",
    activeIcon: "home",
    key: "index",
  },
  {
    title: "screen.applications", // "Conversas"
    url: "/applications" as const,
    icon: "chatbubbles-outline",
    activeIcon: "chatbubbles",
    key: "applications",
  },
  {
    title: "screen.opportunities",
    url: "/opportunities" as const,
    icon: "briefcase-outline",
    activeIcon: "briefcase",
    key: "opportunities",
  },
  {
    title: "screen.profile",
    url: "/my-profile" as const,
    icon: "person-outline",
    activeIcon: "person",
    key: "profile",
  },
] as const;

export type NavigationOption = (typeof navigationOptions)[number];
