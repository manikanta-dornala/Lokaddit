#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const errors = [];
const fail = (message) => errors.push(message);
const manifest = read("data/manifest.json");
const world = read(manifest.world || "data/world.json");
const people = read(manifest.people || "data/people.json").people || [];
const handles = new Set();
for (const person of people) {
  if (!person.handle || !person.handle.startsWith("@")) fail("Person has invalid handle: " + JSON.stringify(person));
  else if (handles.has(person.handle)) fail("Duplicate person handle: " + person.handle);
  else handles.add(person.handle);
  if (/recurring fictional resident|perspective shaped by everyday life/i.test(person.bio || "") || person.occupation === "Resident") {
    fail("Placeholder bio/occupation for " + (person.handle || person.name));
  }
}
const communities = new Set((world.communities || []).map((c) => c.name));
const packEntries = (manifest.packs || []).map((entry) => typeof entry === "string" ? { path: entry } : entry);
const packIds = new Set();
const postIds = new Set();
const slugs = new Set();
let postCount = 0;
let commentCount = 0;
let maxDepth = 0;
const bodySeen = new Map();

const ALLOWED_ART_STYLES = new Set(["palm-leaf", "slate", "chalk", "stamp"]);
let mediaCount = 0;

function validateMedia(media, label) {
  if (media === undefined || media === null) return;
  if (typeof media !== "object" || Array.isArray(media)) {
    fail(label + ": media must be an object");
    return;
  }
  mediaCount++;
  if (media.type !== "ascii" && media.type !== "svg") {
    fail(label + ": media.type must be 'ascii' or 'svg'");
    return;
  }
  if (typeof media.alt !== "string" || !media.alt.trim()) {
    fail(label + ": media.alt must be a non-empty accessible description");
  }
  if (media.style !== undefined && !ALLOWED_ART_STYLES.has(media.style)) {
    fail(label + ": invalid media.style '" + media.style + "'");
  }
  if (media.type === "ascii") {
    if (typeof media.text !== "string" || !media.text.trim()) {
      fail(label + ": ascii media requires non-empty text");
      return;
    }
    const lines = media.text.split(/\r?\n/);
    if (lines.length > 30) fail(label + ": ascii art exceeds 30 lines (" + lines.length + ")");
    const widest = Math.max(...lines.map((l) => [...l].length));
    if (widest > 64) fail(label + ": ascii art exceeds 64 characters wide (" + widest + ")");
    return;
  }
  if (typeof media.src !== "string" || !media.src.startsWith("data/media/") || media.src.includes("..")) {
    fail(label + ": svg media.src must be a safe path under data/media/");
    return;
  }
  const fullPath = path.resolve(root, media.src);
  const mediaRoot = path.resolve(root, "data/media");
  if (!fullPath.startsWith(mediaRoot + path.sep) || !fs.existsSync(fullPath)) {
    fail(label + ": svg file not found: " + media.src);
    return;
  }
  const stat = fs.statSync(fullPath);
  if (stat.size > 24576) fail(label + ": svg exceeds 24 KB limit (" + stat.size + " bytes): " + media.src);
  const svg = fs.readFileSync(fullPath, "utf8");
  if (!/<svg[\s>]/i.test(svg) || !/viewBox=/i.test(svg)) {
    fail(label + ": svg must contain <svg> and viewBox: " + media.src);
  }
  if (/<script[\s>]/i.test(svg)) fail(label + ": svg contains forbidden <script>: " + media.src);
  if (/<foreignObject[\s>]/i.test(svg)) fail(label + ": svg contains forbidden <foreignObject>: " + media.src);
  if (/\son[a-z]+\s*=/i.test(svg)) fail(label + ": svg contains forbidden event handler attribute: " + media.src);
  if (/javascript:/i.test(svg)) fail(label + ": svg contains forbidden javascript: URI: " + media.src);
  const urls = svg.match(/https?:\/\/[^\s"'<>)]+/gi) || [];
  for (const url of urls) {
    if (!/^https?:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)\b/i.test(url)) {
      fail(label + ": svg contains forbidden external URL (" + url + "): " + media.src);
    }
  }
}

function visitComments(comments, postId, depth = 1) {
  if (!Array.isArray(comments)) {
    fail(postId + ": thread/replies must be arrays");
    return;
  }
  for (const item of comments) {
    commentCount++;
    maxDepth = Math.max(maxDepth, depth);
    if (Array.isArray(item)) {
      if (item.length !== 2) fail(postId + ": legacy comment must be [handle, body]");
      if (!handles.has(item[0])) fail(postId + ": unknown commenter " + item[0]);
      if (typeof item[1] !== "string" || !item[1].trim()) fail(postId + ": empty comment body");
      continue;
    }
    if (!item || typeof item !== "object") {
      fail(postId + ": invalid comment object");
      continue;
    }
    if (!handles.has(item.user)) fail(postId + ": unknown commenter " + item.user);
    if (typeof item.body !== "string" || !item.body.trim()) fail(postId + ": empty comment body");
    else if (bodySeen.has(item.body)) fail(postId + ": comment body repeats " + bodySeen.get(item.body) + ": " + item.body.slice(0, 60));
    else bodySeen.set(item.body, postId);
    if (item.media !== undefined) validateMedia(item.media, postId + " comment by " + item.user);
    if (item.replies !== undefined) visitComments(item.replies, postId, depth + 1);
  }
}

let crossReplyCount = 0;
const slugToPostInfo = new Map();

function collectBodies(list, set) {
  for (const raw of list || []) {
    const c = Array.isArray(raw) ? { body: raw[1], replies: [] } : raw;
    if (c && typeof c.body === "string") set.add(c.body);
    if (c && Array.isArray(c.replies)) collectBodies(c.replies, set);
  }
}

for (let pi = 0; pi < packEntries.length; pi++) {
  const entry = packEntries[pi];
  if (!entry.path) {
    fail("Manifest pack entry is missing path: " + JSON.stringify(entry));
    continue;
  }
  if (entry.id && packIds.has(entry.id)) fail("Duplicate pack id: " + entry.id);
  if (entry.id) packIds.add(entry.id);
  let pack;
  try { pack = read(entry.path); }
  catch (error) { fail("Cannot read pack " + entry.path + ": " + error.message); continue; }
  if (!Array.isArray(pack.posts)) {
    fail(entry.path + ": posts must be an array");
    continue;
  }
  for (const post of pack.posts) {
    postCount++;
    const label = post.id || entry.path + " post " + postCount;
    if (!post.id) fail(label + ": missing id");
    else if (postIds.has(post.id)) fail("Duplicate post id: " + post.id);
    else postIds.add(post.id);
    if (!post.slug) fail(label + ": missing stable slug");
    else if (slugs.has(post.slug)) fail("Duplicate post slug: " + post.slug);
    else slugs.add(post.slug);
    if (!communities.has(post.community)) fail(label + ": unknown community " + post.community);
    if (!handles.has(post.user)) fail(label + ": unknown post author " + post.user);
    if (!post.title || !post.body) fail(label + ": missing title or body");
    if (post.media !== undefined) validateMedia(post.media, label);
    const postBodies = new Set();
    collectBodies(post.thread || [], postBodies);
    if (post.slug) slugToPostInfo.set(post.slug, { packIndex: pi, bodies: postBodies });
    visitComments(post.thread || [], label);
  }
  if (pack.replies !== undefined) {
    if (!Array.isArray(pack.replies)) {
      fail(entry.path + ": replies must be an array");
    } else {
      for (const rep of pack.replies) {
        crossReplyCount++;
        commentCount++;
        const rLabel = (entry.id || entry.path) + " reply to " + (rep && rep.targetSlug);
        if (!rep || typeof rep !== "object") { fail(rLabel + ": invalid reply object"); continue; }
        const target = slugToPostInfo.get(rep.targetSlug);
        if (!target) { fail(rLabel + ": targetSlug not found in any earlier pack"); continue; }
        if (target.packIndex >= pi) fail(rLabel + ": cross-pack reply must target a strictly earlier pack");
        if (!handles.has(rep.user)) fail(rLabel + ": unknown replier " + rep.user);
        if (typeof rep.body !== "string" || !rep.body.trim()) fail(rLabel + ": empty reply body");
        else if (bodySeen.has(rep.body)) fail(rLabel + ": reply body repeats " + bodySeen.get(rep.body) + ": " + rep.body.slice(0, 60));
        else bodySeen.set(rep.body, rLabel);
        if (rep.parentCommentBody !== undefined && !target.bodies.has(rep.parentCommentBody)) {
          fail(rLabel + ": parentCommentBody not found in target thread");
        }
        if (typeof rep.body === "string") target.bodies.add(rep.body);
        if (rep.media !== undefined) validateMedia(rep.media, rLabel);
      }
    }
  }
}

console.log("Lokaddit archive check");
console.log("- " + packEntries.length + " packs");
console.log("- " + postCount + " posts");
console.log("- " + commentCount + " comments/replies (" + crossReplyCount + " cross-pack)");
console.log("- " + mediaCount + " media items (SVG/ASCII)");
console.log("- " + people.length + " registered inhabitants");
console.log("- deepest reply chain: " + maxDepth);
if (errors.length) {
  console.error("\nFound " + errors.length + " problem(s):");
  for (const error of errors) console.error("  - " + error);
  process.exitCode = 1;
} else {
  console.log("All good.");
}
