export const navigationOptions = [
  {
    title: "screen.home",
    url: "/index",
    icon: "home-outline",
    activeIcon: "home",
    key: "index",
  },
  {
    title: "screen.explore",
    url: "/explore",
    icon: "compass-outline",
    activeIcon: "compass",
    key: "explore",
  },
  {
    title: "screen.applications",
    url: "/applications",
    icon: "chat-outline",
    activeIcon: "chat",
    key: "applications",
  },
  {
    title: "screen.opportunities",
    url: "/opportunities",
    icon: "handshake-outline",
    activeIcon: "handshake",
    key: "opportunities",
  },
  {
    title: "screen.profile",
    url: "/my-profile",
    icon: "account-outline",
    activeIcon: "account",
    key: "profile",
  },
] as const;
