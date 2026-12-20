import './styles.css';
import { PROFILE, type SecondaryLink } from './data';
import {
  POSTS_META,
  getAdjacentPosts,
  getPostById,
  loadPostHtml,
  type PostMeta,
} from './notes';

const THEME_KEY = 'xiaoli-theme';

const ARROW_ICON = `<svg class="ext-arrow" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5L8.5 3.5M4.5 3.5h4v4"/></svg>`;

const SUN_ICON = `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="2.75"/><path d="M8 1.5v1.4M8 13.1v1.4M2.9 2.9l1 1M12.1 12.1l1 1M1.5 8h1.4M13.1 8h1.4M2.9 13.1l1-1M12.1 3.9l1-1"/></svg>`;

const MOON_ICON = `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.4 9.7A5.6 5.6 0 0 1 6.3 2.6a5.6 5.6 0 1 0 7.1 7.1Z"/></svg>`;

type Theme = 'light' | 'dark';

type Route =
  | { view: 'home' }
  | { view: 'archive' }
  | { view: 'post'; id: string };

let currentRenderSeq = 0;

function getSavedTheme(): Theme | null {
  try {
    const val = localStorage.getItem(THEME_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function getEffectiveTheme(): Theme {
  const saved = document.documentElement.dataset.theme;
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme, persist: boolean): void {
  document.documentElement.dataset.theme = theme;
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }
}

function syncToggleButton(btn: HTMLButtonElement): void {
  const current = getEffectiveTheme();
  const nextLabel = current === 'dark' ? '切换到浅色模式' : '切换到深色模式';
  btn.innerHTML = current === 'dark' ? SUN_ICON : MOON_ICON;
  btn.setAttribute('aria-label', nextLabel);
  btn.title = nextLabel;
}

function createThemeToggle(): HTMLButtonElement {
  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'theme-toggle';
  syncToggleButton(themeBtn);
  themeBtn.addEventListener('click', () => {
    const next: Theme = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    syncToggleButton(themeBtn);
  });
  return themeBtn;
}

function createMetaRow(items: string[], secondaryLink?: SecondaryLink): HTMLDivElement {
  const meta = document.createElement('div');
  meta.className = 'work-meta';

  const stackSpan = document.createElement('span');
  stackSpan.textContent = items.join(' · ');
  meta.appendChild(stackSpan);

  if (secondaryLink) {
    const sep = document.createElement('span');
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '·';

    const secLink = document.createElement('a');
    secLink.className = 'inline-link';
    secLink.href = secondaryLink.url;
    secLink.target = '_blank';
    secLink.rel = 'noopener noreferrer';
    secLink.textContent = secondaryLink.label;

    meta.append(sep, secLink);
  }

  return meta;
}

function createWorkArticle(params: {
  title: string;
  subtitle: string;
  dateLabel: string;
  url: string;
  description: string;
  metaItems: string[];
  secondaryLink?: SecondaryLink;
}): HTMLElement {
  const article = document.createElement('article');
  article.className = 'work-item';

  const head = document.createElement('a');
  head.className = 'work-head';
  head.href = params.url;
  head.target = '_blank';
  head.rel = 'noopener noreferrer';

  const left = document.createElement('span');
  left.className = 'work-head-left';

  const title = document.createElement('span');
  title.className = 'work-title';
  title.textContent = params.title;

  const subtitle = document.createElement('span');
  subtitle.className = 'work-subtitle';
  subtitle.textContent = params.subtitle;

  left.append(title, subtitle);

  const right = document.createElement('span');
  right.className = 'work-head-right';

  const date = document.createElement('span');
  date.textContent = params.dateLabel;
  right.appendChild(date);
  right.insertAdjacentHTML('beforeend', ARROW_ICON);

  head.append(left, right);

  const desc = document.createElement('p');
  desc.className = 'work-desc';
  desc.textContent = params.description;

  const meta = createMetaRow(params.metaItems, params.secondaryLink);

  article.append(head, desc, meta);
  return article;
}

function createNoteRow(post: PostMeta, dateLabel: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.className = 'note-row';
  link.href = `#/notes/${encodeURIComponent(post.id)}`;

  const title = document.createElement('span');
  title.className = 'note-title';
  title.textContent = post.title;

  const date = document.createElement('span');
  date.className = 'note-date';
  date.textContent = dateLabel;

  link.append(title, date);
  return link;
}

function createFooter(): HTMLElement {
  const footer = document.createElement('footer');
  footer.className = 'footer';

  const footerMark = document.createElement('a');
  footerMark.className = 'footer-mark';
  footerMark.href = '#/';
  footerMark.textContent = PROFILE.name;

  const footerNote = document.createElement('span');
  footerNote.textContent = PROFILE.footerNote;

  footer.append(footerMark, footerNote);
  return footer;
}

function createSubpageNav(backHref: string, backLabel: string): HTMLElement {
  const nav = document.createElement('nav');
  nav.className = 'subpage-nav';
  nav.setAttribute('aria-label', '返回导航');

  const back = document.createElement('a');
  back.className = 'back-link';
  back.href = backHref;
  back.textContent = `← ${backLabel}`;

  nav.append(back, createThemeToggle());
  return nav;
}

function getYearSpan(): string {
  if (POSTS_META.length === 0) return '';
  const newest = POSTS_META[0].date.slice(0, 4);
  const oldest = POSTS_META[POSTS_META.length - 1].date.slice(0, 4);
  return oldest && newest && oldest !== newest ? `${oldest}–${newest}` : newest;
}

function renderHome(root: HTMLElement): void {
  document.title = `${PROFILE.name} — 全栈工程师`;

  const main = document.createElement('main');
  main.className = 'page';

  // Hero
  const hero = document.createElement('header');
  hero.className = 'hero reveal reveal-1';

  const heroTop = document.createElement('div');
  heroTop.className = 'hero-top';

  const brand = document.createElement('h1');
  brand.className = 'brand-mark';
  brand.textContent = PROFILE.name;

  heroTop.append(brand, createThemeToggle());

  const role = document.createElement('p');
  role.className = 'hero-role';
  role.textContent = `${PROFILE.role} · ${PROFILE.location}`;

  const bio = document.createElement('p');
  bio.className = 'hero-bio';
  bio.textContent = PROFILE.bio;

  hero.append(heroTop, role, bio);

  // Works
  const worksSection = document.createElement('section');
  worksSection.className = 'section reveal reveal-2';
  worksSection.setAttribute('aria-labelledby', 'works-heading');

  const worksHeading = document.createElement('h2');
  worksHeading.id = 'works-heading';
  worksHeading.className = 'section-heading';
  worksHeading.textContent = '作品';

  const workList = document.createElement('div');
  workList.className = 'work-list';

  for (const work of PROFILE.works) {
    workList.appendChild(
      createWorkArticle({
        title: work.title,
        subtitle: work.subtitle,
        dateLabel: work.year,
        url: work.url,
        description: work.description,
        metaItems: work.stack,
        secondaryLink: work.secondaryLink,
      })
    );
  }

  worksSection.append(worksHeading, workList);

  // Writing (latest 5 notes built-in)
  const writingSection = document.createElement('section');
  writingSection.className = 'section reveal reveal-3';
  writingSection.setAttribute('aria-labelledby', 'writing-heading');

  const writingHead = document.createElement('div');
  writingHead.className = 'section-head';

  const writingHeading = document.createElement('h2');
  writingHeading.id = 'writing-heading';
  writingHeading.className = 'section-heading';
  writingHeading.textContent = '写作';

  const allNotesLink = document.createElement('a');
  allNotesLink.className = 'section-action';
  allNotesLink.href = '#/notes';
  allNotesLink.textContent = `全部 ${POSTS_META.length} 篇 →`;

  writingHead.append(writingHeading, allNotesLink);

  const noteList = document.createElement('div');
  noteList.className = 'note-list';

  for (const post of POSTS_META.slice(0, 5)) {
    noteList.appendChild(createNoteRow(post, post.date));
  }

  writingSection.append(writingHead, noteList);

  // Contact
  const contactSection = document.createElement('section');
  contactSection.className = 'section reveal reveal-4';
  contactSection.setAttribute('aria-labelledby', 'contact-heading');

  const contactHeading = document.createElement('h2');
  contactHeading.id = 'contact-heading';
  contactHeading.className = 'section-heading';
  contactHeading.textContent = '联系';

  const contactList = document.createElement('div');
  contactList.className = 'contact-list';

  for (const item of PROFILE.links) {
    const row = document.createElement('div');
    row.className = 'contact-row';

    const label = document.createElement('span');
    label.className = 'contact-label';
    label.textContent = item.label;

    const link = document.createElement('a');
    link.className = 'contact-link';
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';

    const handle = document.createElement('span');
    handle.textContent = item.handle;
    link.appendChild(handle);
    link.insertAdjacentHTML('beforeend', ARROW_ICON);

    row.append(label, link);
    contactList.appendChild(row);
  }

  contactSection.append(contactHeading, contactList);

  const footer = createFooter();
  footer.classList.add('reveal', 'reveal-5');

  main.append(hero, worksSection, writingSection, contactSection, footer);
  root.replaceChildren(main);
}

function renderArchive(root: HTMLElement): void {
  document.title = `工程笔记 — ${PROFILE.name}`;

  const main = document.createElement('main');
  main.className = 'page';

  const header = document.createElement('header');
  header.className = 'archive-header reveal reveal-1';

  const title = document.createElement('h1');
  title.className = 'archive-title';
  title.textContent = '工程笔记';

  const span = getYearSpan();
  const sub = document.createElement('p');
  sub.className = 'archive-sub';
  sub.textContent = span ? `${span} · 共 ${POSTS_META.length} 篇` : `共 ${POSTS_META.length} 篇`;

  header.append(title, sub);

  const groupsContainer = document.createElement('div');
  groupsContainer.className = 'archive-groups reveal reveal-2';

  const byYear = new Map<string, PostMeta[]>();
  for (const post of POSTS_META) {
    const year = post.date.slice(0, 4) || '其他';
    const list = byYear.get(year) ?? [];
    list.push(post);
    byYear.set(year, list);
  }

  for (const [year, posts] of byYear.entries()) {
    const group = document.createElement('section');
    group.className = 'archive-year-group';

    const yearHeading = document.createElement('h2');
    yearHeading.className = 'archive-year';
    yearHeading.textContent = year;

    const list = document.createElement('div');
    list.className = 'note-list';

    for (const post of posts) {
      const mmdd = post.date.length >= 10 ? post.date.slice(5, 10) : post.date;
      list.appendChild(createNoteRow(post, mmdd));
    }

    group.append(yearHeading, list);
    groupsContainer.appendChild(group);
  }

  const footer = createFooter();
  main.append(createSubpageNav('#/', '首页'), header, groupsContainer, footer);
  root.replaceChildren(main);
}

function renderPost(root: HTMLElement, id: string): void {
  const seq = ++currentRenderSeq;
  const post = getPostById(id);

  const main = document.createElement('main');
  main.className = 'page';

  const nav = createSubpageNav('#/notes', '工程笔记');

  if (!post) {
    document.title = `未找到文章 — ${PROFILE.name}`;
    const notFound = document.createElement('div');
    notFound.className = 'post-empty';
    notFound.innerHTML = `<p>未找到这篇笔记。</p><a class="inline-link" href="#/notes">返回工程笔记列表</a>`;
    main.append(nav, notFound, createFooter());
    root.replaceChildren(main);
    return;
  }

  document.title = `${post.title} — ${PROFILE.name}`;

  const article = document.createElement('article');
  article.className = 'post reveal reveal-1';

  const postHeader = document.createElement('header');
  postHeader.className = 'post-header';

  const title = document.createElement('h1');
  title.className = 'post-title';
  title.textContent = post.title;

  const meta = document.createElement('p');
  meta.className = 'post-meta';
  meta.textContent = `${post.date} · 约 ${post.readingMinutes} 分钟阅读`;

  postHeader.append(title, meta);

  const prose = document.createElement('div');
  prose.className = 'prose';
  prose.innerHTML = `<p class="post-loading">加载中…</p>`;

  prose.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest('.code-copy') as HTMLButtonElement | null;
    if (!btn) return;
    const block = btn.closest('.code-block');
    const codeText = block?.querySelector('pre code')?.textContent ?? '';
    if (!codeText) return;
    void navigator.clipboard?.writeText(codeText).then(
      () => {
        btn.textContent = '已复制';
        window.setTimeout(() => {
          btn.textContent = '复制';
        }, 1600);
      },
      () => {
        btn.textContent = '复制失败';
        window.setTimeout(() => {
          btn.textContent = '复制';
        }, 1600);
      }
    );
  });

  const { prev, next } = getAdjacentPosts(post.id);
  const pager = document.createElement('nav');
  pager.className = 'post-pager';
  pager.setAttribute('aria-label', '文章翻页');

  if (prev) {
    const prevLink = document.createElement('a');
    prevLink.className = 'pager-link pager-prev';
    prevLink.href = `#/notes/${encodeURIComponent(prev.id)}`;
    prevLink.innerHTML = `<span class="pager-label">← 上一篇</span><span class="pager-title"></span>`;
    (prevLink.querySelector('.pager-title') as HTMLElement).textContent = prev.title;
    pager.appendChild(prevLink);
  } else {
    pager.appendChild(document.createElement('span'));
  }

  if (next) {
    const nextLink = document.createElement('a');
    nextLink.className = 'pager-link pager-next';
    nextLink.href = `#/notes/${encodeURIComponent(next.id)}`;
    nextLink.innerHTML = `<span class="pager-label">下一篇 →</span><span class="pager-title"></span>`;
    (nextLink.querySelector('.pager-title') as HTMLElement).textContent = next.title;
    pager.appendChild(nextLink);
  }

  article.append(postHeader, prose, pager);
  main.append(nav, article, createFooter());
  root.replaceChildren(main);

  void loadPostHtml(post.id).then(
    (html) => {
      if (seq !== currentRenderSeq) return;
      if (html === null) {
        prose.innerHTML = `<p class="post-loading">加载失败，请返回列表重试。</p>`;
        return;
      }
      prose.innerHTML = html;
    },
    () => {
      if (seq !== currentRenderSeq) return;
      prose.innerHTML = `<p class="post-loading">加载失败，请刷新页面重试。</p>`;
    }
  );
}

function parseRoute(): Route {
  const hash = window.location.hash || '#/';
  const clean = hash.startsWith('#') ? hash.slice(1) : hash;

  if (clean === '/notes' || clean === '/notes/') {
    return { view: 'archive' };
  }
  const postMatch = clean.match(/^\/notes\/([^/?#]+)$/);
  if (postMatch) {
    return { view: 'post', id: decodeURIComponent(postMatch[1]) };
  }
  return { view: 'home' };
}

function renderRoute(): void {
  const root = document.getElementById('app');
  if (!root) return;

  currentRenderSeq += 1;
  const route = parseRoute();

  if (route.view === 'archive') {
    renderArchive(root);
  } else if (route.view === 'post') {
    renderPost(root, route.id);
  } else {
    renderHome(root);
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}

renderRoute();
window.addEventListener('hashchange', renderRoute);

// Sync icon when OS color scheme changes and no manual preference is saved
const media = window.matchMedia('(prefers-color-scheme: dark)');
media.addEventListener('change', () => {
  if (!getSavedTheme()) {
    delete document.documentElement.dataset.theme;
    const btn = document.querySelector('.theme-toggle') as HTMLButtonElement | null;
    if (btn) syncToggleButton(btn);
  }
});
