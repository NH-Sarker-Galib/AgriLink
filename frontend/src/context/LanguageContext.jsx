
import { createContext, useContext, useEffect, useState } from "react";

export const LanguageContext = createContext(null);

const translations = {
  en: {
    home: "Home",
    browseCrops: "Browse Crops",
    aiRecommendations: "AI Recommendations",
    dashboard: "Dashboard",
    login: "Login",
    getStarted: "Get Started",
    logout: "Logout",
    user: "User",
    member: "Member",
    language: "Language",
    fromFarm: "FROM FARM TO HOME",
  },

  bn: {
    home: "হোম",
    browseCrops: "ফসল দেখুন",
    aiRecommendations: "AI সুপারিশ",
    dashboard: "ড্যাশবোর্ড",
    login: "লগইন",
    getStarted: "শুরু করুন",
    logout: "লগআউট",
    user: "ব্যবহারকারী",
    member: "সদস্য",
    language: "ভাষা",
    fromFarm: "খামার থেকে ঘরে",
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("agrilink-language") || "en";
  });

  useEffect(() => {
    localStorage.setItem("agrilink-language", language);
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((current) => (current === "en" ? "bn" : "en"));
  };

  const t = (key) => translations[language]?.[key] || key;

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, toggleLanguage, t }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }

  return context;
}
