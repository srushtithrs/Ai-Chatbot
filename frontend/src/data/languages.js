export const LANGUAGE_OPTIONS = [
  { id: "auto", label: "Auto-Detect", native: "Auto", speechCode: "en-US" },
  { id: "english", label: "English", native: "EN", speechCode: "en-US" },
  { id: "kannada", label: "ಕನ್ನಡ (Kannada)", native: "ಕನ್ನಡ", speechCode: "kn-IN" },
  { id: "hindi", label: "हिन्दी (Hindi)", native: "हिन्दी", speechCode: "hi-IN" }
];

export const TECH_GLOSSARY = [
  { en: "Database", kn: "ದತ್ತಸಂಚಯ", hi: "डेटाबेस" },
  { en: "Algorithm", kn: "ಕ್ರಮಾವಳಿ", hi: "एल्गोरिदम" },
  { en: "Function", kn: "ಕಾರ್ಯ", hi: "फ़ंक्शन" },
  { en: "Loop", kn: "ಆವರ್ತನೆ", hi: "लूप" },
  { en: "Variable", kn: "ಚರ", hi: "चर" },
  { en: "Operating System", kn: "ಕಾರ್ಯಾಚರಣಾ ವ್ಯವಸ್ಥೆ", hi: "ऑपरेटिंग सिस्टम" },
  { en: "Array", kn: "ಸರಣಿ", hi: "ऐरे (सारणी)" },
  { en: "Recursion", kn: "ಪುನರಾವರ್ತನೆ", hi: "रिकर्शन" }
];

export const MULTILINGUAL_PROMPTS = [
  "DBMS ಅಂದರೆ ಏನು?",
  "ಜಾವಾದಲ್ಲಿ ಲೂಪ್ ಎಂದರೇನು?",
  "जावा में लूप क्या होता है?",
  "DBMS क्या है?",
  "Java loop andre enu?"
];

const LANG_STORAGE_KEY = "edubot_language";

export function getSavedLanguage() {
  try {
    const student = JSON.parse(localStorage.getItem("edubot_student") || "null");
    if (student?.preferred_language) return student.preferred_language;
  } catch {
    // Ignore invalid JSON
  }
  return localStorage.getItem(LANG_STORAGE_KEY) || "english";
}

export function saveLocalLanguage(lang) {
  localStorage.setItem(LANG_STORAGE_KEY, lang);
  try {
    const raw = localStorage.getItem("edubot_student");
    if (raw) {
      const student = JSON.parse(raw);
      student.preferred_language = lang;
      localStorage.setItem("edubot_student", JSON.stringify(student));
    }
  } catch {
    // Ignore invalid JSON
  }
}

export function getSpeechLang(langId) {
  const found = LANGUAGE_OPTIONS.find((l) => l.id === langId);
  return found ? found.speechCode : "en-US";
}

export function formatLanguageName(langId) {
  const found = LANGUAGE_OPTIONS.find((l) => l.id === langId);
  return found ? found.label : "English";
}
