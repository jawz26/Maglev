# Redirect chooser Android verification

Maglev PR `1.4-pr.21` (`com.maglev.pr`) on an Android 15 emulator. The results cover the combined chooser and saved-exception candidate `02897dc8`, built on `dev` at `ed92cb19` with #380 and #499 included. The signed test build came from `5aca03d8`. The candidate is ahead of the commits currently published in the two PRs. [Private build and CI run](https://github.com/jawz26/Maglev-issue-169/actions/runs/47405777685)

## What happens when a link opens another app

With redirect blocking enabled for `t.me`, opening Telegram News and waiting without pressing its app button leaves the page in Maglev and shows **Redirect blocked**. Site settings shows **Another app**, with opening again unavailable. An explicit tap on **View in Telegram** still follows the existing app-link policy and brings the installed Telegram app to the foreground with the switch on or off. With the switch off, an automatic app request follows Maglev’s existing app-opening policy. [Telegram News](https://t.me/telegram)

| Scenario | Android result | Evidence |
| --- | --- | --- |
| Telegram installed, blocking on, automatic request | Telegram News stayed in Maglev and the quiet indicator appeared. | [Toolbar](screens/24-app-handoff-toolbar.png) · [Site settings](screens/25-app-handoff-unavailable.png) |
| Telegram installed, blocking off, automatic request | Telegram News stayed in Maglev under the usual app-opening policy. | [Switch-off page](screens/26-app-handoff-switch-off.png) |
| Telegram installed, deliberate tap | `org.telegram.messenger.web` became Android’s foreground package with the switch on and off. | [Switch on](screens/27-app-installed-direct-tap-on.png) · [Switch off](screens/27-app-installed-direct-tap-off.png) · [Foreground log](telegram-foreground.txt) |
| Telegram uninstalled, deliberate tap | **View in Telegram** left Maglev in the foreground. The page’s separate **Preview channel** link opened its web view with the switch on and off. | [Button with switch on](screens/28-app-absent-direct-tap-on.png) · [Web preview on](screens/29-app-absent-web-preview-on.png) · [Web preview off](screens/29-app-absent-web-preview-off.png) |
| App missing, explicit link with a same-site web fallback | The controlled browser fallback loaded after a tap with the switch on and off. | [Switch on](screens/30-direct-app-link-fallback-on.png) · [Switch off](screens/30-direct-app-link-fallback-off.png) · [Fixture requests](fixture-requests.jsonl) |

Telegram was signed out, so the foreground captures show its welcome screen.

## Browser cases checked

| Case | Confirmed behavior | Evidence |
| --- | --- | --- |
| Fresh setup and toggle | The site rule defaults to off. Off restores normal navigation. Switching off from the open sheet clears pending choices immediately, and switching on does not revive old choices. | [Default off](screens/01b-new-site-default-off.png) · [Switch off](screens/03b-site-settings-switch-off.png) · [Switch back on](screens/03c-site-settings-switch-on.png) |
| Quiet feedback and normal history | The toolbar label stays visible after a cold redirect. Tapping it exposes the destinations. Normal browsing still records blocked links. | [Quiet label](screens/04-quiet-toolbar.png) · [Single destination](screens/05-single-destination.png) · [Blocked links](screens/10-blocked-links-log.png) |
| Multiple destinations and changed selection | Duplicate attempts share a row. Paths and parameters distinguish different URLs. An incoming third destination leaves the selected row and its actions in place. | [List](screens/06-multiple-destinations.png) · [Parameters](screens/07b-same-path-different-parameters.png) · [Later arrival](screens/08-late-destination.png) |
| Open once | Only the selected URL reached the fixture. Retrying the original redirect stopped again. | [Exact destination](screens/09-open-once-exact-path.png) · [Fixture requests](fixture-requests.jsonl) |
| Always allow and site management | The selected pair survives restart. The exact sending host matters. Removing the pair restores blocking. A manually pasted `www` host stays distinct from the root host. Turning the site rule off clears saved pairs. | [Selected pair](screens/11-always-allow-selected.png) · [After restart](screens/12-saved-destination-manager.png) · [Removed](screens/14-removed-destination-blocks-again.png) · [Manual host](screens/32-manual-exception-exact-host.png) · [Pairs cleared](screens/32b-turning-off-clears-saved-destinations.png) |
| Private browsing | The tab offers Open once. The save action is absent and the attempt does not enter the saved block log. | [Private chooser](screens/15-private-selection.png) · [Opened once](screens/16-private-open-once.png) |
| Tabs, reload and in-page navigation | A second tab starts clean. Returning restores the first tab’s label. Reload and a change of page clear pending choices. A jump to a section on the same page keeps them. | [Second tab](screens/17-other-tab-is-clean.png) · [Return](screens/18-return-to-original-tab.png) · [Reload](screens/19-reload-clears-old-choices.png) · [In-page route](screens/19b-in-page-navigation-clears.png) |
| Ordinary links and site matching | A direct link and a sibling-host hop load with blocking on. A tapped login link reaches the sibling host, and the automatic server hop to a different site is checked against the same site rule. | [Direct link](screens/20-direct-link-with-blocking-on.png) · [Same-site hop](screens/21-same-site-with-blocking-on.png) · [Cross-site server hop](screens/23-same-site-hop-then-block.png) |
| Separate pop-up policy | A tapped new-tab link loads. With the global policy set to Ask, an automatic new window gets the ordinary pop-up prompt. | [Tapped new tab](screens/22-tapped-new-tab-uses-popup-rule.png) · [Ask prompt](screens/22b-automatic-new-window-uses-popup-policy.png) |
| Public HTTP(S) redirects | Big Buck Bunny follows with blocking off, stops with it on, and opens once when selected. IANA’s **RFC 2606** redirect stops with blocking on and follows with it off. Its ordinary ICANN link works with blocking on. | [YouTube off](screens/live-04-bbb-toggle-off.png) · [YouTube on](screens/live-05-bbb-toggle-on.png) · [YouTube Open once](screens/live-06-bbb-open-once.png) · [IANA redirect](screens/live-07-iana-rfc-redirect.png) · [ICANN link](screens/live-08-iana-normal-link.png) |
| Certificate checks and Global Privacy Control | An untrusted certificate is still refused after Open once. The fixture logged `Sec-GPC: 1` on a typed load and an eligible Open once request. | [Certificate refusal](screens/37-open-once-still-checks-certificate.png) · [Fixture requests](fixture-requests.jsonl) |
| Settings search | Searching for **Block automatic redirects** opens **Sites with their own setting**, where the pop-up and redirect controls stay independent. | [Search](screens/33-settings-search.png) · [Site manager](screens/34-settings-search-opens-manager.png) |

The switch applies to top-level navigation reported by Android WebView. Open once applies to eligible GET requests. Some form navigations can skip that callback, and new windows use the pop-up policy. [Android WebView navigation callback](https://developer.android.com/reference/android/webkit/WebViewClient#shouldOverrideUrlLoading(android.webkit.WebView,android.webkit.WebResourceRequest))

## Method and CI

- Confirmed 21 checkpoints using the Android UI, the foreground app package, and requests recorded by local synthetic fixture servers. The public-site cases used the live pages. [Android runner output](android-verification.txt) · [Final-run fixture requests](fixture-requests.jsonl)
- All 253 models passed. The redirect models exercised site matching, automatic server hops after a tap, and automatic app links and web fallback enforcement. JavaScript, contract, Android/Kotlin, and Rust checks completed successfully, with one retry of the timing-sensitive torrent test. [CI job summary](ci-summary.json) · [CI run, access required](https://github.com/jawz26/Maglev-issue-169/actions/runs/47405777685)
- Reproducible public pages. [Big Buck Bunny](https://youtu.be/aqz-KE-bpKQ) · [IANA Reserved Domains](https://www.iana.org/domains/reserved) · [Telegram News](https://t.me/telegram)

## Merge check

GitHub marks upstream PR #388 as conflicting. A Git merge simulation of published head `5d3922c5` against live `dev` at `51fac50b` found conflicts in `components/browser/TabWebView.tsx`, `constants/browserSettingsCopy.ts`, `handbook/feature-map.md`, `modules/maglev-engine/android/src/main/java/com/maglev/engine/browser/MaglevBrowserView.kt`, and `specs/README.md`.

The published heads of #388 and the stacked fork PR merge cleanly with each other. The tested base `a271434b` and combined candidate `02897dc8` also merge cleanly with each other and with `51fac50b` in local simulations. The effect of #501’s new default lists on the live Telegram flow remains unverified. [Upstream PR #388](https://github.com/Kaos599/Maglev/pull/388) · [Stacked PR #1](https://github.com/jawz26/Maglev/pull/1) · [Upstream #501](https://github.com/Kaos599/Maglev/pull/501)

## All 53 captioned screenshots

### Site setting and the quiet indicator

- [Site rule off](screens/01-toggle-off.png) · The source site's switch is off. Regular browser rules decide what follows.
- [A new site's default](screens/01b-new-site-default-off.png) · An unconfigured site starts with the redirect switch off in Site settings.
- [HTTP redirect with the switch off](screens/02-http-redirect-follows.png) · The destination loads through as usual.
- [Site rule on](screens/03-toggle-on.png) · The rule applies to automatic cross-site redirects from the source site.
- [Switch off from Site settings](screens/03b-site-settings-switch-off.png) · The open sheet drops previous redirect choices as soon as blocking is turned off.
- [Switch back on from Site settings](screens/03c-site-settings-switch-on.png) · The rule starts listening for future redirects. The prior choices stay cleared.
- [A blocked redirect](screens/04-quiet-toolbar.png) · The original page remains visible. Redirect blocked in the address bar is the only notice.
- [One destination](screens/05-single-destination.png) · Opening Site settings shows the blocked host. A single eligible choice is already selected.

### Choosing and opening a destination

- [Several destinations](screens/06-multiple-destinations.png) · Two paths on the same host appear as separate choices. The repeated request appears once. Choose a row to reveal its actions.
- [Account recovery selected](screens/07-path-selected.png) · The check and actions appear under the selected recovery path.
- [The same page with a different sign-in method](screens/07b-same-path-different-parameters.png) · When the host and path match, the chooser shows the parameters that distinguish the addresses.
- [A later destination arrives](screens/08-late-destination.png) · The new host appends below the earlier choices. The check and both actions stay with the selected recovery path.
- [Open once reaches account recovery](screens/09-open-once-exact-path.png) · The local request log confirms that only the chosen recovery URL was loaded.
- [Review the original attempts](screens/10-blocked-links-log.png) · The existing Blocked links log still lists the attempts from a regular browsing session.

### Saved destinations

- [Save the selected host pair](screens/11-always-allow-selected.png) · Always allow names the sending and receiving hosts before saving and opening the chosen destination.
- [Manage a saved destination](screens/12-saved-destination-manager.png) · The site manager shows the exact hosts after restarting the app. This is where the saved exception can be removed.
- [The saved redirect follows](screens/13-saved-destination-follows.png) · A later redirect between the saved hosts passes with the site's blocking switch on.
- [The removed exception blocks again](screens/14-removed-destination-blocks-again.png) · Removing the saved pair restores the chooser for the next matching automatic redirect.
- [Add a destination by hand](screens/31-manual-exception-entry.png) · The input sheet says which host the new permission will apply to.
- [A pasted address keeps its subdomain](screens/32-manual-exception-exact-host.png) · The saved entry retains www. The exact host is allowed while its root host still requires a decision.
- [Turn off the source rule and re-enable it](screens/32b-turning-off-clears-saved-destinations.png) · The saved destination list starts empty. The previously allowed address requires a choice again.

### Private browsing, tabs and reload

- [Choose a destination in Private browsing](screens/15-private-selection.png) · The sheet offers Open once for an eligible web address.
- [Private Open once](screens/16-private-open-once.png) · The selected recovery page opens and the private attempt stays in memory.
- [Open another tab](screens/17-other-tab-is-clean.png) · This tab starts with its own empty list of redirects.
- [Return to the original tab](screens/18-return-to-original-tab.png) · The quiet indicator is still available for the original visit.
- [Reload the same address](screens/19-reload-clears-old-choices.png) · A fresh visit starts without the earlier choices.
- [Change pages without a reload](screens/19b-in-page-navigation-clears.png) · A same-document jump to a section keeps the choices. A change to a different in-page route clears them.

### Normal navigation and real websites

- [Direct link with the switch on](screens/20-direct-link-with-blocking-on.png) · An ordinary tapped link opens its destination.
- [Redirect within one site](screens/21-same-site-with-blocking-on.png) · An automatic hop to a sibling host on the same site still works.
- [Tapped link opens a new tab](screens/22-tapped-new-tab-uses-popup-rule.png) · The separate pop-up setting continues to govern new windows.
- [An automatic pop-up follows Ask](screens/22b-automatic-new-window-uses-popup-policy.png) · The separate pop-up card controls the new window while the source's redirect switch is on.
- [Login redirect leaves the site](screens/23-same-site-hop-then-block.png) · The same-site hop succeeds. The cross-site server hop gets a choice with the actual sending host shown.
- [Big Buck Bunny with blocking off](screens/live-04-bbb-toggle-off.png) · The public YouTube short address reaches the full watch page.
- [Big Buck Bunny with blocking on](screens/live-05-bbb-toggle-on.png) · The short address stops at the cross-site redirect and displays the quiet indicator.
- [Big Buck Bunny after Open once](screens/live-06-bbb-open-once.png) · The full YouTube watch page loads when chosen.
- [IANA’s RFC 2606 link](screens/live-07-iana-rfc-redirect.png) · The tapped link reaches a cross-site server redirect, which triggers the chooser.
- [IANA’s ordinary link to ICANN](screens/live-08-iana-normal-link.png) · A direct cross-site link works with IANA's redirect switch on.

### Links to another app

- [Automatic Telegram handoff blocked](screens/24-app-handoff-toolbar.png) · The public Telegram page stays in Maglev and shows the quiet indicator.
- [App handoff listed in Site settings](screens/25-app-handoff-unavailable.png) · The chooser labels the blocked item Another app and marks it unavailable for replay.
- [Automatic Telegram handoff with blocking off](screens/26-app-handoff-switch-off.png) · The usual app-opening policy applies. The public Telegram page remains visible.
- [Direct tap opens Telegram with blocking off](screens/27-app-installed-direct-tap-off.png) · The installed Telegram app comes to the foreground.
- [Direct tap opens Telegram with blocking on](screens/27-app-installed-direct-tap-on.png) · A deliberate tap still opens the installed app.
- [App absent with blocking off](screens/28-app-absent-direct-tap-off.png) · The app button leaves Maglev in the foreground.
- [App absent with blocking on](screens/28-app-absent-direct-tap-on.png) · The app button leaves Maglev in the foreground.
- [Public web preview with blocking off](screens/29-app-absent-web-preview-off.png) · Telegram's separate Preview channel link opens its web view.
- [Public web preview with blocking on](screens/29-app-absent-web-preview-on.png) · Telegram's separate Preview channel link still opens its web view.
- [Explicit web fallback with blocking off](screens/30-direct-app-link-fallback-off.png) · The test link's same-site fallback opens after a direct tap when Telegram is absent.
- [Explicit web fallback with blocking on](screens/30-direct-app-link-fallback-on.png) · The same-site fallback works with the site's rule enabled.

### Certificate checks

- [Redirect target has an untrusted certificate](screens/35-certificate-error-after-redirect.png) · With redirect blocking off, Android reaches the certificate check and Maglev shows the refusal.
- [The redirect arrives at the chooser first](screens/36-certificate-target-in-chooser.png) · With redirect blocking on, the page shows the blocked target and its eligible action.
- [Open once keeps the certificate check](screens/37-open-once-still-checks-certificate.png) · Only the redirect choice is allowed. Maglev still refuses the target's untrusted certificate.

### Settings search

- [Search for the switch name](screens/33-settings-search.png) · Searching Block automatic redirects finds the site setting.
- [Open the search result](screens/34-settings-search-opens-manager.png) · The result takes the user to the manager where they can pick or add the source site.
