import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { repositoryRoot } from '../../scripts/lib/files.ts';

function search(...filters: string[]) {
  return spawnSync(process.execPath, [resolve(repositoryRoot, 'scripts/search-catalog.ts'), ...filters], {
    encoding: 'utf8',
    timeout: 5000,
  });
}

it('searches the generated catalog across category and repeated tags', () => {
  const result = search('--category', 'ui', '--tag', 'playwright', '--tag', 'accessibility');
  expect(result.status, result.stderr).toBe(0);
  expect(result.stdout).toContain('form-states\t');
  expect(result.stdout).not.toContain('ci-smoke');
});

it('reports no entries for filters without matches and rejects unknown options', () => {
  const result = search('--category', 'testing', '--tag', 'accessibility');
  expect(result.status).toBe(0);
  expect(result.stdout).toContain('0 matching recipes.');
  expect(search('--unknown').status).toBe(1);
});
