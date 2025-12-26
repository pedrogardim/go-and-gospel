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
    title: "screen.explore",
    url: "/explore" as const,
    icon: "compass-outline",
    activeIcon: "compass",
    key: "explore",
  },
  {
    title: "screen.applications", // "Conectar"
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
