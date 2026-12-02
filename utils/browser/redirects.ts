import { normalizeSiteHost } from './popups.ts';

export type RedirectPair = [source: string, destination: string];
export type BlockedRedirect = { url: string; pair: RedirectPair };

export function redirectHostFromAddress(raw: string): string {
  const site = /^(?:https?:\/\/)?(\[[a-f\d:.]+\]|[\w.-]+)(?::\d{1,5})?(?:[/?#][^\s\\]*)?$/i.exec(raw.trim());
  return site ? normalizeSiteHost(site[1]) : '';
}

export function redirectFromWebLink(source: string, url: string): BlockedRedirect | null {
  if (!/^https?:\/\//i.test(url)) return null;
  const from = normalizeSiteHost(source);
  const to = normalizeSiteHost(url);
  return from && to && from !== to ? { url, pair: [from, to] } : null;
}

export function normalizeRedirectPairs(raw: unknown, blocked: readonly string[]): RedirectPair[] {
  if (!Array.isArray(raw)) return [];
  const pairs: RedirectPair[] = [];
  for (const item of raw) {
    if (!Array.isArray(item) || item.length !== 2 || typeof item[0] !== 'string' || typeof item[1] !== 'string') continue;
    const source = normalizeSiteHost(item[0]);
    const destination = normalizeSiteHost(item[1]);
    if (blocked.includes(source) && destination && destination !== source && !pairs.some(([a, b]) => a === source && b === destination)) {
      pairs.push([source, destination]);
    }
  }
  return pairs;
}
