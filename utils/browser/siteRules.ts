import { addSiteHost, normalizeSiteHost, removeSiteHost } from './popups.ts';

type PopupRules = { popupAllowHosts: string[]; popupBlockHosts: string[] };
type SiteRules = PopupRules & { redirectBlockHosts: string[] };
export type PopupOverride = 'default' | 'allow' | 'block';

export function configuredSiteHosts(prefs: SiteRules): string[] {
  return [...new Set([...prefs.popupAllowHosts, ...prefs.popupBlockHosts, ...prefs.redirectBlockHosts])].sort();
}

export function popupOverride(prefs: PopupRules, host: string): PopupOverride {
  if (prefs.popupBlockHosts.includes(host)) return 'block';
  return prefs.popupAllowHosts.includes(host) ? 'allow' : 'default';
}

export function popupOverridePatch(prefs: PopupRules, host: string, mode: PopupOverride): PopupRules {
  const allow = removeSiteHost(prefs.popupAllowHosts, host);
  const block = removeSiteHost(prefs.popupBlockHosts, host);
  return {
    popupAllowHosts: mode === 'allow' ? addSiteHost(allow, host) : allow,
    popupBlockHosts: mode === 'block' ? addSiteHost(block, host) : block,
  };
}

export function hostFromAddress(raw: string): string {
  const match = /^(?:https?:\/\/)?(\[[a-f\d:.]+\]|[\w.-]+)(?::\d{1,5})?(?:[/?#][^\s\\]*)?$/i.exec(raw.trim());
  return match ? normalizeSiteHost(match[1]) : '';
}
