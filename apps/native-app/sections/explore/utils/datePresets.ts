export type DatePreset = "today" | "thisWeek" | "next7Days" | "next30Days" | "any";

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

/**
 * Converts a date preset to actual date range
 */
export const getDateRangeFromPreset = (preset: DatePreset): DateRange => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch (preset) {
    case "today": {
      const endOfToday = new Date(today);
      endOfToday.setHours(23, 59, 59, 999);
      return {
        start: today,
        end: endOfToday,
      };
    }

    case "thisWeek": {
      // Start of week (Monday)
      const dayOfWeek = today.getDay();
      const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Adjust for Monday as start
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() + diff);
      startOfWeek.setHours(0, 0, 0, 0);

      // End of week (Sunday)
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      return {
        start: startOfWeek,
        end: endOfWeek,
      };
    }

    case "next7Days": {
      const start = today;
      const end = new Date(today);
      end.setDate(today.getDate() + 7);
      end.setHours(23, 59, 59, 999);

      return {
        start,
        end,
      };
    }

    case "next30Days": {
      const start = today;
      const end = new Date(today);
      end.setDate(today.getDate() + 30);
      end.setHours(23, 59, 59, 999);

      return {
        start,
        end,
      };
    }

    case "any":
    default:
      return {
        start: null,
        end: null,
      };
  }
};

/**
 * Get label for date preset (fallback - Portuguese)
 * Note: This is used as a fallback when translations are not available.
 * Components should use the localized version via useTranslation hook.
 */
export const getDatePresetLabel = (preset: DatePreset): string => {
  switch (preset) {
    case "today":
      return "Hoje";
    case "thisWeek":
      return "Esta semana";
    case "next7Days":
      return "Próximos 7 dias";
    case "next30Days":
      return "Próximos 30 dias";
    case "any":
    default:
      return "Qualquer data";
  }
};
