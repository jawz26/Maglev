import React from 'react';
import { browserSettingsCopy } from '../../constants/browserSettingsCopy';
import type { BlockedRedirect } from '../../utils/browser/redirects';
import { ListRow, Sheet } from '../ui';

const c = browserSettingsCopy.redirects;

export function RedirectActionsSheet({ redirect, onClose, onOpen, onAllow, onCopy }: {
  redirect: BlockedRedirect | null;
  onClose: () => void;
  onOpen: () => void;
  onAllow?: () => void;
  onCopy?: () => void;
}) {
  return (
    <Sheet visible={redirect != null} onClose={onClose} title={c.options}
      subtitle={redirect ? c.fromTo(...redirect.pair) : undefined}>
      <ListRow icon="link" title={c.openOnce} onPress={onOpen} />
      {onAllow ? <ListRow icon="check" title={c.alwaysAllow} onPress={onAllow} /> : null}
      {onCopy ? <ListRow icon="copy" title={c.copyLink} onPress={onCopy} /> : null}
    </Sheet>
  );
}
