import React from 'react';
import { Globe } from 'lucide-react';
import { SupportedLocale, useI18n } from '../i18n';

interface LanguageSwitcherProps {
  variant?: 'dashboard' | 'learning' | 'login';
  className?: string;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dashboard',
  className = '',
}) => {
  const { locale, setLocale, locales } = useI18n();

  const wrapperClass =
    variant === 'learning'
      ? 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 shadow-sm'
      : variant === 'login'
      ? 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700'
      : 'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors';

  const selectClass =
    'bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer pr-1';

  return (
    <label className={`${wrapperClass} ${className}`.trim()}>
      <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
      <span className="sr-only">Language</span>
      <select
        aria-label="Language"
        value={locale}
        onChange={(e) => setLocale(e.target.value as SupportedLocale)}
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
