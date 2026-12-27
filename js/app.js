/* ============================================================================
   Karanveer Singh — Portfolio & Shayari Application (Zero-Dependency ES Module)
   ============================================================================ */

const CACHE_KEY = 'ks-github-cache-v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

const LANG_COLORS = {
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  HTML: '#e34c26',
  CSS: '#563d7c',
  TypeScript: '#3178c6',
  Jupyter: '#DA5B0B',
  'Jupyter Notebook': '#DA5B0B',
  Java: '#b07219',
  C: '#555555',
  'C++': '#f34b7d',
  Shell: '#89e051',
  SQL: '#e38c00',
  Other: '#8b949e',
};

const state = {
  content: null,
  repos: [],
  projectFilter: 'All',
  projectQuery: '',
  shayariTag: 'All',
  shayariLang: 'All',
  spotlightIndex: 0,
  activeShareShayari: null,
  toastTimer: null,
};

/* ==================== Helpers ==================== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

async function copyText(text, successMsg = 'Copied to clipboard!') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(successMsg);
  } catch {
    showToast('Could not copy automatically — please select and copy.');
  }
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

/* ==================== Theme Management ==================== */
function initTheme() {
  const btn = $('#theme-toggle');
  const metaTheme = $('meta[name="theme-color"]');

  const applyMeta = (theme) => {
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#FAF7F2' : '#0B0D12');
  };

  applyMeta(document.documentElement.getAttribute('data-theme') || 'dark');

  btn?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    applyMeta(next);
    try {
      localStorage.setItem('ks-theme', next);
    } catch {
      /* ignore storage errors */
    }
  });
}

/* ==================== Header, Mobile Menu & Scroll Effects ==================== */
function initNavigation() {
  const header = $('#site-header');
  const progress = $('#scroll-progress');
  const menuBtn = $('#menu-toggle');
  const mobileNav = $('#mobile-nav');
  const navLinks = $$('.nav-link');

  const closeMenu = () => {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    mobileNav.hidden = true;
  };

  menuBtn?.addEventListener('click', () => {
    const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!expanded));
    if (mobileNav) mobileNav.hidden = expanded;
  });

  $$('.mobile-link').forEach((link) => link.addEventListener('click', closeMenu));

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 24);

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;

    if (progress) {
      progress.style.width = `${ratio * 100}%`;
    }

    const ring = $('#progress-ring-fill');
    if (ring) {
      const circumference = 125.66;
      ring.style.strokeDashoffset = String(circumference - ratio * circumference);
    }
  }, { passive: true });

  // Active nav spy
  const sections = $$('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  // Close mobile nav on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      closeShareModal();
    }
  });
}

/* ==================== Cursor Spotlight Glow on Cards ==================== */
function initCardSpotlight() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.addEventListener(
    'pointermove',
    (e) => {
      const card = e.target.closest?.('.info-card, .skill-group, .project-card, .shayari-card, .channel-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    },
    { passive: true }
  );
}

/* ==================== Reveal on Scroll ==================== */
function initReveals() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );
  els.forEach((el) => obs.observe(el));
}

/* ==================== Subtle Role Rotator ==================== */
function initRoleRotator(roles = []) {
  const el = $('#hero-rotator');
  if (!el || roles.length < 2) return;
  let idx = 0;
  el.style.transition = 'opacity 0.3s ease';
  setInterval(() => {
    el.style.opacity = '0';
    setTimeout(() => {
      idx = (idx + 1) % roles.length;
      el.textContent = roles[idx];
      el.style.opacity = '1';
    }, 300);
  }, 3400);
}

