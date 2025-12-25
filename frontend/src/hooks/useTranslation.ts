import { useLanguage } from '../contexts/LanguageContext';
import { translations, Translations } from '../lib/translations';

export function useTranslation(): Translations {
  const { currentLanguage } = useLanguage();
  
  // Get translations for current language, fallback to English if not available
  return translations[currentLanguage.code] || translations.en;
}
