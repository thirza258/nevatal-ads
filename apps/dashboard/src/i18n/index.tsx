import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './locales/en.json';
import ru from './locales/ru.json';
import zhCN from './locales/zh-CN.json';
import ja from './locales/ja.json';
import id from './locales/id.json';
import es from './locales/es.json';

export type SupportedLocale = 'en' | 'ru' | 'zh-CN' | 'ja' | 'id' | 'es';

export interface LocaleMeta {
  locale: SupportedLocale;
  name: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
}

type NestedCatalog = {
  _meta: LocaleMeta;
  [key: string]: unknown;
};

const STORAGE_KEY = 'adcontrol_locale';

const RAW_CATALOGS: Record<SupportedLocale, NestedCatalog> = {
  en: en as NestedCatalog,
  ru: ru as NestedCatalog,
  'zh-CN': zhCN as NestedCatalog,
  ja: ja as NestedCatalog,
  id: id as NestedCatalog,
  es: es as NestedCatalog,
};

function flattenCatalog(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      out[path] = value;
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(out, flattenCatalog(value as Record<string, unknown>, path));
    }
  }
  return out;
}

const FLAT_CATALOGS: Record<SupportedLocale, Record<string, string>> = {
  en: flattenCatalog(RAW_CATALOGS.en),
  ru: flattenCatalog(RAW_CATALOGS.ru),
  'zh-CN': flattenCatalog(RAW_CATALOGS['zh-CN']),
  ja: flattenCatalog(RAW_CATALOGS.ja),
  id: flattenCatalog(RAW_CATALOGS.id),
  es: flattenCatalog(RAW_CATALOGS.es),
};

export const SUPPORTED_LOCALE_CODES: SupportedLocale[] = ['en', 'ru', 'zh-CN', 'ja', 'id', 'es'];

export const OG_LOCALE_MAP: Record<SupportedLocale, string> = {
  en: 'en_US',
  ru: 'ru_RU',
  'zh-CN': 'zh_CN',
  ja: 'ja_JP',
  id: 'id_ID',
  es: 'es_ES',
};

export const SUPPORTED_LOCALES: LocaleMeta[] = SUPPORTED_LOCALE_CODES.map(
  (code) => RAW_CATALOGS[code]._meta,
);

export function extractLocaleFromPath(pathname: string): {
  locale: SupportedLocale | null;
  basePath: string;
} {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const match = normalizedPath.match(/^\/(en|ru|zh-cn|zh|ja|id|es)(\/.*)?$/i);
  if (!match) {
    return { locale: null, basePath: normalizedPath || '/' };
  }
  const locale = normalizeLocale(match[1]);
  const rest = match[2] || '/';
  return { locale, basePath: rest.startsWith('/') ? rest : `/${rest}` };
}

export function localizePath(path: string, locale: SupportedLocale): string {
  const [withoutHash, hashPart] = path.split('#');
  const [rawPathname, searchPart] = (withoutHash || '/').split('?');
  const { basePath } = extractLocaleFromPath(rawPathname || '/');
  const prefix = locale === 'en' ? '' : `/${locale}`;
  const localizedPathname = `${prefix}${basePath === '/' && prefix ? '' : basePath}` || '/';
  const search = searchPart ? `?${searchPart}` : '';
  const hash = hashPart !== undefined ? `#${hashPart}` : '';
  return `${localizedPathname}${search}${hash}`;
}

export function normalizeLocale(input: string | null | undefined): SupportedLocale | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();

  if (lower === 'zh-cn' || lower === 'zh-hans' || lower === 'zh-sg' || lower === 'zh') {
    return 'zh-CN';
  }
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  if (lower === 'ru' || lower.startsWith('ru-')) return 'ru';
  if (lower === 'ja' || lower.startsWith('ja-')) return 'ja';
  if (lower === 'id' || lower.startsWith('id-') || lower === 'in' || lower.startsWith('in-')) {
    return 'id';
  }
  if (lower === 'es' || lower.startsWith('es-')) return 'es';
  return null;
}

function detectInitialLocale(): SupportedLocale {
  if (typeof window !== 'undefined') {
    const pathLocale = extractLocaleFromPath(window.location.pathname).locale;
    if (pathLocale) return pathLocale;

    try {
      const langParam = new URLSearchParams(window.location.search).get('lang');
      const queryLocale = normalizeLocale(langParam);
      if (queryLocale) return queryLocale;
    } catch (_) {
      // Ignore malformed search strings.
    }
  }

  try {
    const stored = normalizeLocale(window.localStorage.getItem(STORAGE_KEY));
    if (stored) return stored;
  } catch (_) {
    // Ignore storage access errors in restricted browser contexts.
  }

  if (typeof navigator !== 'undefined') {
    const candidates = Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];
    for (const candidate of candidates) {
      const matched = normalizeLocale(candidate);
      if (matched) return matched;
    }
  }

  return 'en';
}

