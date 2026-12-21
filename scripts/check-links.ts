import { checkLinks } from './lib/links.ts';
import { repositoryRoot, runCheck } from './lib/files.ts';

runCheck(() => {
  const { files, errors } = checkLinks(repositoryRoot);
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(`Internal Markdown links valid (${files} files).`);
});
