import React from 'react';
import { Globe } from 'lucide-react';
import { SupportedLocale, useI18n } from '../i18n';

interface LanguageSwitcherProps {
  variant?: 'dashboard' | 'learning' | 'login';
  className?: string;
  onLocaleChange?: (next: SupportedLocale) => void;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dashboard',
  className = '',
  onLocaleChange,
}) => {
  const { locale, setLocale, locales } = useI18n();

  const wrapperClass =
    variant === 'learning'
      ? 'relative inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:border-slate-300'
      : variant === 'login'
      ? 'relative inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700'
      : 'relative inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors';

  const selectClass =
    'bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer pr-1';

  const handleChange = (next: SupportedLocale) => {
    setLocale(next);
    onLocaleChange?.(next);
  };

  return (
    <label className={`${wrapperClass} ${className}`.trim()}>
      <Globe className="w-3.5 h-3.5 text-teal-700 shrink-0 pointer-events-none" aria-hidden="true" />
      <span className="sr-only">Language</span>
      <select
        aria-label="Language"
        value={locale}
        onChange={(e) => handleChange(e.target.value as SupportedLocale)}
        className={selectClass}
      >
        {locales.map((item) => (
          <option key={item.locale} value={item.locale}>
            {item.nativeName}
          </option>
        ))}
      </select>
    </label>
  );
};
