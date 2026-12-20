import './styles.css';
import { PROFILE, type SecondaryLink } from './data';

const THEME_KEY = 'xiaoli-theme';

const ARROW_ICON = `<svg class="ext-arrow" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5L8.5 3.5M4.5 3.5h4v4"/></svg>`;

const SUN_ICON = `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="2.75"/><path d="M8 1.5v1.4M8 13.1v1.4M2.9 2.9l1 1M12.1 12.1l1 1M1.5 8h1.4M13.1 8h1.4M2.9 13.1l1-1M12.1 3.9l1-1"/></svg>`;

const MOON_ICON = `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.4 9.7A5.6 5.6 0 0 1 6.3 2.6a5.6 5.6 0 1 0 7.1 7.1Z"/></svg>`;

type Theme = 'light' | 'dark';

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

function createEntryArticle(params: {
  title: string;
  subtitle: string;
  dateLabel: string;
  url: string;
  description: string;
  metaItems: string[];
  secondaryLink?: SecondaryLink;
  extraClass?: string;
}): HTMLElement {
  const article = document.createElement('article');
  article.className = params.extraClass ? `work-item ${params.extraClass}` : 'work-item';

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

function syncToggleButton(btn: HTMLButtonElement): void {
  const current = getEffectiveTheme();
  const nextLabel = current === 'dark' ? '切换到浅色模式' : '切换到深色模式';
  btn.innerHTML = current === 'dark' ? SUN_ICON : MOON_ICON;
  btn.setAttribute('aria-label', nextLabel);
  btn.title = nextLabel;
}

function render(): void {
  const root = document.getElementById('app');
  if (!root) return;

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

  const themeBtn = document.createElement('button');
  themeBtn.type = 'button';
  themeBtn.className = 'theme-toggle';
  syncToggleButton(themeBtn);
  themeBtn.addEventListener('click', () => {
    const next: Theme = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    syncToggleButton(themeBtn);
  });

  heroTop.append(brand, themeBtn);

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
      createEntryArticle({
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

  // Writing
  const writingSection = document.createElement('section');
  writingSection.className = 'section reveal reveal-3';
  writingSection.setAttribute('aria-labelledby', 'writing-heading');

  const writingHeading = document.createElement('h2');
  writingHeading.id = 'writing-heading';
  writingHeading.className = 'section-heading';
  writingHeading.textContent = '写作';

  const writing = PROFILE.writing;
  writingSection.append(
    writingHeading,
    createEntryArticle({
      title: writing.title,
      subtitle: writing.subtitle,
      dateLabel: writing.period,
      url: writing.url,
      description: writing.description,
      metaItems: writing.topics,
      secondaryLink: writing.secondaryLink,
      extraClass: 'writing-item',
    })
  );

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

  // Footer
  const footer = document.createElement('footer');
  footer.className = 'footer reveal reveal-5';

  const footerMark = document.createElement('span');
  footerMark.className = 'footer-mark';
  footerMark.textContent = PROFILE.name;

  const footerNote = document.createElement('span');
  footerNote.textContent = PROFILE.footerNote;

  footer.append(footerMark, footerNote);

  main.append(hero, worksSection, writingSection, contactSection, footer);
  root.replaceChildren(main);

  // Sync icon when OS color scheme changes and no manual preference is saved
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', () => {
    if (!getSavedTheme()) {
      delete document.documentElement.dataset.theme;
      syncToggleButton(themeBtn);
    }
  });
}

render();
