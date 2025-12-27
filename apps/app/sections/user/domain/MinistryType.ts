import { MaterialIconType } from "@/components/ui/foundation/Icon";
import colors from "tailwindcss/colors";
import { t } from "i18next";

export type MinistryTypeData = {
  color: keyof typeof colors;
  icon: MaterialIconType;
};

export const ministryTypes = {
  volunteer: { icon: "hand-heart", color: "blue" },
  missionary: { icon: "airplane", color: "indigo" },
  evangelist: { icon: "bullhorn", color: "purple" },
  church: { icon: "church", color: "red" },
  association: { icon: "account-group", color: "orange" },
  foundation: { icon: "hand-coin-outline", color: "amber" },
  ngo: { icon: "earth", color: "green" },
  ministry: { icon: "cross", color: "teal" },
  rehab: { icon: "hospital-building", color: "cyan" },
  women: { icon: "human-female", color: "pink" },
  media: { icon: "television", color: "sky" },
  "mission-agency": { icon: "map-marker-multiple", color: "violet" },
  fraternity: { icon: "handshake", color: "fuchsia" },
  denomination: { icon: "church", color: "rose" },
  organization: { icon: "office-building", color: "lime" },
  bookstore: { icon: "book-open-variant", color: "emerald" },
  "record-label": { icon: "album", color: "yellow" },
  business: { icon: "briefcase", color: "neutral" },
  "school-university": { icon: "school", color: "blue" },
  seminary: { icon: "book-education", color: "indigo" },
  sports: { icon: "soccer", color: "green" },
} as const;

export type MinistryType = keyof typeof ministryTypes;

export const ministryTypesWithLocale = Object.entries(ministryTypes).map(([key, value]) => ({
  ...value,
  value: key,
  label: t(`ministry.types.${key}`),
}));

// This is a type checker of all the values in the ministryTypes object
const ministryTypeArray: MinistryTypeData[] = Object.values(ministryTypes);
