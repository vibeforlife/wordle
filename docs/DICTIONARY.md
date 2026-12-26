# Dictionary review

Input was Wordle-2.0-dictionary-review.zip. Its 11,939 corroborated guesses include 2,208 provisional answers and 9,731 other guesses. All 2,916 uncertain entries remain accepted for compatibility. The 14,855 original entries are unchanged, including spelling variants.

| Cumulative pool | Proposed | Held | Included |
|---|---:|---:|---:|
| Easy | 865 | 29 | 836 |
| Standard | 1,676 | 83 | 1,593 |
| Challenging | 2,208 | 131 | 2,077 |

[Editorial ledger](editorial.json) records the 131 guess-only decisions by reason and 48 alternate meaning selections by zero-based Wordset index. Holds cover sensitive or dated senses, insults, plurals, shortened forms and uncommon specialist terms. An exclusion concerns suitability for this game and the supplied sense, not lexical validity. Examples include STRIP for the selected adult definition and DEEDS as a plural. GRASS now uses the plant sense and TRASH the discarded material sense. Familiar lexicalized terms such as LASER and RADAR are ordinary standalone nouns.

All candidate spellings were reviewed. All proposed definitions were checked against source blobs and screened by pattern with targeted sense review. This does not constitute a manual reading of every definition. A human editorial pass remains advisable for obscure senses, regional usage and suitability.

To regenerate, unpack the original review ZIP outside the checkout and obtain data/a.json through data/z.json from https://github.com/wordset/wordset-dictionary. Run python tools/import.py REVIEW_DIR WORDSET_DATA_DIR from the repository root. The importer checks all 26 Git blob IDs, membership, counts and exact original meanings. Source changes fail closed. Preserve these inputs externally. Adjust the ledger through the importer, review the generated diff, update count assertions and cache version, and rerun tests. The runtime ships only the selected data.

## Rights

Both SHA-256 and byte comparison identify the [matching list](https://github.com/tabatkins/wordle-list/blob/main/words). Its [MIT license](https://github.com/tabatkins/wordle-list/blob/main/LICENSE) permits redistribution with notice. The maintainer describes extraction from game source in the README. The original repository has no separate rights record. Confirm permission for the underlying compilation before release. The MIT notice alone does not establish that chain.

The [Wordset license](https://github.com/wordset/wordset-dictionary/blob/master/LICENSE) fetched directly matched the supplied notice byte for byte. It includes the WordNet 3.0 copyright, conditions and disclaimer. Direct retrieval from Princeton returned HTTP 403. The combined upstream notice is preserved. Adapted data is distributed under CC BY-SA 4.0. Keep [credits](../THIRD_PARTY.md) and licenses/ with all distributed copies. Do not imply Princeton endorsement.
