# Слово за словом

Learn Russian from zero, then read real articles by tapping any word. Runs entirely in the browser and works offline.

- 24 lessons (A1 to B1) with practice, six graded texts, and spaced-repetition flashcards
- Republishable articles from Global Voices, refreshed five times a day by GitHub Actions
- Paste or send in any other article (Медуза, BBC…); it stays on your device
- Tap a word: meaning, gender, case and why, tense, inflection tables, and its role in that sentence
- Stress marks and ё are filled in automatically (can be switched off), and each verb shows its aspect and partner
- On-screen Cyrillic keys, and a dictionary that accepts Latin letters (kniga)
- Progress page: words learned against each level, based on TORFL word counts

Sister apps: [Mot à mot](https://github.com/michael4451/french-app) (French) and the [German app](https://github.com/michael4451/german-app).

## Working on it

No build step and no dependencies. Serve the folder with any static server and run `node tools/stamp.mjs` after changing app files, so the offline copy updates.

| File | Purpose |
| --- | --- |
| `js/config.js` | name, links, levels and credits for this language |
| `js/lang.js` | word-form rules used by the analyser |
| `js/notes.js` | explanations, short translations, inflection tables |
| `js/lessons.js` | course and graded texts |
| `tools/feeds.mjs` | news sources; add one only if its licence allows republishing |
| `js/app.js`, `nlp.js`, `grammar.js`, `progress.js`, `store.js`, `css/` | the same in the German and Russian apps: change both |
| `tools/build-dict.mjs`, `tools/train.mjs` | rebuild the dictionary and the analyser |

The analyser scores 96% on word types, attaches 85% of words to the right parent, and finds 90% of cases on the UD Russian-GSD test set.

All these apps share one web origin, so the `id` in `js/config.js` and the cache name in `sw.js` must stay different in each.

## Data licences

Dictionary from Wiktionary via kaikki.org, frequencies from FrequencyWords (OpenSubtitles), analyser trained on UD Russian-GSD and Taiga: all CC BY-SA 4.0, and the files in `data/` derived from them are shared under the same licence. Articles in `data/news.json` keep the licence stated with each one: Global Voices articles are CC BY 3.0.