/* ==================== Hydrate Profile, About & Instagram ==================== */
function renderContent(data) {
  const { profile, about, instagramPreviews, contact } = data;

  if (profile) {
    const heroRole = $('#hero-role');
    const heroName = $('#hero-name');
    const heroTagline = $('#hero-tagline');
    const heroSubtagline = $('#hero-subtagline');
    const availText = $('#availability-text');
    const instaBio = $('#insta-bio');

    if (heroRole) heroRole.textContent = profile.role;
    if (heroName) heroName.textContent = profile.name;
    if (heroTagline) heroTagline.textContent = profile.tagline;
    if (heroSubtagline) heroSubtagline.textContent = profile.subtagline;
    if (availText && profile.availability) availText.textContent = profile.availability;
    if (instaBio && profile.instagram?.bio) instaBio.textContent = profile.instagram.bio;

    if (Array.isArray(profile.roles)) initRoleRotator(profile.roles);
  }

  if (about) {
    const heading = $('#about-heading');
    if (heading && about.headline) heading.textContent = about.headline;

    const storyWrap = $('#about-paragraphs');
    if (storyWrap && Array.isArray(about.paragraphs)) {
      const availHtml = profile?.availability
        ? `<div class="availability-strip"><span class="pulse-dot" aria-hidden="true"></span><span>${escapeHtml(profile.availability)}</span></div>`
        : '';
      storyWrap.innerHTML =
        about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('') + availHtml;
    }

    const highlightsWrap = $('#about-highlights');
    if (highlightsWrap && Array.isArray(about.highlights)) {
      highlightsWrap.innerHTML = about.highlights
        .map(
          (item) => `
          <article class="info-card">
            <div class="info-meta">
              <span class="tag-pill ${item.type === 'Experience' ? 'tag-accent' : ''}">${escapeHtml(item.type)}</span>
              <span class="mono-label">${escapeHtml(item.period)}</span>
            </div>
            <h3>${escapeHtml(item.title)}</h3>
            <p class="info-org">${escapeHtml(item.org)}</p>
            <p class="info-desc">${escapeHtml(item.summary)}</p>
          </article>`
        )
        .join('');
    }

    const skillsWrap = $('#skills-grid');
    if (skillsWrap && Array.isArray(about.skills)) {
      skillsWrap.innerHTML = about.skills
        .map(
          (group) => `
          <div class="skill-group">
            <h3 class="skill-group-title">${escapeHtml(group.group)}</h3>
            <div class="skill-pills">
              ${group.items.map((skill) => `<span class="skill-pill">${escapeHtml(skill)}</span>`).join('')}
            </div>
          </div>`
        )
        .join('');
    }
  }

  const instaGrid = $('#insta-preview-grid');
  if (instaGrid && Array.isArray(instagramPreviews)) {
    const igUrl = profile?.instagram?.url || 'https://www.instagram.com/singh_karanveer1';
    instaGrid.innerHTML = instagramPreviews
      .map(
        (tile) => `
        <a href="${escapeHtml(igUrl)}" target="_blank" rel="noopener noreferrer" class="insta-tile theme-${escapeHtml(tile.theme || 'gold')}">
          <span class="insta-tile-label">${escapeHtml(tile.label)}</span>
          <span class="insta-tile-caption">“${escapeHtml(tile.caption)}”</span>
        </a>`
      )
      .join('');
  }

  if (contact) {
    const contactHeading = $('#contact-heading');
    const contactSub = $('#contact-subheading');
    const formHint = $('#form-mode-hint');
    if (contactHeading && contact.heading) contactHeading.textContent = contact.heading;
    if (contactSub && contact.subheading) contactSub.textContent = contact.subheading;
    if (formHint) {
      formHint.textContent = contact.formspreeEndpoint
        ? 'Messages are delivered directly to Karanveer.'
        : 'Opens a pre-filled email draft (or enable Formspree in content.json).';
    }
  }
}

/* ==================== GitHub API Integration ==================== */
function inferCategory(repo, override) {
  if (override?.category) return override.category;
  const hay = `${repo.name} ${repo.description || ''} ${repo.language || ''}`.toLowerCase();
  if (/\b(ai|ml|aiml|model|predict|diabetes|tensorflow|pytorch|sklearn|data)\b/.test(hay)) return 'AI / ML';
  if (/\b(html|css|js|web|site|github\.io|react|flask|app|portfolio|platform)\b/.test(hay)) return 'Web Dev';
  return 'Experiments';
}

