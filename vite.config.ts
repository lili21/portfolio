import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const POSTS_DIR = path.resolve(__dirname, 'content/posts');
const VIRTUAL_ID = 'virtual:posts-meta';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

interface PostMeta {
  id: string;
  title: string;
  date: string;
  readingMinutes: number;
}

function stripOuterQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function computeReadingMinutes(body: string): number {
  const withoutCode = body.replace(/```[\s\S]*?```/g, (block) => {
    const lines = block.split('\n').length;
    return ' '.repeat(Math.max(0, lines * 4));
  });
  const cjkChars = (withoutCode.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const latinWords = (withoutCode.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) ?? [])
    .length;
  const units = cjkChars + latinWords;
  return Math.max(1, Math.round(units / 350));
}

function readPostsMeta(): PostMeta[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md'));

  const posts: PostMeta[] = files.map((file) => {
    const id = file.slice(0, -3);
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8');
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
    let title = id;
    let date = '';
    let body = raw;

    if (fmMatch) {
      const fm = fmMatch[1];
      body = raw.slice(fmMatch[0].length);
      const titleMatch = fm.match(/^title:\s*(.+)$/m);
      const dateMatch = fm.match(/^date:\s*(.+)$/m);
      if (titleMatch) title = stripOuterQuotes(titleMatch[1]);
      if (dateMatch) {
        const rawDate = stripOuterQuotes(dateMatch[1]);
        const isoMatch = rawDate.match(/\d{4}-\d{2}-\d{2}/);
        date = isoMatch ? isoMatch[0] : rawDate;
      }
    }

    return {
      id,
      title,
      date,
      readingMinutes: computeReadingMinutes(body),
    };
  });

  posts.sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    const numA = Number(a.id);
    const numB = Number(b.id);
    if (!Number.isNaN(numA) && !Number.isNaN(numB)) return numB - numA;
    return b.id.localeCompare(a.id);
  });

  return posts;
}

function postsMetaPlugin(): Plugin {
  return {
    name: 'posts-meta-plugin',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      const meta = readPostsMeta();
      return `export const POSTS_META = ${JSON.stringify(meta)};\n`;
    },
    configureServer(server) {
      server.watcher.add(POSTS_DIR);
      const invalidate = (file: string) => {
        if (!file.startsWith(POSTS_DIR) || !file.endsWith('.md')) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('add', invalidate);
      server.watcher.on('change', invalidate);
      server.watcher.on('unlink', invalidate);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [postsMetaPlugin()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
});
