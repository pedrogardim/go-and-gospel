import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/pt";
import "dayjs/locale/es";

dayjs.extend(relativeTime);

/**
 * Formats a date as relative time (e.g., "há 2 horas", "há 3 dias")
 * Uses the current i18n locale if available
 */
export const formatRelativeTime = (
  date: string | Date | null | undefined,
  locale: string = "pt"
): string => {
  if (!date) return "";

  // Set locale for dayjs
  const currentLocale = locale === "es" ? "es" : locale === "en" ? "en" : "pt";
  dayjs.locale(currentLocale);

  const now = dayjs();
  const targetDate = dayjs(date);
  const diffInMinutes = now.diff(targetDate, "minute");

  // For very recent times (less than 1 minute), show localized "now"
  if (diffInMinutes < 1) {
    return locale === "es" ? "ahora" : locale === "en" ? "just now" : "agora";
  }

  // Use dayjs relativeTime
  return targetDate.fromNow();
};


