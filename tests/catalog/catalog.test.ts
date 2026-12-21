import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadCatalog } from '../../scripts/lib/catalog.ts';
import { checkLinks } from '../../scripts/lib/links.ts';
import { syncIndex } from '../../scripts/lib/index-output.ts';
import { repositoryRoot } from '../../scripts/lib/files.ts';

const template: Record<string, unknown> = JSON.parse(
  readFileSync(join(repositoryRoot, 'templates/recipe/recipe.json'), 'utf8'),
);
let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'engivelo-catalog-'));
  mkdirSync(join(root, 'recipes'));
});

afterEach(() => rmSync(root, { force: true, recursive: true }));

function write(relativePath: string, content: string): void {
  const file = join(root, relativePath);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, 'utf8');
}

function addRecipe(id: string, changes: Record<string, unknown> = {}): void {
  const directory = `recipes/architecture/${id}`;
  write(`${directory}/recipe.json`, JSON.stringify({ ...template, id, ...changes }));
  write(`${directory}/README.md`, '# Synthetic recipe\n');
}

describe('catalog validation', () => {
  it('accepts an empty catalog', () => {
    expect(loadCatalog(root)).toEqual({ entries: [], errors: [] });
  });

  it('reports duplicate slugs, missing paths, and invalid metadata in one run', () => {
    const fixture = join(repositoryRoot, 'tests/fixtures/invalid-catalog');
    expect(loadCatalog(fixture).errors).toEqual([
      'recipes/testing/invalid/recipe.json/maturity: must be equal to one of the allowed values',
      'recipes/testing/repeated/recipe.json: duplicate slug "repeated" (first declared in recipes/architecture/repeated/recipe.json)',
      'recipes/testing/repeated/recipe.json: missing example directory: examples/missing',
      'recipes/testing/repeated/recipe.json: missing skill file: skills/missing/SKILL.md',
    ]);
  });

  it('rejects a guide marked tested and an example with a date that does not exist', () => {
    addRecipe('guide', { maturity: 'tested' });
    addRecipe('example', {
      kind: 'example',
      maturity: 'tested',
      examplePath: 'examples/demo',
      testCommand: 'pnpm test',
      testedAt: '2026-02-30',
      testedVersions: { node: '26.12.1' },
    });
    expect(loadCatalog(root).errors).toEqual(expect.arrayContaining([
      expect.stringContaining('recipes/architecture/guide/recipe.json/maturity'),
      expect.stringContaining('recipes/architecture/example/recipe.json/testedAt'),
    ]));
  });

  it('requires the recipe path and rejects metadata paths outside the examples directory', () => {
    addRecipe('wrong-slug', { id: 'required-slug' });
    addRecipe('bad-path', {
      kind: 'example', testCommand: 'pnpm test', examplePath: 'examples/../other',
    });
    expect(loadCatalog(root).errors).toEqual(expect.arrayContaining([
      expect.stringContaining('expected recipes/architecture/required-slug/recipe.json'),
      expect.stringContaining('recipes/architecture/bad-path/recipe.json/examplePath'),
    ]));
  });

  it('accepts a skill with a matching name and rejects malformed frontmatter', () => {
    addRecipe('guide', { skillPath: 'skills/guide/SKILL.md' });
    write('skills/guide/SKILL.md', '---\nname: guide\ndescription: Apply the fixture.\n---\nUse the recipe.\n');
    expect(loadCatalog(root).errors).toEqual([]);

    write('skills/guide/SKILL.md', '---\nname: other\ndescription: []\n---\nUse the recipe.\n');
    expect(loadCatalog(root).errors).toEqual([
      expect.stringContaining('skill name must be a slug'),
      expect.stringContaining('skill description must contain'),
    ]);

    write('skills/guide/SKILL.md', '---\nname: guide\nname: duplicate\n---\nUse the recipe.\n');
    expect(loadCatalog(root).errors).toEqual(['skills/guide/SKILL.md: invalid YAML frontmatter']);
  });
});

describe('generated index', () => {
  beforeEach(() => write('README.md', '# Catalog\r\n<!-- catalog:start -->\r\n<!-- catalog:end -->\r\n'));

  it('regenerates stale outputs in stable order with LF and validates without writing', () => {
    addRecipe('z-last', { title: 'Last' });
    addRecipe('a-first', { title: '[First] | item' });
    expect(() => syncIndex(root, true)).toThrow('Stale catalog output: README.md, catalog.json');
    expect(() => readFileSync(join(root, 'catalog.json'))).toThrow();
    expect(syncIndex(root, false)).toBe(2);

    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    const json = readFileSync(join(root, 'catalog.json'), 'utf8');
    expect(readme).not.toContain('\r');
    expect(readme).toContain('[\\[First\\] \\| item](recipes/architecture/a-first/README.md)');
    expect(JSON.parse(json)).toMatchObject({
      schemaVersion: 1,
      recipes: [{ id: 'a-first' }, { id: 'z-last' }],
    });
    syncIndex(root, false);
    expect(syncIndex(root, true)).toBe(2);
    expect(readFileSync(join(root, 'README.md'), 'utf8')).toBe(readme);
    expect(readFileSync(join(root, 'catalog.json'), 'utf8')).toBe(json);
  });

  it('writes an honest empty index', () => {
    expect(syncIndex(root, false)).toBe(0);
    expect(readFileSync(join(root, 'README.md'), 'utf8')).toContain('No recipes are available yet.');
    expect(readFileSync(join(root, 'catalog.json'), 'utf8')).toBe(
      '{\n  "schemaVersion": 1,\n  "recipes": []\n}\n',
    );
  });
});

describe('internal links', () => {
  it('checks reference links, images, exact casing, and reused heading slugs', () => {
    write('README.md', [
      '# Start',
      '[Next][details] ![sample](docs/sample.png)',
      '',
      '[details]: docs/Guide.md#intro-1',
      '',
      '[Case](docs/guide.md)',
      '',
      '[Fragment](docs/Guide.md#missing)',
      '',
      '[External](https://example.invalid/)',
      '',
      '[Escape](../not-in-this-checkout.md)',
      '',
      '[Encoded](docs/Guide.md#introdu%C3%A7%C3%A3o)',
      '```md',
      '[This is code](missing.md)',
      '```',
    ].join('\n'));
    write('docs/Guide.md', '# Intro\n# Intro\n# Introdução\n');
    write('docs/sample.png', '');
    write('tests/fixtures/broken/README.md', '[Isolated fixture](missing.md)');
    write('examples/reference-app/test-results/error-context.md', '[Generated diagnostic](missing.md)');

    expect(checkLinks(root)).toEqual({
      files: 2,
      errors: [
        'README.md:6: local target unavailable: docs/guide.md',
        'README.md:8: missing Markdown heading: docs/Guide.md#missing',
        'README.md:12: local target unavailable: ../not-in-this-checkout.md',
      ],
    });
  });
});
