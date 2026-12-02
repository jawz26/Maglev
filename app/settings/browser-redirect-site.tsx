import React, { useState } from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { browserSettingsCopy } from '../../constants/browserSettingsCopy';
import { Caption, Card, InputSheet, Section, SettingsPage } from '../../components/settings/SettingsParts';
import { Button, ListRow } from '../../components/ui';
import { removeSiteHost } from '../../utils/browser/popups';
import { redirectHostFromAddress } from '../../utils/browser/redirects';
import { useBrowserPrefs } from '../../utils/prefs/browser';

const c = browserSettingsCopy.redirects;

export default function BrowserRedirectSite() {
  const router = useRouter();
  const { host = '' } = useLocalSearchParams<{ host?: string }>();
  const [prefs, setPrefs] = useBrowserPrefs();
  const [addOpen, setAddOpen] = useState(false);
  const blocked = prefs.redirectBlockHosts.includes(host);
  const destinations = prefs.redirectAllowPairs.filter(([source]) => source === host).map(([, to]) => to);

  return (
    <SettingsPage title={host || browserSettingsCopy.blocking.redirectSites}>
      <Stack.Screen options={{ headerShown: false }} />
      {blocked ? (
        <>
          <Section title={c.destinations}>
            <Caption>{destinations.length ? c.allowedFrom(host) : c.noDestinations}</Caption>
            {destinations.length ? (
              <Card>
                {destinations.map((destination) => (
                  <ListRow
                    key={destination}
                    title={destination}
                    accessory={
                      <Button label="Remove" variant="ghost" accessibilityLabel={c.removeDestination(destination)}
                        onPress={() => setPrefs((p) => ({
                          redirectAllowPairs: p.redirectAllowPairs.filter(([from, to]) => from !== host || to !== destination),
                        }))}
                      />
                    }
                  />
                ))}
              </Card>
            ) : null}
            <Button label={c.addDestination} icon="plus" variant="secondary" fullWidth onPress={() => setAddOpen(true)} />
          </Section>
          <Button label={c.stopBlocking} variant="danger" fullWidth onPress={() => {
            setPrefs((p) => ({ redirectBlockHosts: removeSiteHost(p.redirectBlockHosts, host) }));
            router.back();
          }} />
          {destinations.length ? <Caption>{c.stopBlockingHint}</Caption> : null}
        </>
      ) : null}
      <InputSheet
        visible={addOpen && blocked}
        title={c.addDestination}
        subtitle={c.addDestinationHint(host)}
        initial=""
        placeholder="example.com"
        submitLabel="Add"
        validate={(raw) => {
          const destination = redirectHostFromAddress(raw);
          if (!destination) return c.invalidSite;
          if (destination === host) return c.sameDestination;
          return destinations.includes(destination) ? c.duplicateDestination : null;
        }}
        onClose={() => setAddOpen(false)}
        onSubmit={(raw) => {
          const destination = redirectHostFromAddress(raw);
          setPrefs((p) => ({ redirectAllowPairs: [...p.redirectAllowPairs, [host, destination]] }));
          setAddOpen(false);
        }}
      />
    </SettingsPage>
  );
}
