# Maintaining Wordle

Read docs/PROJECT_STATUS.md and docs/REQUIREMENTS.md first. Work in the existing checkout on a development branch. Keep main and production unchanged without explicit approval. Preserve old/ and the rollback-pre-v2 tag. Use vanilla browser APIs, local assets and relative URLs. Never log the answer.

Run node --test and python tests/browser.py from the root. The latter requires Cloud's Playwright and Chromium and regenerates screenshots. Review screenshots before committing. Check tools/sizes.py, sw.js asset coverage and cache version for every runtime change. Update docs and keep dictionary provenance and license notices with the data.
