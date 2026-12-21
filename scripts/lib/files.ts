import { readdirSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));

export function relativePath(root: string, file: string): string {
  return relative(root, file).split(sep).join('/');
}

export function isInside(root: string, file: string): boolean {
  const path = relative(root, file);
  return path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}

// Verify exact casing and reject symlinks before traversing a repository path.
export function pathKind(root: string, file: string): 'file' | 'directory' | undefined {
  if (!isInside(root, file)) return;
  const path = relative(root, file);
  if (path === '') return 'directory';

  let directory = root;
  let kind: 'file' | 'directory' | undefined = 'directory';
  for (const segment of path.split(sep)) {
    if (kind !== 'directory') return;
    const entry = readdirSync(directory, { withFileTypes: true })
      .find((item) => item.name === segment);
    if (entry?.isDirectory()) {
      kind = 'directory';
    } else if (entry?.isFile()) {
      kind = 'file';
    } else {
      return;
    }
    directory = resolve(directory, segment);
  }
  return kind;
}

export function walkFiles(
  directory: string,
  skipDirectory: (path: string) => boolean = () => false,
): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory() && !skipDirectory(path)) {
      files.push(...walkFiles(path, skipDirectory));
    } else if (entry.isFile()) {
      files.push(path);
    }
  }
  return files.sort();
}

export function runCheck(check: () => void): void {
  try {
    check();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

export function readFrontmatter(markdown: string): { yaml: string; body: string } | undefined {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(markdown);
  if (!match || match[1] === undefined) return;
  return { yaml: match[1], body: markdown.slice(match[0].length) };
}
