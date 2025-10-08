import { getLocales } from "expo-localization";
import { initReactI18next } from "react-i18next";
import i18n from "i18next";
import dayjs from "dayjs";
import localizedFormat from "dayjs/plugin/localizedFormat";
import duration from "dayjs/plugin/duration";
import relativeTime from "dayjs/plugin/relativeTime";

import "dayjs/locale/es";

import en from "@/assets/locales/en.json";
import es from "@/assets/locales/es.json";
import pt from "@/assets/locales/pt.json";

// Obtener idioma de forma segura (compatible con SSR)
const getLanguageCode = () => {
  try {
    const locales = getLocales();
    return locales?.[0]?.languageCode || "en";
  } catch (error) {
    // En el servidor o cuando getLocales falla, usar inglés por defecto
    return "en";
  }
};

const language = getLanguageCode();

dayjs.extend(localizedFormat);
dayjs.extend(duration);
dayjs.extend(relativeTime);

dayjs.locale(language);

i18n.use(initReactI18next).init({
  compatibilityJSON: "v3",
  resources: { en, es, pt },
  fallbackLng: "en",
  lng: language,
  interpolation: {
    prefix: "{",
    suffix: "}",
    escapeValue: false,
  },
});
