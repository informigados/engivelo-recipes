import { lstatSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadCatalog } from './catalog.ts';
import type { CatalogEntry } from './catalog.ts';

const startMarker = '<!-- catalog:start -->';
const endMarker = '<!-- catalog:end -->';

function escapeMarkdown(text: string): string {
  return text.replace(/[\\\x60*_{}\[\]<>()|&!]/gu, '\\$&');
}

function renderIndex(entries: CatalogEntry[]): string {
  if (!entries.length) return 'No recipes are available yet.';
  return [
    '| Recipe | Category | Tags | Kind | Maturity |',
    '| --- | --- | --- | --- | --- |',
    ...entries.map((entry) =>
      `| [${escapeMarkdown(entry.title)}](${entry.readmePath}) | ${entry.category} | ${entry.tags.join(', ')} | ${entry.kind} | ${entry.maturity} |`),
  ].join('\n');
}

export function syncIndex(root: string, checkOnly: boolean): number {
  const { entries, errors } = loadCatalog(root);
  if (errors.length) throw new Error(errors.join('\n'));

  const readme = resolve(root, 'README.md');
  const catalog = resolve(root, 'catalog.json');
  if (!lstatSync(readme).isFile() || lstatSync(catalog, { throwIfNoEntry: false })?.isFile() === false) {
    throw new Error('README.md and catalog.json must be regular files.');
  }

  const currentReadme = readFileSync(readme, 'utf8');
  const lines = currentReadme.replaceAll('\r\n', '\n').split('\n');
  const start = lines.indexOf(startMarker);
  const end = lines.indexOf(endMarker);
  if (start < 0 || end <= start || start !== lines.lastIndexOf(startMarker) || end !== lines.lastIndexOf(endMarker)) {
    throw new Error('README.md must contain one ordered pair of catalog markers.');
  }

  const nextReadme = [
    ...lines.slice(0, start + 1), '', renderIndex(entries), '', ...lines.slice(end),
  ].join('\n');
  const nextCatalog = `${JSON.stringify({ schemaVersion: 1, recipes: entries }, null, 2)}\n`;
  const currentCatalog = lstatSync(catalog, { throwIfNoEntry: false })
    ? readFileSync(catalog, 'utf8')
    : undefined;

  const outputs = [
    { file: readme, name: 'README.md', current: currentReadme, next: nextReadme },
    { file: catalog, name: 'catalog.json', current: currentCatalog, next: nextCatalog },
  ].filter(({ current, next }) => current !== next);

  if (checkOnly && outputs.length) {
    throw new Error(`Stale catalog output: ${outputs.map(({ name }) => name).join(', ')}. Run pnpm build.`);
  }
  for (const { file, next } of outputs) writeFileSync(file, next, 'utf8');
  return entries.length;
}
