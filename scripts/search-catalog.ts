import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import type { CatalogEntry } from './lib/catalog.ts';
import { runCheck } from './lib/files.ts';

runCheck(() => {
  const { values } = parseArgs({
    options: {
      category: { type: 'string' },
      tag: { type: 'string', multiple: true, default: [] },
    },
  });
  const { recipes } = JSON.parse(readFileSync(new URL('../catalog.json', import.meta.url), 'utf8')) as {
    recipes: CatalogEntry[];
  };
  const matches = recipes.filter((entry) =>
    (!values.category || entry.category === values.category)
    && values.tag.every((tag) => entry.tags.includes(tag)),
  );
  for (const entry of matches) {
    console.log(`${entry.id}\t${entry.maturity}\t${entry.readmePath}`);
  }
  console.log(`${matches.length} matching recipes.`);
});
