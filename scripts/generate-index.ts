import { repositoryRoot, runCheck } from './lib/files.ts';
import { syncIndex } from './lib/index-output.ts';

runCheck(() => {
  const args = process.argv.slice(2);
  const checkOnly = args[0] === '--check';
  if (args.length !== Number(checkOnly)) throw new Error('Usage: node scripts/generate-index.ts [--check]');
  const entries = syncIndex(repositoryRoot, checkOnly);
  console.log(`Catalog index ${checkOnly ? 'current' : 'generated'} (${entries} recipes).`);
});
