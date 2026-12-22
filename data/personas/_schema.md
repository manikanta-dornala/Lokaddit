# Lokaddit Persona Directory

Agent-only character sheets for the persistent inhabitants listed in `data/people.json`.
These files are **never fetched by the browser** — keeping the public site slim while giving subagents distinct voices, blind spots, emoji/art habits, and evolving memory across editions.

## File format

One JSON file per inhabitant at `data/personas/<handle_without_at>.json`:

```json
{
  "handle": "@example_handle",
  "tier": "core | recurring | resident",
  "voice": "Short description of cadence, register, and attitude.",
  "speech_habits": ["concrete quirks", "favorite framings"],
  "emoji_profile": {
    "frequency": "none | rare | occasional | frequent | chaotic",
    "palette": ["🌾", "⚖"],
    "note": "When and how they use emojis (or why they refuse to)."
  },
  "art_style": "none | ascii-diagram | chalk-meme | palm-leaf-sketch | stamp",
  "blind_spots": ["What they tend to miss or rationalize away."],
  "pet_peeves": ["What immediately sets them off in a thread."],
  "never_says": ["Phrases or tones that break character."],
  "relationships": {
    "@other_handle": "Short stance or history."
  },
  "memory": [
    "Short evolving facts from published packs (update when an arc shifts)."
  ]
}
```

## Autonomous cross-pack batch workflow

New editions only depend on **past published packs** — never on drafts inside the same run:

1. **Snapshot past state:** compile dossiers with `node scripts/build-dossier.mjs @handle` plus open threads from `day-001` through `day-(N-1)`.
2. **Spawn independent persona batches in parallel:** each subagent inhabits 1–3 personas, reads only what already happened in past packs, and independently chooses:
   - **New posts** (`posts[]`, with `thread: []` — leaving them open for *future* runs' subagents to reply to — or short spontaneous reactions when appropriate), and/or
   - **Cross-pack replies** (`replies[]`, targeting a real `targetSlug` and optional `parentCommentBody` from an **earlier** pack!).
3. **Merge & validate:** assemble `posts` and `replies` into `data/content/day-NNN.json`, append to `data/manifest.json`, update `memory` entries for characters whose arcs shifted, and run `node scripts/validate-content.mjs` (which enforces that every `replies[]` target belongs to a strictly earlier pack).
4. **Next run wakes up aware:** because `index.html` and `build-dossier.mjs` merge `pack.replies` onto past threads, the next day's subagents naturally see everything that unfolded and keep replying across days.

## Universe range

Inhabitants are real people living inside their world — not polite cardboard spokespeople:
- Caste pride, lower-caste craft dignity, gatekeeping, resentment, and unlikely solidarity.
- Demons, asuras, rakshasas, yakshas, nagas, and forest beings speaking for themselves.
- Genuine jerks/assholes alongside warm, generous neighbors.
- Magic, spells, witches, village potions, cooking recipes, fictional mythic brew recipes (never harmful real-world instructions), rituals, agoras, and questionable practices.
- Active commerce: people trying to sell things, looking to buy things, haggling, flipping damaged lots, and bragging or complaining about deals.
