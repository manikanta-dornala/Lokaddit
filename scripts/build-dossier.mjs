#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const args = process.argv.slice(2);
const rawHandle = args.find((a) => !a.startsWith("--"));
if (!rawHandle) {
  console.error("Usage: node scripts/build-dossier.mjs @handle [--limit 12] [--with-lore]");
  process.exit(1);
}
const limitFlag = args.indexOf("--limit");
const limit = limitFlag !== -1 ? Math.max(1, Number(args[limitFlag + 1]) || 12) : 12;
const withLore = args.includes("--with-lore");
const handle = rawHandle.startsWith("@") ? rawHandle : "@" + rawHandle;
const slug = handle.replace(/^@/, "");

const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const people = read("data/people.json").people || [];
const person = people.find((p) => p.handle === handle);
if (!person) {
  console.error(`Unknown handle: ${handle}`);
  process.exit(1);
}

const personaPath = path.join(root, "data/personas", `${slug}.json`);
const persona = fs.existsSync(personaPath) ? JSON.parse(fs.readFileSync(personaPath, "utf8")) : null;

const manifest = read("data/manifest.json");
const packEntries = (manifest.packs || []).map((e) => (typeof e === "string" ? { path: e } : e));
const history = [];
let latestPack = null;

function walkReplies(list, post, packDate, parentUser) {
  for (const raw of list || []) {
    const c = Array.isArray(raw) ? { user: raw[0], body: raw[1], replies: [] } : raw;
    if (c.user === handle) {
      history.push({
        kind: "reply",
        date: packDate,
        community: post.community,
        postTitle: post.title,
        postSlug: post.slug,
        parentUser: parentUser || post.user,
        body: c.body,
      });
    }
    walkReplies(c.replies, post, packDate, c.user);
  }
}

const postsBySlug = new Map();
for (const entry of packEntries) {
  const pack = read(entry.path);
  latestPack = pack;
  const packDate = pack.date || entry.date || entry.id;
  for (const post of pack.posts || []) {
    postsBySlug.set(post.slug, post);
    if (post.user === handle) {
      history.push({
        kind: "post",
        date: packDate,
        community: post.community,
        postTitle: post.title,
        postSlug: post.slug,
        body: post.body,
      });
    }
    walkReplies(post.thread, post, packDate, null);
  }
  for (const rep of pack.replies || []) {
    if (rep.user === handle) {
      const target = postsBySlug.get(rep.targetSlug);
      history.push({
        kind: "reply",
        date: packDate,
        community: target ? target.community : "(archive)",
        postTitle: target ? target.title : rep.targetSlug,
        postSlug: rep.targetSlug,
        parentUser: target ? target.user : "thread",
        body: rep.body,
      });
    }
  }
}

const recent = history.slice(-limit);
const lines = [];
lines.push(`# Dossier: ${person.name} (${person.handle})`);
lines.push(`- **Occupation:** ${person.occupation}`);
lines.push(`- **Location:** ${person.location}`);
lines.push(`- **Group:** ${person.group}`);
lines.push(`- **Avatar:** ${person.avatar}`);
lines.push(`- **Bio:** ${person.bio}`);
lines.push(`- **Total archive activity:** ${history.length} item(s)`);

if (persona) {
  lines.push("");
  lines.push("## Persona sheet");
  lines.push(`- **Tier:** ${persona.tier}`);
  lines.push(`- **Voice:** ${persona.voice}`);
  if (persona.speech_habits?.length) lines.push(`- **Speech habits:** ${persona.speech_habits.join("; ")}`);
  if (persona.emoji_profile) {
    const ep = persona.emoji_profile;
    lines.push(`- **Emoji habit:** ${ep.frequency} ${ep.palette?.length ? `(${ep.palette.join(" ")})` : ""} — ${ep.note || ""}`.trim());
  }
  if (persona.art_style) lines.push(`- **Art style:** ${persona.art_style}`);
  if (persona.blind_spots?.length) lines.push(`- **Blind spots:** ${persona.blind_spots.join("; ")}`);
  if (persona.pet_peeves?.length) lines.push(`- **Pet peeves:** ${persona.pet_peeves.join("; ")}`);
  if (persona.never_says?.length) lines.push(`- **Never says:** ${persona.never_says.join("; ")}`);
  if (persona.relationships && Object.keys(persona.relationships).length) {
    lines.push("- **Relationships:**");
    for (const [other, note] of Object.entries(persona.relationships)) {
      lines.push(`  - ${other}: ${note}`);
    }
  }
  if (persona.memory?.length) {
    lines.push("- **Current memory / arcs:**");
    for (const m of persona.memory) lines.push(`  - ${m}`);
  }
}

lines.push("");
lines.push(`## Recent archive history (last ${recent.length} of ${history.length})`);
if (!recent.length) {
  lines.push("_No published posts or replies yet — this will be their debut._");
} else {
  for (const h of recent) {
    if (h.kind === "post") {
      lines.push(`- [${h.date} · POST · ${h.community}] "${h.postTitle}" — ${h.body.slice(0, 180)}${h.body.length > 180 ? "…" : ""}`);
    } else {
      lines.push(`- [${h.date} · REPLY to ${h.parentUser} · ${h.community}] on "${h.postTitle}": ${h.body}`);
    }
  }
}

if (latestPack) {
  lines.push("");
  lines.push(`## Latest edition context (${latestPack.date || latestPack.id})`);
  lines.push(latestPack.description || "");
  for (const hl of (latestPack.headlines || []).slice(0, 7)) {
    lines.push(`- ${hl.section}: ${hl.title}`);
  }
}

if (withLore || ["royalty", "scholars"].includes(person.group)) {
  const chron = read("data/chronology.json");
  lines.push("");
  lines.push("## Chronology guardrails");
  lines.push(`- **Current period:** ${chron.current_archive_position.label} (${chron.current_archive_position.status})`);
  lines.push(`- **Guardrail:** ${chron.current_archive_position.guardrail}`);
}

console.log(lines.join("\n"));
