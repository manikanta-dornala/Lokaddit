# Vasuddit agent notes

This repository is a fictional, static social network set in the Mahabharata age. The site is a playful world-building project, not a historical source or a real social platform. All posts, users, comments, polls and events are invented.

## Project shape

- `index.html` is the GitHub Pages app. Keep it dependency-free and compatible with static hosting.
- `data/manifest.json` is the entry point for content. It lists the people registry, world/community catalogue and ordered content packs.
- `data/world.json` defines communities and their descriptions.
- `data/people.json` is the persistent user registry. A handle should identify the same fictional person across every edition.
- `data/content/day-NNN.json` is an independent content pack. Add new editions here; do not keep growing a giant hard-coded JS array.
- `scripts/validate-content.mjs` checks the archive before committing.

The app accepts the old manifest form where `packs` is an array of path strings. New packs should use the richer object form:

```json
{
  "version": 1,
  "edition": "Growing archive · Days 001–003",
  "people": "data/people.json",
  "world": "data/world.json",
  "packs": [
    { "id": "day-001", "path": "data/content/day-001.json", "date": "Day 001" }
  ]
}
```

Pack order is display order. Add the next pack at the end. Do not rename or remove old pack paths casually: old thread URLs and links may depend on stable post slugs.

## Content pack format

Each pack is a JSON object:

- `id`: unique pack identifier, e.g. `day-004`.
- `date`: short in-world edition label.
- `description`: one-sentence summary of the edition.
- `headlines`: a small array of `{ "section": "...", "title": "..." }` items.
- `posts`: array of posts.

Each post should include:

- `id`: globally unique and stable, e.g. `day004-001`.
- `slug`: globally unique, lowercase, hyphen-separated, and stable after publication.
- `community`: exact community name from `data/world.json`.
- `user`: registered handle from `data/people.json`.
- `role`: short visible role/location label.
- `group`: one of the site's broad audience filters: `common`, `scholars`, `royalty`, `trade`, `women`, or `forest`.
- `title`, `body`, `score`, `rank`, `time`.
- `thread`: array of comment objects.

Comment format (use objects, not the legacy two-item arrays):

```json
{
  "user": "@stable_handle",
  "body": "The comment text.",
  "replies": [
    {
      "user": "@another_handle",
      "body": "A direct reply.",
      "replies": []
    }
  ]
}
```

Every commenter must exist in `data/people.json`. Reuse a handle for the same person; never invent a second handle for an existing character. If a genuinely new recurring person is needed, add a registry entry with handle, name, occupation, location, group, avatar and a short bio. Avoid adding one-off handles to the registry unless they are likely to recur.

## Writing principles

### Make the place feel populated

- Most accounts should be ordinary inhabitants, not famous epic figures. Famous characters should remain occasional participants, not the default cast.
- Give people distinct occupations, locations, concerns, speech habits and levels of knowledge.
- Use a broad social cross-section: rural workers, craft guilds, traders, forest communities, householders, scholars, officials, soldiers, performers and women in varied roles.
- A user's occupation should shape what they notice. A ferry keeper thinks about river conditions and fares; a scribe thinks about records; a porter thinks about load, time and wages.

### Write threads, not comment lists

- Aim for roughly 6–12 top-level comments on substantial posts, with a few branches containing 2–4 replies. Short/light posts can have fewer.
- Replies should respond to the comment immediately above them, not merely repeat the post topic.
- Let people disagree, misunderstand, clarify, joke, change their mind, bring evidence, or return with an update.
- Side conversations and tangents are welcome. They should feel like people following their own interests, not random unrelated sentences pasted in.
- Mix short reactions with detailed comments. Avoid making every comment a polished paragraph.
- Do not reuse stock phrases or comment templates across many posts. Repetition is one of the quickest ways to make the simulation feel synthetic.
- Don't make every thread resolve neatly. Some end in a practical next step, some stall, and some remain unresolved.

### Continuity across editions

- Treat the archive as one evolving world. Refer back to earlier events when natural: petitions, market notices, unpaid wages, road repairs, disputes, rumours and public decisions.
- Follow-ups should change the situation, not simply restate the previous post.
- Keep a small number of ongoing storylines, alongside plenty of unrelated daily-life posts.
- Maintain consistent facts, relationships, locations and consequences. If an earlier post says a hearing is scheduled, a later post should not casually contradict it.
- Do not force every post into a major political plot. Ordinary life is the point.

### Setting and tone

- All interface copy and content are in English.
- Use the Mahabharata-age setting as inspiration, but do not present invented material as canonical scripture or historical fact.
- Avoid conspicuously modern references, technology, internet terminology and modern bureaucratic jargon inside in-world posts. The Reddit-like interface is the framing device; the inhabitants should still sound like people of their setting.
- Social hierarchy, access to learning, gender, work, taxes and authority can be sources of friction. Do not flatten everyone into the same agreeable voice.
- Avoid turning every post into a moral lesson or a debate about dharma.

## Adding an edition

1. Read the latest manifest, world catalogue and people registry.
2. Read recent packs so new posts preserve continuity and do not recycle their wording.
3. Create `data/content/day-NNN.json` with stable IDs and slugs.
4. Add any new recurring people to `data/people.json`.
5. Append the pack metadata object to `data/manifest.json`.
6. Run `node scripts/validate-content.mjs`.
7. Check the GitHub Pages site and at least one direct thread URL after publishing.

Do not edit old slugs just to improve titles. Do not edit old posts merely to make the new edition fit; update the story through a new post or comment instead.

## Site routes

The page routes on the hash, so every view can be bookmarked and shared:

- `#/` home feed, `#/r/<community>` community, `#/g/<group>` life group, `#/list/<popular|latest|ama|dharma>`, `#/search?q=`.
- `#/t/<slug>` a thread page. Old `?thread=<slug>` links are redirected to this form on load.

Threads open as full pages, not overlays, so clicks on empty space never navigate. Keep this when changing the page.

## Comment uniqueness

Every comment body must be unique across the whole archive. `scripts/validate-content.mjs` fails on any repeat, so write each reply for its own thread instead of reusing a line.

## Visitor experience

- Vasuddit is a read-only archive. Visitors can browse, search, filter, sort, open and share threads, but cannot create posts, vote, comment, reply, award or submit poll responses.
- Keep the Sign In button as a playful temporal-access joke; do not implement authentication or account creation.
- Never add visitor-generated content or browser-local social actions. New activity belongs in authored JSON content packs.
- Keep controls honest: anything that looks like an action must work as navigation or browsing, otherwise render it as static text.

## Code changes

- Keep content data separate from rendering logic.
- Preserve static GitHub Pages compatibility: no server, build step, database or required external service.
- Preserve existing query-string thread URLs: `?thread=<slug>`.
- Keep the loader tolerant of legacy manifest string entries and legacy `[handle, body]` comments when practical, but write all new content using the current object format.
- Escape user/content text before inserting it into HTML. Treat JSON content as data, not executable markup.
- Do not add dependencies for a task that can be handled with browser APIs or a small Node script.
- If changing the content schema, update this file, the validator and the loader together.
