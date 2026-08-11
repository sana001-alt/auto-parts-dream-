import React from "react";
import { useLanguage } from "../lib/LanguageContext";
import { Globe, ChevronDown } from "lucide-react";
import { Language } from "../lib/translations";

interface LanguageSelectorProps {
  variant?: "light" | "dark";
}

export default function LanguageSelector({ variant = "light" }: LanguageSelectorProps) {
  const { language, setLanguage } = useLanguage();

  const languages: { code: Language; label: string; nativeLabel: string }[] = [
    { code: "en", label: "English", nativeLabel: "English" },
    { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
    { code: "hi", label: "Hindi", nativeLabel: "हिंदी" }
  ];

  const isLight = variant === "light";

  return (
    <div className="relative inline-flex flex-row items-center" id="language-selector-wrapper">
      <div className={`flex flex-row items-center gap-1.5 rounded-full py-1 px-3 shadow-xs transition-all cursor-pointer group ${
        isLight
          ? "bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-slate-800"
          : "bg-slate-800/90 hover:bg-slate-700/90 backdrop-blur-md border border-slate-600/60 text-slate-100 hover:border-slate-500"
      }`}>
        <Globe size={13} className={isLight ? "text-[#2563EB]" : "text-sky-400"} />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as Language)}
          className={`bg-transparent text-[11px] font-extrabold focus:outline-none cursor-pointer border-none pr-0.5 pl-0.5 appearance-none select-none ${
            isLight ? "text-slate-800" : "text-slate-100"
          }`}
          id="language-select"
          style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
        >
          {languages.map((lang) => (
            <option key={lang.code} value={lang.code} className={isLight ? "bg-white text-slate-900 text-xs" : "bg-slate-900 text-white text-xs font-semibold"}>
              {lang.nativeLabel}
            </option>
          ))}
        </select>
        <ChevronDown size={10} className={isLight ? "text-slate-500 shrink-0 pointer-events-none" : "text-slate-300 shrink-0 pointer-events-none group-hover:translate-y-0.5 transition-transform"} />
      </div>
    </div>
  );
}
