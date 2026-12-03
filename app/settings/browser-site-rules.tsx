import React from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { browserSettingsCopy } from '../../constants/browserSettingsCopy';
import { siteSheetCopy } from '../../constants/copy';
import { Card, ChipGroup, SettingsPage } from '../../components/settings/SettingsParts';
import { Button, ListRow, Toggle } from '../../components/ui';
import { addSiteHost, registrablePart, removeSiteHost } from '../../utils/browser/popups';
import { hostFromAddress, popupOverride, popupOverridePatch, type PopupOverride } from '../../utils/browser/siteRules';
import { useBrowserPrefs } from '../../utils/prefs/browser';

const copy = browserSettingsCopy.siteRules;
const popupChoices: { value: PopupOverride; label: string }[] = [
  { value: 'default', label: copy.useDefault },
  { value: 'allow', label: siteSheetCopy.allow },
  { value: 'block', label: siteSheetCopy.block },
];

export default function BrowserSiteRules() {
  const { site } = useLocalSearchParams<{ site?: string }>();
  const router = useRouter();
  const [prefs, setPrefs] = useBrowserPrefs();
  const host = hostFromAddress(typeof site === 'string' ? site : '');
  const key = registrablePart(host);
  const mode = popupOverride(prefs, host);
  const redirectsBlocked = prefs.redirectBlockHosts.includes(key);
  const redirectPatch = (hosts: string[], blocked: boolean) => blocked ? addSiteHost(hosts, key) : removeSiteHost(hosts, key);

  return (
    <SettingsPage title={host || browserSettingsCopy.blocking.siteRules}>
      <Stack.Screen options={{ headerShown: false }} />
      {host ? (
        <>
          <Card>
            <ChipGroup label={browserSettingsCopy.siteRules.popups} options={popupChoices} value={mode}
              onChange={(value) => setPrefs((p) => popupOverridePatch(p, host, value))} />
          </Card>
          <Card>
            <ListRow title={siteSheetCopy.redirectToggle} subtitle={siteSheetCopy.redirectHint}
              accessory={<Toggle value={redirectsBlocked} accessibilityLabel={siteSheetCopy.redirectToggle}
                onValueChange={(blocked) => setPrefs((p) => ({ redirectBlockHosts: redirectPatch(p.redirectBlockHosts, blocked) }))} />} />
          </Card>
          {mode !== 'default' || redirectsBlocked ? (
            <Button label={copy.reset} variant="secondary" onPress={() => {
              setPrefs((p) => ({ ...popupOverridePatch(p, host, 'default'), redirectBlockHosts: redirectPatch(p.redirectBlockHosts, false) }));
              router.back();
            }} />
          ) : null}
        </>
      ) : null}
    </SettingsPage>
  );
}
