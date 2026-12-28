# Validation

From the repository root, node --test passed seven tests, with zero failures or skips. Coverage includes byte comparisons to the baseline, dictionary membership and counts, offline definition coverage, duplicates, keyboard precedence, exhaustion of all pools, resume, legacy totals, invalid guesses, win, loss, duplicate submission, sharing and damaged storage.

python tests/browser.py passed in headless Chromium using Playwright and an isolated /wordle/ HTTP server. It exercised a failed dictionary request, storage denial, reduced motion, manifest paths and icon decoding, touch input, keyboard visibility, abandonment cancellation, dark preference, worker replacement with a partial guess, offline refresh, win animation, both result panels and definitions, duplicate refresh protection, all three difficulties, invalid entry and archive network loading. The update test changes the cache version in a temporary copy. No production deployment was tested.
The browser test also verifies matching share and clipboard payloads for a two-guess win and six-guess loss using mocked browser APIs. Native destination selection requires a device check.

Screenshots from the browser run include [desktop](desktop.png), [phone](portrait.png), [small phone](small.png), [landscape](landscape.png), [tablet](tablet.png) and [results](results.png).

## Runtime size

python tools/sizes.py measured unique runtime files in bytes.

| Resource | Bytes |
|---|---:|
| HTML | 2,052 |
| CSS | 7,049 |
| App and game modules | 16,758 |
| Worker and manifest | 2,030 |
| Definition and tier data | 166,202 |
| Guess list | 89,129 |
| Logo and PNG icons | 33,146 |
| Credits and notices | 7,172 |
| Total | 323,538 |

Estimated gzip transfer for unique files with PNG unchanged is 150,808 bytes. Initial cache population requests the page and its index alias and may repeat bootstrap assets. With all bootstrap files downloaded again allow roughly 290 KB compressed plus headers. Actual transfer depends on hosting. The archive is excluded.

## Browser acceptance still required

1. In Safari and Chromium check keyboard focus, screen reader feedback, contrast, system theme and scaling.
2. Try a repeated-letter guess, cancel New game, refresh and finish. Verify one result and a spoiler-free share.
3. Rotate a physical phone, check safe areas, keyboard visibility, optional vibration and sound.
4. Install where supported. After Offline ready, disconnect, reopen, play each difficulty and check definitions and stats.
5. Reconnect and visit old/ to verify the original experience. Confirm updates with a saved game.
