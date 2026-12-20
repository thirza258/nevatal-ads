import { useEffect } from 'react';
import {
  extractLocaleFromPath,
  localizePath,
  OG_LOCALE_MAP,
  SUPPORTED_LOCALE_CODES,
  useI18n,
} from '../i18n';

export const DEFAULT_TITLE = 'AdControl Learning — practical marketing skills';
export const DEFAULT_DESCRIPTION =
  'Free, practical courses on digital marketing, discovery, paid growth, affiliate publishing, and honest measurement from AdControl.';

export function canonicalOrigin(): string {
  return window.location.origin.replace(/\/+$/, '');
}

function upsertMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function upsertCanonical(href: string | null) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement('link');
    element.rel = 'canonical';
    document.head.appendChild(element);
  }
  element.href = href;
}

function syncHreflangAlternates(origin: string, basePath: string | null) {
  document.head
    .querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')
    .forEach((node) => node.remove());

  if (!basePath) return;

  const appendAlternate = (hreflang: string, href: string) => {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = hreflang;
    link.href = href;
    document.head.appendChild(link);
  };

  appendAlternate('x-default', `${origin}${basePath}`);
  for (const code of SUPPORTED_LOCALE_CODES) {
    appendAlternate(code, `${origin}${localizePath(basePath, code)}`);
  }
}

function syncOgLocaleAlternates(activeLocale: string, noindex: boolean) {
  document.head
    .querySelectorAll<HTMLMetaElement>('meta[property="og:locale:alternate"]')
    .forEach((node) => node.remove());

  if (noindex) return;

  for (const code of SUPPORTED_LOCALE_CODES) {
    if (code === activeLocale) continue;
    const meta = document.createElement('meta');
    meta.setAttribute('property', 'og:locale:alternate');
    meta.setAttribute('content', OG_LOCALE_MAP[code]);
    document.head.appendChild(meta);
  }
}

export interface SeoOptions {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
  type?: 'website' | 'article';
}

export function useSeo({ title, description, path, noindex = false, type = 'website' }: SeoOptions) {
  const { locale, direction } = useI18n();

  useEffect(() => {
    const fullTitle = title === DEFAULT_TITLE ? title : `${title} — AdControl Learning`;
    document.title = fullTitle;
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;

    const origin = canonicalOrigin();
    const { basePath } = extractLocaleFromPath(path || window.location.pathname);
    const localizedPath = localizePath(basePath, locale);
    const canonical = noindex ? null : `${origin}${localizedPath}`;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:site_name', 'AdControl Learning');
    upsertMeta('property', 'og:locale', OG_LOCALE_MAP[locale]);
    if (canonical) upsertMeta('property', 'og:url', canonical);
    upsertCanonical(canonical);
    syncHreflangAlternates(origin, noindex ? null : basePath);
    syncOgLocaleAlternates(locale, noindex);
  }, [description, direction, locale, noindex, path, title, type]);
}
