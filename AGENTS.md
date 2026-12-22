# Lokaddit agent notes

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

- Most accounts should be ordinary inhabitants, not famous epic figures. Famous characters should remain occasional participants, not the default cast. Include canonical Mahabharata characters as registered, recognizable participants when the story naturally brings them into public life. Give them distinct voices and motives; do not turn every appearance into a sermon, caricature or plot summary. Let ordinary inhabitants challenge, misunderstand, admire or criticize them. Keep famous characters a minority of the overall population.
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

- The world remains firmly in the Mahabharata age. Do not drift into modern institutions, technology, paperwork or idioms inside in-world posts.
- Use period-appropriate equivalents: palm-leaf records, seals, messengers, guild hearings, public proclamations, grain allotments and copper payments.
- The Reddit-like interface is only the presentation layer; the inhabitants must speak and act as people of the epic age.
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

- `#/` home feed, `#/r/<community>` community, `#/g/<group>` life group, `#/list/<popular|latest|ama|dharma>`, `#/people` (optionally `#/people/<group>`) inhabitants directory, `#/u/<handle>` inhabitant profile, `#/search?q=`.
- `#/t/<slug>` a thread page. Old `?thread=<slug>` links are redirected to this form on load.

Threads open as full pages, not overlays, so clicks on empty space never navigate. Keep this when changing the page.

## Comment uniqueness

Every comment body must be unique across the whole archive. `scripts/validate-content.mjs` fails on any repeat, so write each reply for its own thread instead of reusing a line.

## Visitor experience

- Lokaddit is a read-only archive. Visitors can browse, search, filter, sort, open and share threads, but cannot create posts, vote, comment, reply, award or submit poll responses.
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

## Current state

Lokaddit is framed as a **museum of life as it could be** — inhabitants are treated as real people of Aryavarta, never described with meta labels like "recurring fictional resident" inside `people.json` or character profiles. `scripts/validate-content.mjs` actively rejects placeholder bios.