function enrichRepos(rawRepos, overrides = {}) {
  return rawRepos
    .filter((r) => !r.archived)
    .map((repo) => {
      const ov = overrides[repo.name] || {};
      const category = inferCategory(repo, ov);
      const isFeatured = Boolean(ov.featured) || repo.stargazers_count > 0;
      const liveUrl = ov.liveUrl || (repo.homepage && repo.homepage.trim() ? repo.homepage.trim() : '');
      const tags = ov.tags || (repo.topics?.length ? repo.topics.slice(0, 4) : repo.language ? [repo.language] : []);
      return {
        ...repo,
        displayName: ov.displayName || repo.name,
        displayDesc: ov.description || repo.description || 'Public GitHub repository — explore source code and commits.',
        category,
        isFeatured,
        liveUrl,
        tags,
      };
    })
    .sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      if ((b.stargazers_count || 0) !== (a.stargazers_count || 0)) {
        return (b.stargazers_count || 0) - (a.stargazers_count || 0);
      }
      return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
    });
}

function renderGitHubStats(profileData, repos) {
  const publicRepos = profileData?.public_repos ?? repos.length;
  const followers = profileData?.followers ?? 1;
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const elRepos = $('#stat-repos');
  const elHeroRepos = $('#hero-repo-count');
  const elStars = $('#stat-stars');
  const elForks = $('#stat-forks');
  const elFollowers = $('#stat-followers');

  if (elRepos) elRepos.textContent = publicRepos;
  if (elHeroRepos) elHeroRepos.textContent = publicRepos;
  if (elStars) elStars.textContent = totalStars;
  if (elForks) elForks.textContent = totalForks;
  if (elFollowers) elFollowers.textContent = followers;

  // Language distribution bar
  const counts = {};
  repos.forEach((r) => {
    if (r.language) counts[r.language] = (counts[r.language] || 0) + 1;
  });
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const bar = $('#lang-bar');
  const legend = $('#lang-legend');

  if (bar && legend && total > 0) {
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    bar.innerHTML = entries
      .map(([lang, count]) => {
        const pct = ((count / total) * 100).toFixed(1);
        const color = LANG_COLORS[lang] || LANG_COLORS.Other;
        return `<span style="width:${pct}%;background:${color}" title="${escapeHtml(lang)}: ${pct}%"></span>`;
      })
      .join('');
    legend.innerHTML = entries
      .map(([lang, count]) => {
        const pct = Math.round((count / total) * 100);
        const color = LANG_COLORS[lang] || LANG_COLORS.Other;
        return `<span class="lang-legend-item"><span class="lang-dot" style="background:${color}"></span>${escapeHtml(lang)} ${pct}%</span>`;
      })
      .join('');
  }
}

