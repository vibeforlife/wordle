# Recovery

GitHub main and rollback-pre-v2 both resolved to ad4c10b408d2ff87044774a1ffe74601bbfd716b before changes. Preserve the remote tag permanently. The archive is available at /wordle/old/ after authorized publication. It loads its own words.txt and retains its original storage keys.

SHA-256 values for old/index.html and old/words.txt respectively

    45f81d26ed30979522e15539cb0da527adbe5cc1c902fea53d777a989cc5a1a2
    9df5dad1b44cf1b9e0fa7c3ebff94d69ff7efb59f8691ac88e74e1c7b3da121e

Run node --test to compare both files to the baseline Git objects.

Before merge, closing the PR leaves production unchanged. After deployment, prepare a recovery branch from current main. Restore index.html and words.txt with git restore --source=rollback-pre-v2 -- index.html words.txt. Retain notices and archive. Replace sw.js at the same URL with a retirement worker that skips waiting, claims clients, deletes only this scope's wordle-v2 caches and unregisters itself, with no fetch handler. Leave that retirement URL available for returning installed clients. Simply deleting sw.js can leave cached clients on v2. Verify an existing installation online after reopening, then a clean browser and the archive. Preserve localStorage. Submit a reviewed recovery PR and obtain explicit deployment authorization. Never force-push main.
