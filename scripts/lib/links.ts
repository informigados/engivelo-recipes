import { readFileSync } from 'node:fs';
import { basename, dirname, extname, resolve } from 'node:path';
import GithubSlugger from 'github-slugger';
import MarkdownIt from 'markdown-it';
import { pathKind, readFrontmatter, relativePath, walkFiles } from './files.ts';

const parser = new MarkdownIt({ html: true });
const ignoredDirectories = new Set(['.git', 'node_modules', 'coverage', '.next', 'playwright-report', 'test-results']);

interface MarkdownPage {
  headings: Set<string>;
  links: { destination: string; line: number }[];
}

function parsePage(file: string): MarkdownPage {
  const source = readFileSync(file, 'utf8');
  const frontmatter = basename(file) === 'SKILL.md' ? readFrontmatter(source) : undefined;
  const body = frontmatter?.body ?? source;
  const offset = source.slice(0, source.length - body.length).split('\n').length - 1;
  const slugger = new GithubSlugger();
  const headings = new Set<string>();
  const links: MarkdownPage['links'] = [];
  let heading = false;

  for (const token of parser.parse(body, {})) {
    if (token.type === 'heading_open') heading = true;
    if (token.type === 'heading_close') heading = false;
    if (token.type !== 'inline' || !token.children) continue;

    if (heading) {
      const text = token.children
        .filter((child) => ['text', 'code_inline', 'image'].includes(child.type))
        .map((child) => child.content)
        .join('');
      headings.add(slugger.slug(text));
    }

    for (const child of token.children) {
      const destination = child.type === 'link_open' ? child.attrGet('href') : child.attrGet('src');
      if (typeof destination === 'string') {
        links.push({ destination, line: offset + (token.map?.[0] ?? 0) + 1 });
      }
    }
  }
  return { headings, links };
}

export function checkLinks(root: string): { files: number; errors: string[] } {
  const pages = new Map<string, MarkdownPage>();
  const errors: string[] = [];
  const fixtures = resolve(root, 'tests/fixtures');
  const files = walkFiles(root, (path) => ignoredDirectories.has(basename(path)) || path === fixtures)
    .filter((file) => extname(file).toLowerCase() === '.md');

  function readPage(file: string): MarkdownPage {
    const cached = pages.get(file);
    if (cached) return cached;
    const page = parsePage(file);
    pages.set(file, page);
    return page;
  }

  for (const file of files) {
    for (const { destination, line } of readPage(file).links) {
      if (/^(?:https?:|mailto:|\/\/)/iu.test(destination)) continue;
      const [urlPath = '', ...fragments] = destination.split('#');
      let name: string;
      let anchor: string;
      const location = `${relativePath(root, file)}:${line}`;
      try {
        name = decodeURIComponent(urlPath.split('?')[0] ?? '');
        anchor = decodeURIComponent(fragments.join('#'));
      } catch {
        errors.push(`${location}: invalid URL encoding: ${destination}`);
        continue;
      }
      if (name.startsWith('/') || /[\\:\u0000-\u001f]/u.test(name)) {
        errors.push(`${location}: local links must use relative paths: ${destination}`);
        continue;
      }
      const target = name ? resolve(dirname(file), name) : file;
      const kind = pathKind(root, target);
      if (!kind) {
        errors.push(`${location}: local target unavailable: ${destination}`);
      } else if (anchor && extname(target).toLowerCase() === '.md'
        && kind === 'file' && !readPage(target).headings.has(anchor)) {
        errors.push(`${location}: missing Markdown heading: ${destination}`);
      }
    }
  }
  return { files: files.length, errors };
}
