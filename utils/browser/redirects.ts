import { hostFrom, normalizeSiteHost, registrablePart } from './popups.ts';
import { redirectSiteKey } from './siteRules.ts';

export type RedirectPair = [source: string, destination: string];

function redirectPairHost(address: string): string {
  const host = hostFrom(address, true);
  return redirectSiteKey(host) !== registrablePart(host) ? host : normalizeSiteHost(host);
}

export function redirectPair(source: string, destination: string): RedirectPair | null {
  const from = redirectPairHost(source);
  const to = redirectPairHost(destination);
  return from && to && redirectSiteKey(from) !== redirectSiteKey(to) ? [from, to] : null;
}

export function normalizeRedirectPairs(raw: unknown, blocked: readonly string[]): RedirectPair[] {
  if (!Array.isArray(raw)) return [];
  const pairs: RedirectPair[] = [];
  for (const entry of raw) {
    if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== 'string' || typeof entry[1] !== 'string') continue;
    const pair = redirectPair(entry[0], entry[1]);
    if (pair && blocked.includes(redirectSiteKey(pair[0])) && !pairs.some(([from, to]) => from === pair[0] && to === pair[1])) {
      pairs.push(pair);
    }
  }
  return pairs;
}