function renderProjects() {
  const grid = $('#projects-grid');
  if (!grid) return;

  const q = state.projectQuery.trim().toLowerCase();
  const filtered = state.repos.filter((repo) => {
    const matchesCat =
      state.projectFilter === 'All' ||
      (state.projectFilter === 'Featured' ? repo.isFeatured : repo.category === state.projectFilter);
    if (!matchesCat) return false;
    if (!q) return true;
    const hay = `${repo.name} ${repo.displayName} ${repo.displayDesc} ${repo.language || ''} ${repo.tags.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No repositories matched your filter. Try clearing the search or choosing <strong>All</strong>.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((repo) => {
      const langColor = LANG_COLORS[repo.language] || LANG_COLORS.Other;
      const updated = formatDate(repo.updated_at);
      return `
      <article class="project-card ${repo.isFeatured ? 'is-featured' : ''}">
        <div class="project-top">
          <span class="project-cat ${repo.isFeatured ? 'is-featured' : ''}">${escapeHtml(repo.isFeatured ? `★ ${repo.category}` : repo.category)}</span>
          <div class="project-metrics" aria-label="Repository stats">
            <span title="Stars">★ ${repo.stargazers_count || 0}</span>
            <span title="Forks">⑂ ${repo.forks_count || 0}</span>
          </div>
        </div>
        <h3 class="project-title">${escapeHtml(repo.displayName)}</h3>
        <div class="project-repo">${escapeHtml(repo.name)}${updated ? ` · Updated ${escapeHtml(updated)}` : ''}</div>
        <p class="project-desc">${escapeHtml(repo.displayDesc)}</p>
        ${
          repo.tags.length
            ? `<div class="project-tags">${repo.tags.slice(0, 4).map((t) => `<span class="mini-tag">${escapeHtml(t)}</span>`).join('')}</div>`
            : ''
        }
        <div class="project-footer">
          <span class="project-lang">
            ${
              repo.language
                ? `<span class="lang-dot" style="background:${langColor}"></span>${escapeHtml(repo.language)}`
                : '<span class="mono-label">Repository</span>'
            }
          </span>
          <div class="project-links">
            ${
              repo.liveUrl
                ? `<a href="${escapeHtml(repo.liveUrl)}" target="_blank" rel="noopener noreferrer" class="text-link">Live Demo ↗</a>`
                : ''
            }
            <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer" class="text-link">Code ↗</a>
          </div>
        </div>
      </article>`;
    })
    .join('');
}

async function loadGitHubData(data) {
  const username = data.profile?.github?.username || 'karanveersinghmassan';
  const overrides = data.featuredOverrides || {};
  const statusEl = $('#github-status');

  // Instant initial hydration from fallback data
  state.repos = enrichRepos(data.fallbackRepos || [], overrides);
  renderGitHubStats({ public_repos: state.repos.length, followers: 1 }, state.repos);
  renderProjects();

  // Check sessionStorage cache first
  try {
    const cachedRaw = sessionStorage.getItem(CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw);
      if (Date.now() - cached.ts < CACHE_TTL_MS && Array.isArray(cached.repos)) {
        state.repos = enrichRepos(cached.repos, overrides);
        renderGitHubStats(cached.profile, state.repos);
        renderProjects();
        if (statusEl) {
          statusEl.classList.add('is-live');
          statusEl.innerHTML = `<span class="status-dot"></span><span>Live from GitHub (cached)</span>`;
        }
        return;
      }
    }
  } catch {
    /* ignore cache parse issues */
  }

  // Fetch live from GitHub REST API
  try {
    const [profileRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`),
    ]);

    if (!profileRes.ok || !reposRes.ok) throw new Error('GitHub API rate limit');

    const profileData = await profileRes.json();
    const reposData = await reposRes.json();

    if (Array.isArray(reposData) && reposData.length > 0) {
      state.repos = enrichRepos(reposData, overrides);
      renderGitHubStats(profileData, state.repos);
      renderProjects();

      if (profileData.avatar_url) {
        const avatarEl = $('#hero-avatar');
        if (avatarEl) avatarEl.src = profileData.avatar_url;
      }

      if (statusEl) {
        statusEl.classList.add('is-live');
        statusEl.innerHTML = `<span class="status-dot"></span><span>Live from GitHub · ${reposData.length} repos</span>`;
      }

      try {
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ ts: Date.now(), profile: profileData, repos: reposData })
        );
      } catch {
        /* ignore quota errors */
      }
    }
  } catch {
    if (statusEl) {
      statusEl.innerHTML = `<span class="status-dot"></span><span>Showing saved snapshot</span>`;
    }
  }
}

function initProjectControls() {
  const tabs = $$('#project-filters .filter-tab');
  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.projectFilter = btn.dataset.filter || 'All';
      tabs.forEach((t) => {
        const active = t === btn;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderProjects();
    });
  });

  const search = $('#project-search');
  search?.addEventListener('input', (e) => {
    state.projectQuery = e.target.value || '';
    renderProjects();
  });
}

/* ==================== Shayari & Poetry Section ==================== */
function formatShayariForShare(item) {
  return `${item.text}\n\n— Karanveer Singh (@singh_karanveer1)\nhttps://karanveersinghmassan.github.io/#shayari`;
}

