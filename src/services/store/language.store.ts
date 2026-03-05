import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translations, Language } from '@/i18n/translations';

interface LanguageState {
  language: Language;
  t: typeof translations.en;
  setLanguage: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: 'vi', // Default to Vietnamese
      t: translations.vi,
      setLanguage: (lang) => set({ 
        language: lang,
        t: translations[lang]
      }),
    }),
    {
      name: 'language-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ language: state.language }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.setLanguage(state.language);
        }
      },
    }
  )
);
