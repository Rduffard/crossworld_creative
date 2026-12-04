import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [mode, revisionsDirectory] = process.argv.slice(2);
if (!revisionsDirectory || !['write', 'verify'].includes(mode)) {
  console.error('Usage: node scripts/taxi-cop-manuscript.mjs <write|verify> <revisions-directory>');
  process.exit(1);
}

const chapterCount = 24;
const chapterFile = /^Taxi_Cop_Chapter_(\d+)_(.+)\.txt$/u;
const chapterHeading = /^(chapter (\d+) [–-] ([^\r\n]*))(\r\n|\n)/iu;
const word = /[\p{L}\p{N}]+(?:[’'‐‑-][\p{L}\p{N}]+)*/gu;
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const assetDirectory = new URL('../public/literary-assets/', import.meta.url);
const asset = new URL('taxi-cop.json', assetDirectory);
const sourceHash = createHash('sha256');

const files = readdirSync(revisionsDirectory, { withFileTypes: true })
  .filter((entry) => entry.isFile() && chapterFile.test(entry.name))
  .map(({ name }) => {
    const [, number, title] = name.match(chapterFile);
    return { name, number: Number(number), filenameTitle: title.replaceAll('_', ' ') };
  })
  .sort((a, b) => a.number - b.number);

assert.deepEqual(
  files.map(({ number }) => number),
  Array.from({ length: chapterCount }, (_, index) => index + 1),
  'Expected one revised source file for each chapter from 1 to 24.',
);

let wordCount = 0;
const chapters = files.map(({ name, number, filenameTitle }) => {
  const bytes = readFileSync(join(revisionsDirectory, name));
  sourceHash.update(bytes);
  const source = decoder.decode(bytes);
  const opening = source.match(chapterHeading);

  // The Chapter 10 source begins directly with prose. Its filename supplies the title.
  if (number === 10) {
    assert.equal(opening, null, 'Chapter 10 has acquired an unexpected source heading.');
  } else {
    assert.equal(Number(opening?.[2]), number, 'The source heading and filename must agree.');
  }

  const heading = opening?.[1] ?? null;
  const headingBreak = opening?.[4] ?? '';
  const title = opening?.[3].trim() ?? filenameTitle;
  const text = opening ? source.slice(opening[0].length) : source;
  assert.ok(text.trim(), 'A chapter must contain prose.');
  wordCount += Array.from(text.matchAll(word)).length;

  return { number, title, heading, headingBreak, text };
});

const edition = { title: 'Taxi Cop', wordCount, chapters };
if (mode === 'write') {
  mkdirSync(assetDirectory, { recursive: true });
  writeFileSync(asset, JSON.stringify(edition, null, 2) + '\n', 'utf8');
}

const published = JSON.parse(readFileSync(asset, 'utf8'));
assert.deepEqual(published, edition);
published.chapters.forEach(({ heading, headingBreak, text }, index) => {
  const original = readFileSync(join(revisionsDirectory, files[index].name));
  assert.deepEqual(Buffer.from((heading ?? '') + headingBreak + text, 'utf8'), original, files[index].name);
});
console.log(
  'Verified all %d Taxi Cop chapters and %d prose words against the revised source files.',
  chapters.length,
  wordCount,
);
console.log('Combined chapter source SHA-256: %s', sourceHash.digest('hex'));