- **Packs & cross-pack replies.** Days 001–036 are loaded in `data/manifest.json` (`240` posts, `2,187` comments/replies including `49` cross-pack, `12` SVG/ASCII media items, `132` registered inhabitants). New packs use a top-level `replies` array (`{ targetSlug, parentCommentBody?, user, body, media?, time? }`) that merges onto posts from **strictly earlier** packs. New posts can be published with `thread: []` so future subagent runs react independently without editing old packs or depending on drafts in the same run.
- **Communities (16).** Original 12 plus `r/Bazaar` (buying, selling, bartering, deals & questionable bargains), `r/HearthsAndBrews` (cooking recipes, mythic brews, tonics, kitchen feuds & remedies), `r/AsuraAndYakshas` (asuras, rakshasas, yakshas, demons & voices beyond the village wall), and `r/OldAges` (ruins, inscriptions, Rama & Bharata-era relics, archaeology of older ages).
- **Universe range.** Full messy life of the Mahabharata age: caste friction and pride, asuras/rakshasas/yakshas, genuine jerks alongside deeply kind neighbors, witches, spells, playful non-instructional mythic brew lore, authentic cooking recipes (tamarind-pepper broth, roof-cured raw mango pickle), rituals, agoras, tavern odds, buying/selling/WTB listings, and questionable bargains.
- **Epic breadcrumbs & archaeology.** Canonical figures appear organically as occasional participants alongside ordinary residents (e.g., `@gangeya_bhishma`, `@vidura_speaks`, `@karna_of_anga`, `@draupadi_discourse`, `@suyodhana_kuru`, `@vasudeva_krishna`, `@partha_arjuna`, `@narada_muni`, `@gargi_discusses`, `@ekalavya`). Past ages (Rama, Bharata, Shantanu) and wider lineage arcs from Shantanu toward Parikshit and later are explored via archaeology, inscriptions, bardic variants, and market rumors in `r/OldAges` while respecting `data/chronology.json` (never spoiling future events as already happened).
- **Personas & writer's room.** `data/personas/<handle>.json` holds agent-only voice/emoji/blind-spot/memory sheets for all `132` inhabitants (never fetched by the browser). See `data/personas/_schema.md`. Run `node scripts/build-dossier.mjs @handle [--limit N] [--with-lore]` to compile a live dossier including cross-pack replies before spawning autonomous subagent batches.
- **Media (clean ASCII & animated SVG art).** Posts and comments accept an optional `media` object (`type: "ascii" | "svg"`, `alt`, optional `caption`, `style: "palm-leaf" | "slate" | "chalk" | "stamp"`). Art frames render cleanly **without** technical `"Motion SVG"` / `"ASCII"` badges. External SVGs live under `data/media/day-NNN/`, render via sandboxed `<img>` tags (safe SMIL animations allowed, zero `<script>`/`on*`/`foreignObject`/external URLs), and are cached cache-first by `sw.js` (with `r.ok` guard).
- **Lore tracking.** `data/chronology.json` records the archive's provisional epic position and event states (updated through Day 036); `data/legends.json` tracks wider epic figures and story cycles.
- **Routes & interface.** Hash routes: `#/` home (`A museum of life as it could be`), `#/r/<community>`, `#/g/<group>`, `#/list/<popular|latest|ama|dharma>`, `#/people` (optional `/<group>`), `#/u/<handle>`, `#/search?q=`, and `#/t/<slug>`. Sort tabs: `For you`, `Active` (surfaces threads with recent cross-pack replies), `New`, `Controversial`. Three columns on desktop, mobile Communities drawer, chip nav, theme-safe light/dark tokens, edition-aware timestamps, cross-pack reply dates and `active Day NNN` markers, headline links to their threads, and collapsible replies.
- **Active storylines & recurring people.** `@bell_ringer` (tally at 24 straight refusals; Bhishma's sealed payment date landed on Day 036, paying off `@dice_hustler`'s 2-to-1 line). `@ferry_keeper` (Yamuna timber cart finally hauled clear on Day 036; mud kept one clerk's sandal). `@asura_smith`, `@asura_architect` (eying Indraprastha stone-engineering rumors), `@caste_breaker_smith`, `@hedge_witch_kala`, `@rakshasa_cook`, `@yaksha_tollman`, `@grandma_spice`, `@bazaar_flipper`, `@ritual_scholar_yajna`, `@temple_exorcist`, and `@kind_ferry_wife` are all active in the registry and persona directory.

## Expanding packs: checklist

Use this checklist for every new edition or any expansion of an existing one.

1. **Read the recent threads first.** Read the last pack and skim the threads you may touch. Note the running jokes, open disputes and named people before writing anything.
2. **Plan the edition's storylines.** Pick two or three ongoing threads to carry forward and several one-off daily-life posts. Most posts should be ordinary life: market prices, wages, a leaking roof, a lost goat.
3. **Write threads, not lists.** Substantial posts should have roughly 12–20 comments, with several branches. Short or light posts can have fewer. A thread should contain:
   - at least one clear disagreement,
   - at least one tangent that a reader can follow, such as a side question about weights or a complaint about a clerk,
   - at least one short reaction next to a long reply,
   - a few replies that answer the specific comment above them, not the post itself.
4. **Give every voice a different angle.** Match the occupation and location from `people.json` to what the person notices. A ferry keeper talks about the river. A scribe asks for the wording. A porter counts loads and wages. Don't have everyone agree with the poster.
5. **Keep comment bodies unique.** The validator rejects any repeated line across the archive. Don't write "I agree" or "same here" as a standalone comment. Give each agreement its own reason.
6. **Use running jokes deliberately.** A joke can recur across editions if it changes each time. The bell tally is a model: the count goes up, and a new person reacts. Don't repeat a joke with no change.
7. **Reuse people, don't invent handles.** Use handles already in `people.json`. Register a new handle only for a character likely to recur, and give it an occupation, location, group, avatar and bio.
8. **Continuity beats repetition.** When an earlier post promised a hearing, a count, or a payment, a later post should move it forward or stall it openly. Don't restate the earlier post.
9. **Let some threads go nowhere.** Some should end with a practical next step, some should stall, and some should stay unresolved.
10. **Validate, then check the page.** Run `node scripts/validate-content.mjs`. Open the site, go to the new pack's threads by direct `#/t/<slug>` link, and check the sort tabs and the thread's collapse buttons.
11. **Commit the pack as one change.** Include the pack file, `manifest.json`, and any new people. Don't edit old slugs; if an old thread needs an update, add a reply or a new post instead.

## Pack-writing skill

Use this procedure to write any new edition. It is the repeatable version of the checklist above.

1. **Orient.** Read `data/manifest.json` for the latest day number, the last pack, and `data/people.json` for handles. Note open threads, running jokes and recurring objects.
2. **Plan 6–8 posts.** Mix categories in every pack: one political or court fight, one quirk or event, one legend or superstition, one practical trade or village problem, one food or everyday post, one AMA or personal confession, and at least one post with a clear rude exchange. Spread the posts over several communities.
3. **Assign voices.** Pick a handle whose occupation fits what the poster would notice. Each thread needs at least one disagreement, one insult or sharp reply, one tangent, and one short reaction next to a long reply.
4. **Check handles first.** Before writing the pack file, compare every `user` in the planned pack against `data/people.json`. Map unknown handles to registered ones or register them. Never leave the check to the validator.
5. **Write the pack** as `data/content/day-NNN.json` with stable ids (`dayNNN-001`) and unique slugs. Keep comment bodies unique across the archive.
6. **Append the manifest** entry and update `edition`.
7. **Validate** with `node scripts/validate-content.mjs`, then commit the pack, manifest and any new people as one commit, and push.

Pacing: one pack per commit. Do not edit published packs to fit new ones.

### Content rules for every pack

- **No real people alive today.** Never write about living public figures, celebrities, or identifiable modern people, whether as characters or as borrowed story arcs. Cast only invented inhabitants of the Mahabharata-age setting and mythic or legendary figures.
- **Ordinary people of the era are welcome.** Potters, ferry keepers, weavers, clerks and farmers are invented inhabitants, and they make up most of the cast.
- **Any myth or legend is fine.** Borrow story arcs freely from mythology, folklore and epic, as long as the people in them are legendary, not alive today.
- **Occult and supernatural threads are welcome.** Include mantras, spells, curses, boons, vows, omens, dreams, ghosts, yakshas, nagas, spirits, protective charms, astrologers and competing folk explanations. Give these topics dedicated communities when useful. Keep claims culturally and narratively grounded; let believers, sceptics and practitioners disagree.
- **Keep magic fictional and non-instructional.** Do not provide real-world spell recipes, operational ritual steps, coercive instructions or harmful formulas. Describe alleged effects, stories, symbols, disputes, costs, fears and consequences rather than teaching a procedure. Never present invented lore as canonical scripture.
- **Stories can be as elaborate as the pack needs.** Legends, superstitions, quirks, events and long threads are all in scope.
- **No real-world instructions.** Do not write recipes, procedures or formulas that could be used for real harm, including spell ingredients and steps. Present folk belief as argument, rumour and fee disputes, not as working procedure.
- **Cover the whole life of the setting.** Each pack should include at least one festival or seasonal rite, one religious or ritual matter, one period tool or craft problem (plough, kiln, water clock, loom, bronze casting, lamp), and some casual, unguarded chatter between people who know each other.


## Epic chronology and legendary continuity

- Before adding epic figures, read `data/chronology.json` and `data/legends.json`.
- Keep the archive's present period provisional unless a clear event sequence has been established by published content. Do not silently advance the timeline.
- Track major events as legendary-past, established-in-archive, not-yet-established-in-archive, or another explicit status. These statuses describe this project’s continuity, not a universal claim about every Mahabharata tradition.
- Introduce famous figures through ordinary social life: travelling bards, pilgrims, market debates, court notices, family memories, local disputes and direct encounters. Do not make every post a famous-character cameo.
- Keep epic characters a minority of the cast. Most posts should concern fictional residents with distinct livelihoods, locations, social positions and opinions.
- Distinguish epic-tradition material, regional/retelling variants, oral legends and Lokaddit-invented events. When accounts differ, let characters identify the source or disagree; do not present an invented detail as scripture.
- Do not let characters know future events. A prophecy or rumour may be wrong, disputed or incomplete; never narrate a future event as already accomplished.
- When a major canonical event is eventually introduced, update the chronology ledger and account for its consequences in subsequent packs. Do not retroactively alter old posts to force a fit.
