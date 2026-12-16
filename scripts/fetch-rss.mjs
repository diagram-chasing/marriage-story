#!/usr/bin/env node
// Fetches the studio RSS feed and writes the two latest posts not already
// featured on this page to src/lib/data/latest-posts.json for the footer. The script
// runs at the start of every build. On failure it keeps the committed JSON so
// that offline dev and flaky-network builds still succeed.

import { existsSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { BASE_PATH, CANONICAL_ORIGIN, sirAtlas } from '../story.config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = join(__dirname, '../src/lib/data/latest-posts.json');
const FEED_URL = CANONICAL_ORIGIN + '/rss.xml';
const CANONICAL_HOST = new URL(CANONICAL_ORIGIN).origin;
const SIR_PATH = new URL(sirAtlas.url).pathname.replace(/\/+$/, '');
const SIR_SLUG = SIR_PATH.split('/').pop();
const STORY_PATH = BASE_PATH.replace(/\/+$/, '');

function isExcluded(link) {
	try {
		const url = new URL(link, FEED_URL);
		if (url.origin !== CANONICAL_HOST) return false;
		const pathname = url.pathname.replace(/\/+$/, '');
		return (
			pathname === STORY_PATH || pathname === SIR_PATH || pathname.split('/').pop() === SIR_SLUG
		);
	} catch {
		return false;
	}
}

function parseRSS(xmlText) {
	const items = [];
	const itemRegex = /<item>([\s\S]*?)<\/item>/g;
	let match;

	while ((match = itemRegex.exec(xmlText)) !== null) {
		const itemContent = match[1];

		const title = (
			itemContent.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/s)?.[1] ||
			itemContent.match(/<title>(.*?)<\/title>/s)?.[1] ||
			''
		).trim();

		const link = (itemContent.match(/<link>(.*?)<\/link>/s)?.[1] || '').trim();

		const description =
			itemContent.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/s)?.[1] ||
			itemContent.match(/<description>(.*?)<\/description>/s)?.[1] ||
			'';

		const rawDate = (itemContent.match(/<pubDate>(.*?)<\/pubDate>/s)?.[1] || '').trim();
		const parsedDate = new Date(rawDate);
		if (Number.isNaN(parsedDate.getTime())) continue;

		// Read the image from the enclosure tag. Handle both attribute orders.
		const enclosureMatch =
			itemContent.match(/<enclosure[^>]*type="image[^"]*"[^>]*url="([^"]*)"/) ||
			itemContent.match(/<enclosure[^>]*url="([^"]*)"[^>]*type="image[^"]*"/);
		const image = enclosureMatch?.[1] || null;

		const cleanDescription = description.replace(/<[^>]*>/g, '').trim();
		const finalDescription =
			cleanDescription.length > 150 ? cleanDescription.substring(0, 150) + '...' : cleanDescription;

		items.push({
			title,
			link,
			description: finalDescription,
			pubDate: parsedDate.toISOString(),
			image
		});
	}

	return items
		.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))
		.filter((item) => !isExcluded(item.link))
		.slice(0, 2);
}

async function fetchRSSFeed() {
	try {
		console.log(`Fetching RSS feed from ${FEED_URL}...`);

		const response = await fetch(FEED_URL, { signal: AbortSignal.timeout(15000) });
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`);
		}

		const xmlText = await response.text();
		const feedItems = parseRSS(xmlText);

		if (feedItems.length === 0) {
			throw new Error('feed parsed to zero items');
		}

		writeFileSync(
			OUTPUT_PATH,
			JSON.stringify({ lastUpdated: new Date().toISOString(), items: feedItems }, null, 2) + '\n'
		);

		console.log(`Wrote ${feedItems.length} posts to src/lib/data/latest-posts.json`);
		feedItems.forEach((item, index) => {
			console.log(`${index + 1}. ${item.title} (${new Date(item.pubDate).toLocaleDateString()})`);
		});
	} catch (error) {
		console.warn(`Warning: could not refresh the RSS feed: ${error.message}`);
		if (existsSync(OUTPUT_PATH)) {
			console.warn('Keeping the committed latest-posts.json.');
		} else {
			// On a first run without network, seed an empty file so that imports resolve.
			writeFileSync(OUTPUT_PATH, JSON.stringify({ lastUpdated: null, items: [] }, null, 2) + '\n');
			console.warn('Wrote an empty latest-posts.json so that the build can proceed.');
		}
	}
}

fetchRSSFeed();