function renderSpotlight(shayaris = []) {
  const box = $('#shayari-spotlight');
  if (!box || !shayaris.length) return;
  const idx = ((state.spotlightIndex % shayaris.length) + shayaris.length) % shayaris.length;
  const featured = shayaris[idx];
  const encoded = encodeURIComponent(formatShayariForShare(featured));
  const scriptClass = `script-${featured.script || 'latin'}`;
  const langAttr =
    featured.script === 'urdu'
      ? 'lang="ur" dir="rtl"'
      : featured.script === 'devanagari'
        ? 'lang="hi"'
        : featured.script === 'gurmukhi'
          ? 'lang="pa"'
          : '';

  box.innerHTML = `
    <div class="spotlight-quote-mark" aria-hidden="true">“</div>
    <span class="spotlight-label">Featured Verse · ${escapeHtml(featured.language)} · ${idx + 1}/${shayaris.length}</span>
    <p class="spotlight-text ${escapeHtml(scriptClass)}" ${langAttr}>${escapeHtml(featured.text)}</p>
    <div class="spotlight-rule" aria-hidden="true"></div>
    <p class="spotlight-author">— Karanveer Singh</p>
    <div class="shayari-actions" style="justify-content:center;border-top:none;padding-top:0;">
      <button type="button" class="action-btn" data-copy-id="${escapeHtml(featured.id)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
        <span>Copy Verse</span>
      </button>
      <a class="action-btn is-whatsapp" href="https://wa.me/?text=${encoded}" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
        <span>WhatsApp</span>
      </a>
      <button type="button" class="action-btn is-instagram" data-share-id="${escapeHtml(featured.id)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/></svg>
        <span>Insta Card</span>
      </button>
      ${
        shayaris.length > 1
          ? `<button type="button" class="action-btn" data-next-verse="true" aria-label="Next featured verse">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
              <span>Next Verse</span>
            </button>`
          : ''
      }
    </div>
  `;
}

