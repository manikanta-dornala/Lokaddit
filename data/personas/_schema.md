# Vasuddit Persona Directory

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

## Subagent writer's-room workflow

1. Compile a live dossier for each cast member with `node scripts/build-dossier.mjs @handle`.
2. **Wave 1 (OPs):** spawn parallel subagents (one per post) with their dossier + post brief + optional `media` assignment.
3. **Wave 2 (First replies):** spawn commenters against the OPs so takes genuinely diverge.
4. **Wave 3 (Cross-replies):** give a second wave the OP + Wave 2 comments and require direct replies to specific comments (disagreements, tangents, misunderstandings, jokes, ASCII sketches, emoji reactions).
5. **Assemble & validate:** merge into `data/content/day-NNN.json`, append to `data/manifest.json`, update `memory` entries for characters whose situation changed, and run `node scripts/validate-content.mjs`.
