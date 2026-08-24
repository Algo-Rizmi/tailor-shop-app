import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en';
import fa from './locales/fa';
import ar from './locales/ar';
import nl from './locales/nl';
import fr from './locales/fr';

export type LanguageCode = 'en' | 'fa' | 'ar' | 'nl' | 'fr';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  isRTL: boolean;
}

// Each language's name is shown in its own script — someone who doesn't
// read English yet should still recognize their own language immediately.
export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', isRTL: false },
  { code: 'fa', nativeName: 'فارسی', isRTL: true },
  { code: 'ar', nativeName: 'العربية', isRTL: true },
  { code: 'nl', nativeName: 'Nederlands', isRTL: false },
  { code: 'fr', nativeName: 'Français', isRTL: false },
];

export function isRTLLanguage(code: LanguageCode): boolean {
  return LANGUAGES.find((l) => l.code === code)?.isRTL ?? false;
}

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: {
    en: { translation: en },
    fa: { translation: fa },
    ar: { translation: ar },
    nl: { translation: nl },
    fr: { translation: fr },
  },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
