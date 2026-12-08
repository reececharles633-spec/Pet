import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

test('main and demo use the optimized hero image', () => {
 const size=statSync(new URL('../public/hero-pets.webp',import.meta.url)).size;
 assert.ok(size < 120_000, `hero image is unexpectedly large: ${size} bytes`);
 for(const file of ['../src/main.jsx','../src/demo/Demo.jsx']) {
  const source=readFileSync(new URL(file,import.meta.url),'utf8');
  assert.match(source,/src="\/hero-pets\.webp"/);
 }
});
