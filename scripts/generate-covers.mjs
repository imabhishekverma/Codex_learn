import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { generatedCoverFiles } from '../server/src/gameCatalog.js';

for (const cover of generatedCoverFiles()) {
  const filePath = resolve('client/public', cover.publicPath.replace(/^\//, ''));
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, cover.svg);
}

console.log(`Generated ${generatedCoverFiles().length} game cover images.`);
