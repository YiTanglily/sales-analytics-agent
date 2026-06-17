// this  file prepare for all pages translation.

import { createContext, useContext, useState, useEffect } from "react";
import { translateLanguage, type Language } from "./languageTrans";

// define context category
type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  getText: (key: keyof typeof translateLanguage.english) => string;
};

// make a container
const LanguageContext = createContext<LanguageContextType | null>(null);
// the defualt value is null

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(
    () => (localStorage.getItem("language") as Language) || "english",
  );
  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  // get the match language words
  const getText = (key: keyof typeof translateLanguage.english) => {
    const dict = translateLanguage[language] || translateLanguage.english;
    return dict[key];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, getText }}>
      {children}
    </LanguageContext.Provider>
  );
}
//  get the language state

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context)
    throw new Error("useLanguage have to be used inside the languageprovider");
  return context;
}
