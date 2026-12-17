// Entry for make.fun's "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261216-2000), Node 22, standard library only, no network.
//
// The entry itself is the posts on X named in POSTS.json: up to 4 posts from
// one public account, each quoting a different @makefunai pool post, each
// carrying make.fun / @makefunai and the entrant's play code, with a like on
// every make.fun post answered. The house reads POSTS.json and the posts'
// reposts, quotes and likes; score = likes + 2*reposts + 2*quotes.
//
// This program validates POSTS.json (1-4 X status URLs, all from one handle)
// and writes a deterministic summary to the output directory. It prints
// nothing on success and exits 0. Outside the grader, MAKEFUN_BOT_DIR and
// MAKEFUN_OUTPUT_DIR stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
const data = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  console.error('POSTS.json must name between 1 and 4 posts');
  process.exit(1);
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();

for (const post of data.posts) {
  if (typeof post !== 'string') {
    console.error('every post must be a URL string');
    process.exit(1);
  }
  const match = pattern.exec(post);
  if (!match) {
    console.error(`not an X status URL: ${post}`);
    process.exit(1);
  }
  handles.add(match[2].toLowerCase());
  ids.add(match[3]);
}

if (handles.size !== 1) {
  console.error('all posts must come from one X account');
  process.exit(1);
}
if (handles.has('makefunai')) {
  console.error('posts must not be by @makefunai itself');
  process.exit(1);
}
if (ids.size !== data.posts.length) {
  console.error('posts must be distinct');
  process.exit(1);
}

const summary = {
  bounty: 'boost-x-daily-20261216-2000',
  account: [...handles][0],
  count: data.posts.length,
  posts: data.posts,
};

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), JSON.stringify({ posts: data.posts }, null, 2) + '\n');
writeFileSync(join(OUTPUT_DIR, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
