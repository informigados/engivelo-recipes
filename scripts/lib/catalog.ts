import { readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { Ajv2020 } from 'ajv/dist/2020.js';
import formats from 'ajv-formats';
import { isMap, parseDocument } from 'yaml';
import { pathKind, readFrontmatter, relativePath, walkFiles } from './files.ts';

interface Recipe {
  schemaVersion: 1;
  id: string;
  title: string;
  category: string;
  kind: 'guide' | 'example';
  maturity: 'draft' | 'tested' | 'deprecated';
  stack: string[];
  testedVersions: Record<string, string>;
  testedAt: string | null;
  examplePath: string | null;
  testCommand: string | null;
  references: string[];
  dependencies: string[];
  skillPath: string | null;
  tags: string[];
}

export interface CatalogEntry extends Recipe {
  readmePath: string;
}

const schema: object = JSON.parse(
  readFileSync(new URL('../../schemas/recipe.schema.json', import.meta.url), 'utf8'),
);
const ajv = new Ajv2020({ allErrors: true, strict: true, ownProperties: true });
formats.default(ajv);
const validateRecipe = ajv.compile<Recipe>(schema);

function validateSkill(source: string, expectedName: string): string[] {
  const frontmatter = readFrontmatter(source);
  if (!frontmatter || !frontmatter.body.trim()) {
    return ['SKILL.md requires YAML frontmatter followed by Markdown instructions'];
  }
  const document = parseDocument(frontmatter.yaml, { uniqueKeys: true });
  if (document.errors.length || document.warnings.length) {
    return ['invalid YAML frontmatter'];
  }

  if (!isMap(document.contents)) {
    return ['skill frontmatter must be a YAML mapping'];
  }

  const name = document.get('name');
  const description = document.get('description');
  const errors: string[] = [];
  if (typeof name !== 'string' || name.length > 64
    || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(name) || name !== expectedName) {
    errors.push('skill name must be a slug of 1–64 characters matching the directory name');
  }
  if (typeof description !== 'string' || !description.trim() || description.length > 1024) {
    errors.push('skill description must contain 1–1024 characters');
  }
  return errors;
}

export function loadCatalog(root: string): { entries: CatalogEntry[]; errors: string[] } {
  const entries: CatalogEntry[] = [];
  const errors: string[] = [];
  const slugs = new Map<string, string>();
  const recipes = resolve(root, 'recipes');
  if (pathKind(root, recipes) !== 'directory') {
    return { entries, errors: ['recipes: expected a directory'] };
  }

  for (const file of walkFiles(recipes)) {
    if (basename(file) !== 'recipe.json') continue;
    const path = relativePath(root, file);
    let data: unknown;
    try {
      data = JSON.parse(readFileSync(file, 'utf8'));
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      errors.push(`${path}: invalid JSON`);
      continue;
    }
    if (!validateRecipe(data)) {
      const details = (validateRecipe.errors ?? [])
        .filter((error) => error.keyword !== 'if')
        .map((error) => `${path}${error.instancePath}: ${error.message}`);
      errors.push(...new Set(details));
      continue;
    }

    const firstPath = slugs.get(data.id);
    if (firstPath) {
      errors.push(`${path}: duplicate slug "${data.id}" (first declared in ${firstPath})`);
    } else {
      slugs.set(data.id, path);
    }

    if (path !== `recipes/${data.category}/${data.id}/recipe.json`) {
      errors.push(`${path}: expected recipes/${data.category}/${data.id}/recipe.json`);
    }
    const readmePath = `recipes/${data.category}/${data.id}/README.md`;
    if (pathKind(root, resolve(root, readmePath)) !== 'file') {
      errors.push(`${path}: missing recipe README: ${readmePath}`);
    }
    if (data.examplePath && pathKind(root, resolve(root, data.examplePath)) !== 'directory') {
      errors.push(`${path}: missing example directory: ${data.examplePath}`);
    }
    if (data.skillPath && pathKind(root, resolve(root, data.skillPath)) !== 'file') {
      errors.push(`${path}: missing skill file: ${data.skillPath}`);
    }

    entries.push({ ...data, readmePath });
  }

  const skills = resolve(root, 'skills');
  if (pathKind(root, skills) === 'directory') {
    for (const file of walkFiles(skills)) {
      if (basename(file) !== 'SKILL.md') continue;
      const name = basename(dirname(file));
      const path = relativePath(root, file);
      if (path !== `skills/${name}/SKILL.md`) {
        errors.push(`${path}: expected skills/<name>/SKILL.md`);
      }
      for (const error of validateSkill(readFileSync(file, 'utf8'), name)) {
        errors.push(`${path}: ${error}`);
      }
    }
  }

  return { entries, errors };
}
