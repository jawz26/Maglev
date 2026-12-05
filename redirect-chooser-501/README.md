# Android redirect verification on current dev

Maglev PR `1.4-pr.23`, commit `1eafcf1c69e83f28998c0095dbed7dd458df4aeb`, was tested on a clean Android 15 x86_64 emulator. The candidate includes `dev` at `618540159d6f6979f1507739c85dd0983d37dfdb`, including #501 and #502. The private CI run checked out the candidate in its test and build jobs and produced both the emulator APK and the ARM64 APK.

## Telegram

The fresh install loaded **Maglev fixes** with 11 rules and **AdGuard Cookie Notices** with 20,937. Both lists were still enabled and loaded after the Telegram checks. [Maglev fixes](40-maglev-fixes-loaded-by-default.png) · [AdGuard Cookie Notices](41-adguard-cookies-loaded-by-default.png)

| App state | Redirect blocking | Automatic app handoff | Explicit user action |
|---|---|---|---|
| Telegram installed | On | Maglev stayed in front and showed **Redirect blocked**. Site settings listed **Another app** as unavailable for **Open once**. | **View in Telegram** opened the installed Telegram app. |
| Telegram installed | Off | Maglev stayed in front under its usual app-link policy. The redirect indicator was absent. | **View in Telegram** opened the installed Telegram app. |
| Telegram absent | On or off | Maglev stayed in front. | The site's **Preview channel** link opened the public page in Maglev. A controlled app link opened its same-site fallback after the ordinary app-link confirmation in both states. |

[Telegram News test link](https://t.me/telegram) · [Quiet indicator](24-app-handoff-toolbar.png) · [Site settings](25-app-handoff-unavailable.png) · [Direct tap with blocking on](27-app-installed-direct-tap-on.png) · [Direct tap with blocking off](27-app-installed-direct-tap-off.png) · [Web preview with Telegram absent](29-app-absent-web-preview-on.png) · [App-link confirmation](30a-missing-app-link-confirmation.png) · [Same-site fallback](30-direct-app-link-fallback-on.png)

## Web navigation and settings

- The Big Buck Bunny short link followed its server redirect with blocking off. With blocking on, **Open once** reached the YouTube watch page. IANA’s RFC link went through a server redirect. It stopped with blocking on and opened on **Open once** or after turning the setting off. IANA’s direct ICANN link worked with blocking on. [Big Buck Bunny](https://youtu.be/aqz-KE-bpKQ) · [IANA Reserved Domains](https://www.iana.org/domains/reserved) · [Blocked short link](live-05-bbb-toggle-on.png) · [Direct link with blocking on](live-08-iana-normal-link.png)
- The controlled browser checks covered same-site hops, a later cross-site hop after a tap, the independent pop-up policy, duplicate attempts, URL path and query selection, and another destination arriving while Site settings was open. [Same-site hop then block](23-same-site-hop-then-block.png) · [Late destination](08-late-destination.png) · [Open once](09-open-once-exact-path.png) · [Pop-up setting](22b-automatic-new-window-uses-popup-policy.png)
- The Android run also covered private browsing, tab and page resets, settings search, Global Privacy Control, and certificate errors after **Open once**. The selected request was checked against the controlled fixture server. [Private browsing](15-private-selection.png) · [Settings search](33-settings-search.png) · [Certificate check](37-open-once-still-checks-certificate.png)

[Android test results](android-verification.txt) · [APK verification](apk-verification.txt) · [CI job summary](ci-summary.json) · [Private CI run](https://github.com/jawz26/Maglev-issue-169/actions/runs/47450741215)
