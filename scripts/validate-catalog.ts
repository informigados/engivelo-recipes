import { loadCatalog } from './lib/catalog.ts';
import { repositoryRoot, runCheck } from './lib/files.ts';

runCheck(() => {
  const { entries, errors } = loadCatalog(repositoryRoot);
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(`Catalog valid (${entries.length} recipes).`);
});
