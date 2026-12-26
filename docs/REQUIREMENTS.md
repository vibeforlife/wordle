# Wordle 2.0 — Consolidated Implementation Assignment

## 1. Repository and operating model

Repository: https://github.com/vibeforlife/wordle

Production branch: `main`

Previously verified baseline commit: `ad4c10b408d2ff87044774a1ffe74601bbfd716b`

Production URL: https://vibeforlife.github.io/wordle/

Implement the complete Wordle 2.0 upgrade in one consolidated development assignment.

All product requirements and dictionary recommendations below have been approved.

Operating model:

- ChatGPT: requirements, architecture and independent review.
- Codex Cloud: implementation, testing and documentation.
- GitHub: source of truth and version control.
- User's Mac: browser-based acceptance testing only.

Do not require local software installation. Avoid unnecessary diagnostics, refactoring, dependencies and repeated approval requests.

## 2. Preserve the original game

Before modifying application code:

- Verify the current production baseline against the previously verified commit.
- Investigate and report any unexpected divergence.
- Create a permanent rollback branch or tag.
- Create a separate Wordle 2.0 development branch.
- Preserve the original application and dictionary byte-for-byte under `/old/`.
- Ensure that after eventual deployment, the original game remains playable at https://vibeforlife.github.io/wordle/old/.
- Isolate the original game from the new service worker and caching behaviour.
- Document the rollback procedure and verify archived file integrity.

Do not merge into main or deploy without explicit user approval.

## 3. Game design and interface

Retain the name **Wordle**.

Modernize the interface while retaining the recognizable Wordle gameplay and visual identity.

Design direction:

- Clean, premium, contemporary appearance.
- Charcoal, emerald green and restrained gold accents.
- Light and dark themes, plus system preference.
- Playful stylized W logo constructed from tilted Wordle-inspired letter tiles.
- Attractive, uncluttered interface.
- Smooth, lightweight animations.
- No external fonts or unnecessary animation frameworks.

Optimize for:

- Desktop.
- Mobile portrait.
- Mobile landscape.
- Tablets.
- Installed PWA mode.

The entire game board and on-screen keyboard should remain visible during normal gameplay on typical mobile screens. Handle small screens, safe-area insets and dynamic viewport heights appropriately.

Remove the redundant text input and prevent unwanted activation of the mobile system keyboard.

Support both physical and on-screen keyboards.

## 4. Gameplay

Implement:

- Unlimited games.
- Six attempts per game.
- Five-letter answers.
- Easy, Standard and Challenging difficulty levels.
- Standard as the default.
- Correct duplicate-letter evaluation.
- Correct keyboard colour precedence.
- No repeated answers within a difficulty pool until that pool is exhausted, where practical.
- New Game functionality.
- Confirmation before abandoning an unfinished game.
- Automatic save and resume.
- Clear instructions and help.
- Invalid-word feedback.
- Optional sound and haptic feedback, where supported.

Ensure animation timing does not interfere with keyboard feedback or gameplay state.

Do not expose the selected answer in console logs or other unintended interface output.

## 5. Approved dictionary

Use the attached Wordle 2.0 dictionary review package.

The original dictionary contains 14,855 unique words.

Approved provisional cumulative answer pools:

- Easy: 865 words.
- Standard: 1,676 words.
- Challenging: 2,208 words.

The audit identified:

- 2,208 provisional answer candidates.
- 9,731 additional corroborated guess-only words.
- 2,916 entries requiring further lexical verification.
- 11,939 corroborated accepted guesses, including answers.
- Zero recommended permanent deletions.

Preserve compatibility with the original guess dictionary pending resolution of uncertain entries.

Requirements:

- Answers must be family-friendly.
- Legitimate obscure and adult vocabulary may remain valid guesses.
- Preserve legitimate Canadian, British and American spelling variants.
- Do not use obscure specialist terms, proper names, abbreviations or straightforward plurals as answers unless specifically justified.
- Perform a final editorial review of the provisional answer pool.
- Review definition suitability and remove inappropriate or misleading senses from displayed definitions.
- Do not fabricate definitions or dictionary evidence.
- Document any changes to approved pool counts and reasons.
- Verify the original dictionary's redistribution rights.
- Preserve all required attribution and licensing notices.
- Flag unresolved licensing issues as release blockers.

Use the approved definition dataset for local offline definitions. Verify its licensing directly and comply with applicable attribution, share-alike and WordNet obligations.

If the dictionary review package is unavailable, do not silently substitute an unrelated dictionary or regenerate the approved pools. Report the missing input and continue implementing other independent features.

## 6. End-of-game experience

Winning:

- Attractive celebratory animation.
- Sparkles, confetti or fireworks.
- Animation intensity may reflect performance.
- Optional sound and haptics.
- Automatically open the results panel after the celebration.

Losing:

