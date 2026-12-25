import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import ar from "@/translations/ar.json";
import en from "@/translations/en.json";
import fr from "@/translations/fr.json";

import { STORAGE_KEYS } from "./constants";

export type SupportedLanguage = "en" | "fr" | "ar";

export const SUPPORTED_LANGUAGES: {
    code: SupportedLanguage;
    label: string;
}[] = [
    { code: "en", label: "English" },
    { code: "fr", label: "Français" },
    { code: "ar", label: "العربية" },
];

const RTL_LANGUAGES: SupportedLanguage[] = ["ar"];

function isSupported(value: string | null): value is SupportedLanguage {
    return value === "en" || value === "fr" || value === "ar";
}

/**
 * Arabic reverses the whole layout. Setting `dir` on <html> is what makes
 * Tailwind's logical utilities (ms-*, me-*, ps-*, text-start) flip, so every
 * screen inherits RTL without a single conditional.
 */
function applyDocumentLanguage(lng: string): void {
    const base = (lng.split("-")[0] ?? "en") as SupportedLanguage;
    document.documentElement.lang = base;
    document.documentElement.dir = RTL_LANGUAGES.includes(base) ? "rtl" : "ltr";
}

export async function initI18n(): Promise<void> {
    const stored = localStorage.getItem(STORAGE_KEYS.language);
    const lng = isSupported(stored) ? stored : "en";

    await i18n.use(initReactI18next).init({
        resources: {
            en: { translation: en },
            fr: { translation: fr },
            ar: { translation: ar },
        },
        lng,
        fallbackLng: "en",
        interpolation: { escapeValue: false },
    });

    applyDocumentLanguage(lng);
    i18n.on("languageChanged", applyDocumentLanguage);
}

export async function changeLanguage(lng: SupportedLanguage): Promise<void> {
    await i18n.changeLanguage(lng);
    localStorage.setItem(STORAGE_KEYS.language, lng);
}

/** The active language, normalised to a bare code ("en-GB" → "en"). */
export function currentLanguage(): SupportedLanguage {
    const base = i18n.language?.split("-")[0];
    return isSupported(base ?? null) ? (base as SupportedLanguage) : "en";
}

export default i18n;
