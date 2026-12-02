// checks members.json. run with `npm run validate`.
//
//   node scripts/validate.mjs                       shape + duplicates only
//   node scripts/validate.mjs --base old.json       also: ring order kept, and new
//                                                   members' sites respond (used in ci)

import { readFileSync } from 'node:fs';

const FILE = 'members.json';
const KEYS = ['id', 'name', 'url', 'year', 'major'];
const RESERVED = ['random', 'join', '404', '_astro', 'favicon.svg'];

const errors = [];
const warnings = [];
const fail = (msg) => errors.push(msg);

function load(path) {
	try {
		return JSON.parse(readFileSync(path, 'utf8'));
	} catch (e) {
		console.error(`✗ ${path} isn't valid json: ${e.message}`);
		process.exit(1);
	}
}

const members = load(FILE);
const baseIdx = process.argv.indexOf('--base');
const base = baseIdx > -1 ? load(process.argv[baseIdx + 1]) : null;

if (!Array.isArray(members)) {
	console.error(`✗ ${FILE} must be a list ([ ... ])`);
	process.exit(1);
}

// shape
const normalise = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').toLowerCase();
const seenIds = new Map();
const seenUrls = new Map();

members.forEach((m, i) => {
	const at = `entry ${i + 1}${m && m.id ? ` (${m.id})` : ''}`;
	if (typeof m !== 'object' || m === null || Array.isArray(m)) return fail(`${at}: must be an object`);

	for (const k of Object.keys(m)) if (!KEYS.includes(k)) fail(`${at}: unknown field "${k}" (allowed: ${KEYS.join(', ')})`);

	if (typeof m.id !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.id) || m.id.length > 40)
		fail(`${at}: id must be lowercase letters, numbers and single dashes, up to 40 characters`);
	else if (RESERVED.includes(m.id)) fail(`${at}: id "${m.id}" is reserved, pick another`);

	if (typeof m.name !== 'string' || !m.name.trim() || m.name.length > 80) fail(`${at}: name is required (up to 80 characters)`);

	let url;
	try {
		url = new URL(m.url);
		if (url.protocol !== 'https:') fail(`${at}: url must start with https://`);
	} catch {
		fail(`${at}: url must be a full link like https://example.com`);
	}

	if (m.year !== undefined && (!Number.isInteger(m.year) || m.year < 1990 || m.year > 2040))
		fail(`${at}: year should be a graduation year number like 2028 (no quotes)`);
	if (m.major !== undefined && (typeof m.major !== 'string' || !m.major.trim() || m.major.length > 80))
		fail(`${at}: major should be text (up to 80 characters)`);

	if (typeof m.id === 'string') {
		if (seenIds.has(m.id)) fail(`${at}: id "${m.id}" is already used by entry ${seenIds.get(m.id)}`);
		seenIds.set(m.id, i + 1);
	}
	if (url) {
		const key = normalise(m.url);
		if (seenUrls.has(key)) fail(`${at}: ${m.url} is already in the ring (entry ${seenUrls.get(key)})`);
		seenUrls.set(key, i + 1);
	}
});

// against the main branch: keep everyone's place, check new sites are up
let added = [];
if (base && errors.length === 0) {
	const baseIds = base.map((m) => m.id);
	const kept = members.map((m) => m.id).filter((id) => baseIds.includes(id));
	const expected = baseIds.filter((id) => kept.includes(id));
	if (kept.join() !== expected.join()) fail('existing members were reordered. add yourself to the end of the list instead');

	added = members.filter((m) => !baseIds.includes(m.id));
	for (const m of added) {
		try {
			const res = await fetch(m.url, {
				redirect: 'follow',
				signal: AbortSignal.timeout(15000),
				headers: { 'user-agent': 'yale-webring-check' },
			});
			if (!res.ok) {
				fail(`${m.id}: ${m.url} answered ${res.status}. is the site live?`);
				continue;
			}
			const html = await res.text();
			if (!html.includes(`/${m.id}/next`) || !html.includes(`/${m.id}/prev`))
				warnings.push(`${m.id}: couldn't find the ring widget on ${m.url} yet. add it so people can move through the ring (see /join)`);
		} catch (e) {
			fail(`${m.id}: couldn't reach ${m.url} (${e.name === 'TimeoutError' ? 'timed out' : e.message})`);
		}
	}
}

for (const w of warnings) console.log(`! ${w}`);
if (errors.length) {
	for (const e of errors) console.error(`✗ ${e}`);
	process.exitCode = 1;
} else {
	console.log(`✓ ${members.length} members look good${base ? `, ${added.length} new` : ''}`);
}