function renderShayaris() {
  const grid = $('#shayari-grid');
  const all = state.content?.shayaris || [];
  if (!grid) return;

  const filtered = all.filter((s) => {
    const tagOk = state.shayariTag === 'All' || (s.tags || []).includes(state.shayariTag);
    const langOk = state.shayariLang === 'All' || s.language === state.shayariLang;
    return tagOk && langOk;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">No shayaris match that mood &amp; script combination. Try selecting <strong>All</strong>.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((item, i) => {
      const num = String(i + 1).padStart(2, '0');
      const scriptClass = `script-${item.script || 'latin'}`;
      const shareText = encodeURIComponent(formatShayariForShare(item));
      return `
      <article class="shayari-card">
        <div>
          <div class="shayari-card-top">
            <span class="shayari-index-wrap">
              <span class="shayari-index" aria-hidden="true">${num}</span>
              <span class="shayari-lang-badge">${escapeHtml(item.language)}</span>
            </span>
            <div class="shayari-tags">
              ${(item.tags || []).map((t) => `<span class="shayari-tag">#${escapeHtml(t)}</span>`).join('')}
            </div>
          </div>
          <p class="shayari-verse ${escapeHtml(scriptClass)}" ${item.script === 'urdu' ? 'lang="ur" dir="rtl"' : item.script === 'devanagari' ? 'lang="hi"' : item.script === 'gurmukhi' ? 'lang="pa"' : ''}>${escapeHtml(item.text)}</p>
        </div>
        <div>
          <div class="shayari-signature">— Karanveer Singh</div>
          <div class="shayari-actions">
            <button type="button" class="action-btn" data-copy-id="${escapeHtml(item.id)}" aria-label="Copy shayari">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
              <span>Copy</span>
            </button>
            <a class="action-btn is-whatsapp" href="https://wa.me/?text=${shareText}" target="_blank" rel="noopener noreferrer" aria-label="Share shayari on WhatsApp">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              <span>WhatsApp</span>
            </a>
            <button type="button" class="action-btn is-instagram" data-share-id="${escapeHtml(item.id)}" aria-label="Create Instagram share card">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5"/><circle cx="12" cy="12" r="4"/></svg>
              <span>Insta Card</span>
            </button>
          </div>
        </div>
      </article>`;
    })
    .join('');
}

function initShayariControls() {
  const tagBtns = $$('#shayari-tag-filters .filter-tab');
  tagBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.shayariTag = btn.dataset.tag || 'All';
      tagBtns.forEach((t) => {
        const active = t === btn;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderShayaris();
    });
  });

  const langBtns = $$('#shayari-lang-filters .lang-chip');
  langBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.shayariLang = btn.dataset.lang || 'All';
      langBtns.forEach((l) => l.classList.toggle('is-active', l === btn));
      renderShayaris();
    });
  });

  // Event delegation for Copy, Share Card & Next Verse buttons in spotlight + grid
  $('#shayari')?.addEventListener('click', (e) => {
    const nextBtn = e.target.closest('[data-next-verse]');
    if (nextBtn) {
      state.spotlightIndex += 1;
      renderSpotlight(state.content?.shayaris || []);
      return;
    }

    const copyBtn = e.target.closest('[data-copy-id]');
    if (copyBtn) {
      const id = copyBtn.getAttribute('data-copy-id');
      const item = (state.content?.shayaris || []).find((s) => s.id === id);
      if (item) copyText(formatShayariForShare(item), 'Shayari copied — ready to share!');
      return;
    }

    const shareBtn = e.target.closest('[data-share-id]');
    if (shareBtn) {
      const id = shareBtn.getAttribute('data-share-id');
      const item = (state.content?.shayaris || []).find((s) => s.id === id);
      if (item) openShareModal(item);
    }
  });
}

/* ==================== Canvas Instagram Quote Card Generator ==================== */
function drawShareCard(item) {
  const canvas = $('#share-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 1080;
  const H = 1080;

  // Deep obsidian editorial background
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#0B0D12');
  grad.addColorStop(1, '#161B27');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm gold corner glow
  const glow = ctx.createRadialGradient(880, 180, 20, 880, 180, 560);
  glow.addColorStop(0, 'rgba(212, 163, 89, 0.22)');
  glow.addColorStop(1, 'rgba(212, 163, 89, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Editorial double border
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.strokeStyle = 'rgba(244, 241, 234, 0.1)';
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, W - 144, H - 144);

  // Top label
  ctx.fillStyle = '#D4A359';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.direction = 'ltr';
  ctx.fillText(`SHAYARI  ·  ${item.language.toUpperCase()}`, W / 2, 154);

  // Quotation flourish
  ctx.fillStyle = 'rgba(212, 163, 89, 0.35)';
  ctx.font = 'italic 160px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('“', W / 2, 300);

  // Verse text with wrapping
  const isUrdu = item.script === 'urdu';
  const fontSize = isUrdu ? 46 : item.script === 'latin' ? 50 : 40;
  const lineHeight = isUrdu ? 86 : item.script === 'latin' ? 76 : 68;

  if (isUrdu) {
    ctx.font = `400 ${fontSize}px "Noto Nastaliq Urdu", serif`;
    ctx.direction = 'rtl';
  } else if (item.script === 'devanagari') {
    ctx.font = `500 ${fontSize}px "Noto Sans Devanagari", sans-serif`;
    ctx.direction = 'ltr';
  } else if (item.script === 'gurmukhi') {
    ctx.font = `500 ${fontSize}px "Noto Sans Gurmukhi", sans-serif`;
    ctx.direction = 'ltr';
  } else {
    ctx.font = `italic 500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    ctx.direction = 'ltr';
  }

  ctx.fillStyle = '#F4F1EA';
  const maxWidth = 820;
  const wrappedLines = [];

  item.text.split('\n').forEach((paragraph) => {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      wrappedLines.push('');
      return;
    }
    const words = trimmed.split(/\s+/);
    let line = '';
    words.forEach((word) => {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        wrappedLines.push(line);
        line = word;
      } else {
        line = test;
      }
    });
    if (line) wrappedLines.push(line);
  });

  const blockHeight = wrappedLines.length * lineHeight;
  let y = Math.max(360, H / 2 - blockHeight / 2 + 24);
  wrappedLines.forEach((line) => {
    if (line) ctx.fillText(line, W / 2, y);
    y += lineHeight;
  });

  // Reset direction & draw gold accent rule + signature
  ctx.direction = 'ltr';
  ctx.fillStyle = '#D4A359';
  ctx.fillRect(W / 2 - 48, 838, 96, 3);

  ctx.font = '600 36px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#F4F1EA';
  ctx.fillText('Karanveer Singh', W / 2, 898);

  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillStyle = '#82BEE0';
  ctx.fillText('@singh_karanveer1  ·  karanveersinghmassan.github.io', W / 2, 948);
}

