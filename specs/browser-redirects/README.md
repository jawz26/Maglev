# Per-site redirect blocking

The switch blocks automatic moves to a different site. A saved exception matches the sending host and destination host as a pair. A blocked link can also be opened once. Later hops are evaluated from their own sending hosts.

| Model action | Code |
|---|---|
| Toggle | Site settings changes `redirectBlockHosts`. Turning it off also drops the site's saved pairs. |
| Save or Remove | The banner and the manager update `redirectAllowPairs`. The browser preferences send the pairs to every open tab. |
| Navigate | `NavRules` checks the source, destination and tap in `MaglevBrowserView.shouldOverrideUrlLoading`. |
| OpenOnce | The browser follows the blocked GET address with `followRedirect`. The saved preferences stay the same. |

The model treats each site as one name and each navigation callback as one hop. It leaves URL parsing and the browser's other navigation rules to the implementation. The failing config shows that allowing every server redirect violates the block on automatic redirects.
