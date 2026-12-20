import { POSTS_META, type PostMeta } from 'virtual:posts-meta';

export { POSTS_META, type PostMeta };

const postLoaders = import.meta.glob<string>('../content/posts/*.md', {
  query: '?raw',
  import: 'default',
});

const FRONTMATTER_RE = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function getPostById(id: string): PostMeta | undefined {
  return POSTS_META.find((post) => post.id === id);
}

export function getAdjacentPosts(id: string): { prev: PostMeta | null; next: PostMeta | null } {
  const index = POSTS_META.findIndex((post) => post.id === id);
  if (index === -1) return { prev: null, next: null };
  // POSTS_META is sorted newest-first:
  // prev = older (higher index), next = newer (lower index)
  return {
    prev: index < POSTS_META.length - 1 ? POSTS_META[index + 1] : null,
    next: index > 0 ? POSTS_META[index - 1] : null,
  };
}

function parseCodeFenceInfo(lang?: string): { language: string; label: string } {
  if (!lang) return { language: '', label: 'text' };
  const parts = lang.trim().split(/\s+/).filter(Boolean);
  const language = parts[0] ?? '';
  const filename = parts.slice(1).join(' ');
  const label = filename || language || 'text';
  return { language, label };
}

export async function loadPostHtml(id: string): Promise<string | null> {
  const loader = postLoaders[`../content/posts/${id}.md`];
  if (!loader) return null;

  const [raw, { Marked }] = await Promise.all([loader(), import('marked')]);
  const body = raw.replace(FRONTMATTER_RE, '');

  const instance = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      code({ text, lang }) {
        const { language, label } = parseCodeFenceInfo(lang);
        const langClass = language ? ` class="language-${escapeHtml(language)}"` : '';
        return `<div class="code-block"><div class="code-bar"><span class="code-label">${escapeHtml(
          label
        )}</span><button type="button" class="code-copy">复制</button></div><pre><code${langClass}>${escapeHtml(
          text
        )}</code></pre></div>`;
      },
      image({ href, title, text }) {
        const safeHref = escapeHtml(href ?? '');
        const safeAlt = escapeHtml(text ?? '');
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img src="${safeHref}" alt="${safeAlt}"${titleAttr} loading="lazy" decoding="async" class="prose-img" />`;
      },
      link({ href, title, tokens }) {
        const safeHref = escapeHtml(href ?? '');
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        const text = this.parser.parseInline(tokens);
        const isExternal = /^https?:\/\//i.test(href ?? '');
        const extAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${safeHref}"${titleAttr}${extAttrs}>${text}</a>`;
      },
    },
  });

  return instance.parse(body);
}
