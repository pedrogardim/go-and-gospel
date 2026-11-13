import { UserVariant } from "@/user/application/useUserVariant";

export type NavigationOption = {
  title: string;
  url: string;
  icon: string;
  activeIcon: string;
  key: string;
};

export const getNavigationOptions = (userType: UserVariant): NavigationOption[] => {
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
        url: "/applications",
        icon: "people-outline",
        activeIcon: "people",
        key: "applications",
      },
      {
        title: "screen.ministries",
        url: "/ministries",
        icon: "business-outline",
        activeIcon: "business",
        key: "ministries",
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

  // Visitor / volunteer: events wall + ministries directory (auth on other tabs for visitors)
  return [
    {
      title: "screen.events",
      url: "/index",
      icon: "calendar-outline",
      activeIcon: "calendar",
      key: "explore",
    },
    {
      title: "screen.ministries",
      url: "/ministries",
      icon: "business-outline",
      activeIcon: "business",
      key: "ministries",
    },
    {
      title: "screen.applications",
      url: "/applications",
      icon: "document-text-outline",
      activeIcon: "document-text",
      key: "applications",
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
