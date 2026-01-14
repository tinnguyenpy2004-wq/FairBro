import { create } from 'zustand';
import { translations, Language } from '@/i18n/translations';

interface LanguageState {
  language: Language;
  t: typeof translations.en;
  setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: 'vi', // Default to Vietnamese
  t: translations.vi,
  setLanguage: (lang) => set({ 
    language: lang,
    t: translations[lang]
  }),
}));
