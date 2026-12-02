import React, { useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { browserSettingsCopy } from '../../constants/browserSettingsCopy';
import { Card, InputSheet, SettingsPage } from '../../components/settings/SettingsParts';
import { HostList } from '../../components/browser/HostList';
import { ListRow } from '../../components/ui';
import { addSiteHost } from '../../utils/browser/popups';
import { redirectHostFromAddress } from '../../utils/browser/redirects';
import { useBrowserPrefs } from '../../utils/prefs/browser';

export default function BrowserRedirectSites() {
  const router = useRouter();
  const [prefs, setPrefs] = useBrowserPrefs();
  const [addOpen, setAddOpen] = useState(false);
  const c = browserSettingsCopy.redirects;

  return (
    <SettingsPage title={browserSettingsCopy.blocking.redirectSites}>
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <ListRow icon="plus" title={c.addSite} onPress={() => setAddOpen(true)} />
      </Card>
      <HostList
        hosts={prefs.redirectBlockHosts}
        empty={{ icon: 'shield', ...c.empty }}
        searchable={prefs.redirectBlockHosts.length > 5}
        subtitle={(host) => {
          const count = prefs.redirectAllowPairs.filter(([from]) => from === host).length;
          return count ? c.count(count) : undefined;
        }}
        onOpen={(host) => router.push({ pathname: '/settings/browser-redirect-site', params: { host } })}
      />
      <InputSheet
        visible={addOpen}
        title={c.addSite}
        subtitle={c.addHint}
        initial=""
        placeholder="example.com"
        submitLabel="Add"
        validate={(raw) => (redirectHostFromAddress(raw) ? null : c.invalidSite)}
        onClose={() => setAddOpen(false)}
        onSubmit={(raw) => {
          const host = redirectHostFromAddress(raw);
          setPrefs((p) => ({ redirectBlockHosts: addSiteHost(p.redirectBlockHosts, host) }));
          setAddOpen(false);
        }}
      />
    </SettingsPage>
  );
}
