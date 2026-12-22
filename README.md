# Vasuddit

**One world. A million opinions.**

A made-up social network from the Mahabharata age. Part village noticeboard, part royal-court gossip, part market argument, part Reddit rabbit hole.

Browse the conversations, follow the tangents, and see what people across Aryavarta are arguing about today. The people and posts are fictional; the site is a static GitHub Pages experiment.

**[Open Vasuddit](https://manikanta-dornala.github.io/Vasuddit/)**

## How it works

The site is plain HTML, CSS and JavaScript. Content lives in JSON packs under `data/content/`; `data/manifest.json` tells the site which packs to load. Add another edition, register any new recurring people in `data/people.json`, and add it to the manifest.

No backend, accounts or shared posting. Your local votes and posts stay in your browser.

## Adding content

See [AGENTS.md](AGENTS.md) for the content format, world-building rules and code notes.

Run the archive checks with:

```sh
node scripts/validate-content.mjs
```