let currentLocale: SupportedLocale =
  typeof window !== 'undefined' ? detectInitialLocale() : 'en';

export function getCurrentLocale(): SupportedLocale {
  return currentLocale;
}

export type TranslationVars = Record<string, string | number>;

function formatMessage(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

export function translateForLocale(
  locale: SupportedLocale,
  key: string,
  vars?: TranslationVars,
): string {
  const catalog = FLAT_CATALOGS[locale] ?? FLAT_CATALOGS.en;
  const template = catalog[key] ?? FLAT_CATALOGS.en[key] ?? key;
  return formatMessage(template, vars);
}

export function translate(key: string, vars?: TranslationVars): string {
  return translateForLocale(currentLocale, key, vars);
}

const STATUS_KEY_MAP: Record<string, string> = {
  active: 'status.active',
  paused: 'status.paused',
  draft: 'status.draft',
  scheduled: 'status.scheduled',
  expired: 'status.expired',
  archived: 'status.archived',
  pending: 'status.pending',
  approved: 'status.approved',
  reconciled: 'status.reconciled',
  rejected: 'status.rejected',
  disabled: 'status.disabled',
  suspended: 'status.suspended',
  unverified: 'status.unverified',
  verified: 'status.verified',
  in_review: 'status.inReview',
  inreview: 'status.inReview',
  published: 'status.published',
  running: 'status.running',
  closed: 'status.closed',
  reviewing: 'status.reviewing',
  eligible: 'status.eligible',
};

export function translateStatus(status: string, locale: SupportedLocale = currentLocale): string {
  const normalized = status.toLowerCase();
  const key = STATUS_KEY_MAP[normalized];
  if (key) return translateForLocale(locale, key);
  return status
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function translateRole(role: string, locale: SupportedLocale = currentLocale): string {
  const normalized = role.toLowerCase();
  const key = `roles.${normalized}`;
  const resolved = translateForLocale(locale, key);
  return resolved === key ? translateStatus(role, locale) : resolved;
}

export type TranslateFn = (key: string, vars?: TranslationVars) => string;

interface I18nContextValue {
  locale: SupportedLocale;
  setLocale: (next: SupportedLocale) => void;
  t: TranslateFn;
  tStatus: (status: string) => string;
  tRole: (role: string) => string;
  locales: LocaleMeta[];
  direction: 'ltr' | 'rtl';
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => detectInitialLocale());
  currentLocale = locale;

  useEffect(() => {
    const syncFromLocation = () => {
      const pathLocale = extractLocaleFromPath(window.location.pathname).locale;
      if (pathLocale && pathLocale !== currentLocale) {
        currentLocale = pathLocale;
        setLocaleState(pathLocale);
        return;
      }
      const langParam = new URLSearchParams(window.location.search).get('lang');
      const queryLocale = normalizeLocale(langParam);
      if (queryLocale && queryLocale !== currentLocale) {
        currentLocale = queryLocale;
        setLocaleState(queryLocale);
      }
    };
    window.addEventListener('popstate', syncFromLocation);
    return () => window.removeEventListener('popstate', syncFromLocation);
  }, []);

  useEffect(() => {
    currentLocale = locale;
    const meta = RAW_CATALOGS[locale]?._meta ?? RAW_CATALOGS.en._meta;
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = meta.direction;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch (_) {
      // Ignore storage write errors in restricted contexts.
    }
  }, [locale]);

  const setLocale = useCallback((next: SupportedLocale) => {
    currentLocale = next;
    setLocaleState(next);
  }, []);

  const t = useCallback<TranslateFn>(
    (key, vars) => translateForLocale(locale, key, vars),
    [locale],
  );

  const tStatus = useCallback(
    (status: string) => translateStatus(status, locale),
    [locale],
  );

  const tRole = useCallback(
    (role: string) => translateRole(role, locale),
    [locale],
  );

  const direction = RAW_CATALOGS[locale]?._meta?.direction ?? 'ltr';

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t,
      tStatus,
      tRole,
      locales: SUPPORTED_LOCALES,
      direction,
    }),
    [direction, locale, setLocale, t, tRole, tStatus],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const value = useContext(I18nContext);
  if (!value) {
    return {
      locale: currentLocale,
      setLocale: () => {},
      t: translate,
      tStatus: translateStatus,
      tRole: translateRole,
      locales: SUPPORTED_LOCALES,
      direction: 'ltr',
    };
  }
  return value;
}
