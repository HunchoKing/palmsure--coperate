#!/usr/bin/env node
// npm run blog:sync
// Copies APPROVED blog posts from the Notion database "Palmsure — Blog"
// into content/blog/<slug>.md. Runs on Ronnie's computer only: the live
// site never talks to Notion and needs no secret.
//
// Needs .env.local (never committed; .gitignore has `.env*.local`):
//   NOTION_TOKEN=...
//   NOTION_BLOG_DATABASE_ID=...
//
// A post is exported only when ALL of these are true:
//   Status = "Published", "Compliance approved" is ticked, Date is today or
//   earlier (South African date). Every other post's file is removed.
//
// The token is only ever put in the Authorization header. It is never
// printed, logged or written to a file.

import { existsSync, readdirSync, readFileSync, writeFileSync, unlinkSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'content', 'blog');
const NOTION_VERSION = '2022-06-28';
// Only for the automatic test (a local stand-in for Notion). Never set this normally.
const API = (process.env.NOTION_API_BASE || 'https://api.notion.com').replace(/\/$/, '');

// ---------- 1. secrets ----------
const envFile = join(ROOT, '.env.local');
if (existsSync(envFile)) process.loadEnvFile(envFile);
const TOKEN = process.env.NOTION_TOKEN;
const DB_ID = (process.env.NOTION_BLOG_DATABASE_ID || '').replace(/-/g, '').trim();
if (!TOKEN || !DB_ID) {
  console.error('Missing NOTION_TOKEN or NOTION_BLOG_DATABASE_ID. Put both in .env.local (see README).');
  process.exit(1);
}

async function notion(path, body) {
  const res = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let msg = '';
    try { msg = (await res.json()).message || ''; } catch {}
    // Status and Notion's message only: never the request headers.
    throw new Error(`Notion answered ${res.status} for ${path.split('?')[0]}${msg ? `: ${msg}` : ''}`);
  }
  return res.json();
}

// ---------- 2. which posts ----------
// Today's date in South Africa (the site's audience), as YYYY-MM-DD.
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg' }).format(new Date());

