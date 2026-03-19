import { translations } from '../constants/translations';
import { useSettingsStore } from '../store/useSettingsStore';

export const useTranslation = () => {
  const language = useSettingsStore((state) => state.language) as keyof typeof translations;
  // Fallback to English if language not found
  return translations[language] || translations.English;
};
