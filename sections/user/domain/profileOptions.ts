import { MaterialIconType } from "@/components/ui/foundation/Icon";
import { Href } from "expo-router";

export type ProfileActions = "logout" | "openVerificationCode" | "openHelp";

export type ProfileOptionSection = {
  label?: string;
  items: {
    icon: MaterialIconType;
    label: string;
    href?: Href;
    action?: ProfileActions;
    disabled?: boolean;
  }[];
};

export type ProfileOption = ProfileOptionSection[];

export const getProfileOptions = (profile: any): ProfileOption => {
  const isOrg = profile?.type === "organization" || !!profile?.org_name;
  const isVerified = profile?.is_verified;

  const sections: ProfileOptionSection[] = [
    {
      label: "user.profile.sections.account",
      items: [
        {
          icon: "account-edit" as MaterialIconType,
          label: "user.profile.options.edit",
          href: "/profile/edit", // Assuming this path
        },
        ...(!isVerified ? [{
          icon: "check-decagram" as MaterialIconType,
          label: "user.profile.options.verify",
          action: "openVerificationCode" as ProfileActions,
        }] : []),
      ],
    },
    {
      label: "user.profile.sections.support",
      items: [
        {
          icon: "help-circle" as MaterialIconType,
          label: "user.profile.options.help",
          action: "openHelp" as ProfileActions,
        },
      ],
    },
    {
      items: [
        {
          icon: "logout" as MaterialIconType,
          label: "user.profile.options.logout",
          action: "logout" as ProfileActions,
        },
      ],
    },
  ];

  return sections;
};

export const getPublicProfileOptions = (profile: any): ProfileOption => {
  return [
    {
      items: [
        {
          icon: "share-variant" as MaterialIconType,
          label: "common.share",
          action: "share" as any, // Placeholder for future share action
        },
      ],
    },
  ];
};

export const profileOptions = [
  { label: "user.profile.type.volunteer", value: "volunteer" },
  { label: "user.profile.type.organization", value: "organization" },
];