- Clearly reveal the correct answer.
- Display its definition.
- Use a tasteful, encouraging visual treatment.
- Automatically open the results panel.

For both outcomes:

- Display the answer and definition.
- Display relevant game statistics.
- Offer sharing and New Game controls.
- Keep results visible until explicitly dismissed.
- Never automatically start another game.
- Respect reduced-motion preferences.

## 7. Statistics and persistence

Implement:

- Games played.
- Games won.
- Win percentage.
- Current streak.
- Maximum streak.
- Guess distribution.
- Statistics by difficulty.
- Overall statistics.
- Emoji-grid sharing without revealing the answer.
- Persistent game state.
- Persistent preferences.
- Persistent answer history.

Preserve existing `wordleGamesPlayed` and `wordleGamesWon` localStorage values through a safe migration.

Do not invent historical streaks or guess distributions where no historical data exists.

Prevent duplicate statistics updates caused by refreshes, repeated events or animation callbacks.

Handle unavailable or corrupted localStorage gracefully.

## 8. Offline-first PWA

The complete application must work offline after successful initial caching.

Include:

- Valid web application manifest.
- Correct relative start URL and scope for GitHub Pages under `/wordle/`.
- Appropriate application icons, including maskable icons.
- Apple touch icon.
- Playful W branding.
- Installability on supported platforms.
- Service worker.
- Versioned application caches.
- Controlled cache updates.
- Verified Offline Ready indicator.
- Graceful first-load failure handling.
- Appropriate update notification.
- No interruption or loss of active games during updates.

All gameplay resources must be local:

- HTML.
- CSS.
- JavaScript.
- Answer pools.
- Guess dictionary.
- Definitions.
- Icons.
- Animation resources.
- Sound resources, if required.

Offline functionality must include unlimited games, all difficulty levels, word validation, definitions, statistics, saved games, themes and animations.

Do not require external APIs, remote fonts, CDNs, analytics, accounts or paid services.

Ensure the service worker does not intercept or replace the archived `/wordle/old/` game.

## 9. Accessibility and performance

Include:

- Screen-reader-compatible controls.
- Meaningful ARIA labels.
- Accessible keyboard navigation.
- Visible focus indicators.
- High-contrast or colourblind-friendly mode.
- Reduced-motion support.
- Appropriate touch targets.
- Responsive typography.
- Graceful degradation for unsupported browser features.

Keep the application lightweight.

Prefer vanilla HTML, CSS and JavaScript. Do not introduce React, a backend, database or heavyweight framework unless absolutely necessary and explicitly justified.

Report actual application resource sizes and estimated initial download size.

## 10. Testing

Create and execute automated tests covering:

- Duplicate-letter evaluation.
- Keyboard colour precedence.
- Valid and invalid guesses.
- Winning and losing.
- Difficulty selection.
- Dictionary integrity and cumulative pool membership.
- Definition coverage.
- Answer history and repeat prevention.
- Save and resume.
- Statistics migration.
- Prevention of duplicate statistics updates.
- Sharing.
- Theme persistence.
- Corrupted storage handling.
- Offline gameplay after initial caching.
- Service worker update behaviour.
- GitHub Pages subdirectory compatibility.
- Original game archive integrity.

Use browser automation where available to test:

- Desktop layouts.
- Mobile portrait and landscape layouts.
- Small mobile screens.
- Touch keyboard visibility.
- End-game animations and results.
- Offline gameplay.
- PWA manifest and installation prerequisites.

Capture screenshots of representative layouts.

Clearly distinguish automated tests actually executed from tests requiring physical-device acceptance.

Do not claim that a test passed unless it was executed successfully.

## 11. Documentation

Create and maintain:

- `AGENTS.md`
- `README.md`
- `docs/REQUIREMENTS.md`
- `docs/ARCHITECTURE.md`
- `docs/PROJECT_STATUS.md`
- `docs/TEST_REPORT.md`
- `docs/DICTIONARY.md`
- `docs/ROLLBACK.md`
- Required third-party licensing and attribution documentation.

Record approved decisions, implementation details, known limitations, outstanding issues and future maintenance procedures.

GitHub must contain sufficient project context for a new ChatGPT or Codex conversation to resume development without relying on previous chat history.

## 12. Completion and delivery

Complete as much of the approved implementation as possible in this assignment.

Create a pull request from the development branch to main.

Provide:

1. Pull request URL.
2. Rollback baseline and archive verification.
3. Summary of implemented functionality.
4. Automated test results.
5. Representative screenshots.
6. Preview instructions, if supported without production deployment.
7. Dictionary and licensing verification results.
8. Application resource sizes.
9. Outstanding limitations or blockers.
10. A concise browser-based user acceptance checklist.

Do not merge or deploy to production.

Stop at the pull request and acceptance-review stage, awaiting explicit user approval.