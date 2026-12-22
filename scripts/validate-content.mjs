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
    if (item.replies !== undefined) visitComments(item.replies, postId, depth + 1);
  }
}

for (const entry of packEntries) {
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
    visitComments(post.thread || [], label);
  }
}

console.log("Vasuddit archive check");
console.log("- " + packEntries.length + " packs");
console.log("- " + postCount + " posts");
console.log("- " + commentCount + " comments/replies");
console.log("- " + people.length + " registered inhabitants");
console.log("- deepest reply chain: " + maxDepth);
if (errors.length) {
  console.error("\nFound " + errors.length + " problem(s):");
  for (const error of errors) console.error("  - " + error);
  process.exitCode = 1;
} else {
  console.log("All good.");
}