async function approvedPosts() {
  const pages = [];
  let cursor;
  do {
    const data = await notion(`/v1/databases/${DB_ID}/query`, {
      filter: {
        and: [
          { property: 'Status', status: { equals: 'Published' } },
          { property: 'Compliance approved', checkbox: { equals: true } },
          { property: 'Date', date: { on_or_before: today } },
        ],
      },
      sorts: [{ property: 'Date', direction: 'descending' }],
      start_cursor: cursor,
      page_size: 100,
    });
    pages.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  // Check the three rules again here, so a wrong filter can never publish a post.
  return pages.filter((p) => {
    const pr = p.properties || {};
    return !p.archived && !p.in_trash
      && pr['Status']?.status?.name === 'Published'
      && pr['Compliance approved']?.checkbox === true
      && !!pr['Date']?.date?.start && pr['Date'].date.start.slice(0, 10) <= today;
  });
}

// ---------- 3. Notion -> Markdown ----------
const plain = (rt = []) => rt.map((t) => t.plain_text).join('');

function inline(rt = []) {
  return rt.map((t) => {
    let s = t.plain_text.replace(/([\\*_`\[\]])/g, '\\$1');
    if (!s.trim()) return s;
    const a = t.annotations || {};
    // keep spaces outside the ** so Markdown stays valid
    const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    s = s.trim();
    if (a.code) s = '`' + s.replace(/\\([\\*_`\[\]])/g, '$1') + '`';
    if (a.bold) s = `**${s}**`;
    if (a.italic) s = `*${s}*`;
    const href = t.href || t.text?.link?.url;
    if (href) s = `[${s}](${href})`;
    return lead + s + trail;
  }).join('');
}

async function children(id) {
  const out = [];
  let cursor;
  do {
    const data = await notion(`/v1/blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`);
    out.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return out;
}

const skipped = new Set();
async function toMarkdown(blocks, depth = 0) {
  const lines = [];
  const pad = '   '.repeat(depth);
  let n = 0;
  for (const b of blocks) {
    const v = b[b.type] || {};
    n = b.type === 'numbered_list_item' ? n + 1 : 0;
    let line = null;
    switch (b.type) {
      case 'paragraph': line = inline(v.rich_text); break;
      case 'heading_1': line = '## ' + inline(v.rich_text); break; // the page H1 is the post title
      case 'heading_2': line = '## ' + inline(v.rich_text); break;
      case 'heading_3': line = '### ' + inline(v.rich_text); break;
      case 'bulleted_list_item': line = '- ' + inline(v.rich_text); break;
      case 'numbered_list_item': line = `${n}. ` + inline(v.rich_text); break;
      case 'quote': line = '> ' + inline(v.rich_text); break;
      case 'divider': line = '---'; break;
      default: skipped.add(b.type);
    }
    if (line === null) continue;
    const isList = /^(bulleted|numbered)_list_item$/.test(b.type);
    const next = blocks[blocks.indexOf(b) + 1];
    const nextSameList = next && next.type === b.type;
    lines.push(pad + line + (isList && nextSameList ? '\n' : '\n\n'));
    if (b.has_children && isList) {
      lines.push(await toMarkdown(await children(b.id), depth + 1));
    }
  }
  return lines.join('');
}

export function slugify(s) {
  return s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

const q = (s) => JSON.stringify(s ?? ''); // a JSON string is a valid YAML string

// ---------- 4. write files ----------
async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const posts = await approvedPosts();
  const keep = new Set();
  const result = { added: [], updated: [], unchanged: [], removed: [] };

  for (const p of posts) {
    const pr = p.properties;
    const title = plain(pr['Name']?.title).trim();
    const slug = slugify(plain(pr['Slug']?.rich_text).trim() || title);
    if (!title || !slug) { console.warn(`Skipped a post with no title (${p.url || p.id}).`); continue; }
    if (keep.has(slug)) { console.warn(`Skipped "${title}": another post already uses the slug "${slug}".`); continue; }
    keep.add(slug);

    const front = [
      '---',
      `title: ${q(title)}`,
      `date: ${q(pr['Date'].date.start.slice(0, 10))}`,
      `description: ${q(plain(pr['Description']?.rich_text).trim())}`,
      `slug: ${q(slug)}`,
      `author: ${q(plain(pr['Author']?.rich_text).trim() || 'Palmsure Insurance Brokers')}`,
      `stage: ${q(pr['Stage']?.select?.name || '')}`,
      `tags: ${JSON.stringify((pr['Tags']?.multi_select || []).map((t) => t.name))}`,
      '---',
      '',
    ].join('\n');
    const body = (await toMarkdown(await children(p.id))).trim() + '\n';
    const text = front + body;

    const file = join(OUT_DIR, `${slug}.md`);
    const old = existsSync(file) ? readFileSync(file, 'utf8') : null;
    if (old === text) result.unchanged.push(slug);
    else { writeFileSync(file, text); (old === null ? result.added : result.updated).push(slug); }
  }

  // Remove files of posts that are no longer Published + approved + dated.
  for (const f of readdirSync(OUT_DIR)) {
    if (!f.endsWith('.md')) continue;
    if (!keep.has(f.slice(0, -3))) { unlinkSync(join(OUT_DIR, f)); result.removed.push(f.slice(0, -3)); }
  }

  const list = (a) => (a.length ? ` (${a.join(', ')})` : '');
  console.log(`Blog sync (${today}): ${posts.length} post(s) approved in Notion.`);
  console.log(`  added:     ${result.added.length}${list(result.added)}`);
  console.log(`  updated:   ${result.updated.length}${list(result.updated)}`);
  console.log(`  removed:   ${result.removed.length}${list(result.removed)}`);
  console.log(`  unchanged: ${result.unchanged.length}`);
  if (skipped.size) console.log(`  Note: these Notion block types are not copied: ${[...skipped].join(', ')}`);

  // Rebuild the site's post list and sitemap from content/blog (no network).
  execFileSync(process.execPath, [join(ROOT, 'scripts', 'blog-build.mjs')], { stdio: 'inherit' });
}

main().catch((e) => { console.error('Blog sync failed: ' + e.message); process.exit(1); });