function openShareModal(item) {
  state.activeShareShayari = item;
  const modal = $('#share-modal');
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  drawShareCard(item);
}

function closeShareModal() {
  const modal = $('#share-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
}

function initShareModal() {
  $('#close-modal-btn')?.addEventListener('click', closeShareModal);
  $('#share-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'share-modal') closeShareModal();
  });

  $('#download-card-btn')?.addEventListener('click', () => {
    const canvas = $('#share-canvas');
    if (!canvas || !state.activeShareShayari) return;
    const link = document.createElement('a');
    link.download = `karanveer-singh-shayari-${state.activeShareShayari.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Card downloaded! Ready for Instagram or WhatsApp Status.');
  });

  $('#copy-caption-btn')?.addEventListener('click', () => {
    if (!state.activeShareShayari) return;
    const caption = `${state.activeShareShayari.text}\n\n— Karanveer Singh\n#shayari #poetry #karanveersingh #singh_karanveer1`;
    copyText(caption, 'Instagram caption copied!');
  });
}

/* ==================== Contact Form (Formspree + mailto Fallback) ==================== */
function initContact() {
  $('#copy-email-btn')?.addEventListener('click', () => {
    const email = state.content?.profile?.email || 'veer18119@gmail.com';
    copyText(email, `Copied ${email}`);
  });

  const form = $('#contact-form');
  const status = $('#form-status');
  const submitBtn = $('#submit-btn');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!status || !submitBtn) return;
    status.className = 'form-status';
    status.textContent = '';

    const fd = new FormData(form);
    if (fd.get('_gotcha')) return; // spam bot trap

    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const subject = String(fd.get('subject') || '').trim();
    const message = String(fd.get('message') || '').trim();

    if (!name || !email || !subject || !message) {
      status.classList.add('is-error');
      status.textContent = 'Please fill in all fields before sending.';
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      status.classList.add('is-error');
      status.textContent = 'Please enter a valid email address.';
      return;
    }

    const endpoint = (state.content?.contact?.formspreeEndpoint || '').trim();

    // If Formspree endpoint isn't configured yet, open a clean mailto draft
    if (!endpoint) {
      const targetEmail = state.content?.profile?.email || 'veer18119@gmail.com';
      const mailSubject = encodeURIComponent(`[Portfolio] ${subject}`);
      const mailBody = encodeURIComponent(`Hi Karanveer,\n\n${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:${targetEmail}?subject=${mailSubject}&body=${mailBody}`;
      status.classList.add('is-success');
      status.textContent = 'Opening your email app with a pre-filled message!';
      showToast('Email draft ready');
      return;
    }

    // Live Formspree submission
    submitBtn.disabled = true;
    const origHtml = submitBtn.innerHTML;
    submitBtn.textContent = 'Sending…';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      if (!res.ok) throw new Error('Submission failed');

      form.reset();
      status.classList.add('is-success');
      status.textContent = 'Thank you! Your message has been sent directly to Karanveer.';
      showToast('Message sent!');
    } catch {
      status.classList.add('is-error');
      status.textContent = 'Something went wrong. Please email veer18119@gmail.com directly.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
    }
  });
}

/* ==================== Bootstrap ==================== */
async function init() {
  initTheme();
  initNavigation();
  initCardSpotlight();
  initReveals();
  initProjectControls();
  initShayariControls();
  initShareModal();
  initContact();

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  try {
    const res = await fetch('./data/content.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('Could not load content.json');
    const data = await res.json();
    state.content = data;

    const featuredIdx = (data.shayaris || []).findIndex((s) => s.featured);
    state.spotlightIndex = featuredIdx >= 0 ? featuredIdx : 0;
    renderContent(data);
    renderSpotlight(data.shayaris || []);
    renderShayaris();
    await loadGitHubData(data);
  } catch (err) {
    console.error('Portfolio initialization note:', err);
    showToast('Loaded offline mode — check data/content.json path.');
  }
}

init();
