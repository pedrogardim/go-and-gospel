import { UserVariant } from "@/user/application/useUserVariant";

export type NavigationOption = {
  title: string;
  url: string;
  icon: string;
  activeIcon: string;
  key: string;
};

export const getNavigationOptions = (userType: UserVariant): NavigationOption[] => {
  if (userType === "volunteer") {
    return [
      {
        title: "screen.explore",
        url: "/index",
        icon: "compass-outline",
        activeIcon: "compass",
        key: "explore",
      },
      {
        title: "screen.applications",
        url: "/applications",
        icon: "document-text-outline",
        activeIcon: "document-text",
        key: "applications",
      },
      {
        title: "screen.conversations",
        url: "/conversations",
        icon: "chatbubbles-outline",
        activeIcon: "chatbubbles",
        key: "conversations",
      },
      {
        title: "screen.profile",
        url: "/my-profile",
        icon: "person-outline",
        activeIcon: "person",
        key: "profile",
      },
    ];
  }

  if (userType === "organization") {
    return [
      {
        title: "screen.opportunities",
        url: "/index",
        icon: "briefcase-outline",
        activeIcon: "briefcase",
        key: "opportunities",
      },
      {
        title: "screen.candidates",
        url: "/candidates",
        icon: "people-outline",
        activeIcon: "people",
        key: "candidates",
      },
      {
        title: "screen.profile",
        url: "/my-profile",
        icon: "person-outline",
        activeIcon: "person",
        key: "profile",
      },
    ];
  }

  // Visitor - same as volunteer but with auth guard (handled in _layout.tsx)
  return [
    {
      title: "screen.explore",
      url: "/index",
      icon: "compass-outline",
      activeIcon: "compass",
      key: "explore",
    },
    {
      title: "screen.applications",
      url: "/applications",
      icon: "document-text-outline",
      activeIcon: "document-text",
      key: "applications",
    },
    {
      title: "screen.conversations",
      url: "/conversations",
      icon: "chatbubbles-outline",
      activeIcon: "chatbubbles",
      key: "conversations",
    },
    {
      title: "screen.profile",
      url: "/my-profile",
      icon: "person-outline",
      activeIcon: "person",
      key: "profile",
    },
  ];
};
