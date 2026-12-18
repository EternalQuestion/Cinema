import { movies, firstEpisode, allGenres } from './data.js';
import { openPlayer, promptCast } from './player.js';
import { listProgress, getProgress } from './storage.js';

const rowsEl = document.getElementById('rows');
const searchEl = document.getElementById('search');
const emptyEl = document.getElementById('empty');

const heroEl = document.getElementById('hero');
const heroTitle = document.getElementById('heroTitle');
const heroDesc = document.getElementById('heroDesc');
const heroPlay = document.getElementById('heroPlay');
const heroInfo = document.getElementById('heroInfo');

const detail = document.getElementById('detail');
const detailClose = document.getElementById('detailClose');
const detailTitle = document.getElementById('detailTitle');
const detailHero = document.getElementById('detailHero');
const detailMeta = document.getElementById('detailMeta');
const detailDesc = document.getElementById('detailDesc');
const detailPlay = document.getElementById('detailPlay');
const detailCast = document.getElementById('detailCast');
const seasonRow = document.getElementById('seasonRow');
const episodeList = document.getElementById('episodeList');
const episodeHint = document.getElementById('episodeHint');

let activeItem = null;
let activeSeason = 1;
let activeEpisode = null;

/* ---------- helpers ---------- */
function gradientFor(item) {
  const seeds = [
    ['#1c2a4a', '#0b1220'],
    ['#3a1c1c', '#120707'],
    ['#1c3a2a', '#08130d'],
    ['#2a1c3a', '#0f0814'],
    ['#3a2a1c', '#140f08']
  ];
  let sum = 0;
  for (const ch of item.id) sum += ch.charCodeAt(0);
  const [a, b] = seeds[sum % seeds.length];
  return `linear-gradient(140deg, ${a}, ${b} 70%)`;
}

function posterMarkup(item) {
  const badge = item.type === 'series' ? '<span class="card-badge">Series</span>' : '';
  if (item.poster) {
    return `${badge}<img src="${item.poster}" alt="${item.title}" loading="lazy">`;
  }
  return `${badge}<div class="card-fallback" style="background:${gradientFor(item)}">${item.title}</div>`;
}

function cardMarkup(item) {
  const saved = getProgress(item.id);
  const width = saved && saved.progress && saved.progress < 0.98
    ? `<div class="card-progress"><span style="width:${Math.round(saved.progress * 100)}%"></span></div>`
    : '';
  return `
    <article class="card" tabindex="0" data-id="${item.id}" aria-label="${item.title}">
      ${posterMarkup(item)}
      ${width}
    </article>`;
}

function rowMarkup(title, items) {
  if (!items.length) return '';
  return `
    <section class="row">
      <h2 class="row-title">${title}</h2>
      <div class="row-track">${items.map(cardMarkup).join('')}</div>
    </section>`;
}

/* ---------- rendering ---------- */
function render(filter = '') {
  const query = filter.trim().toLowerCase();
  const matches = movies.filter((item) => {
    if (!query) return true;
    const haystack = [item.title, item.year, ...(item.genres || [])].join(' ').toLowerCase();
    return haystack.includes(query);
  });

  if (!matches.length) {
    rowsEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  const continueKeys = listProgress()
    .filter((entry) => entry.progress && entry.progress > 0.02 && entry.progress < 0.95)
    .slice(0, 10);

  const continueItems = continueKeys
    .map((entry) => matches.find((item) => item.id === entry.itemId))
    .filter(Boolean);

  let html = '';
  if (continueItems.length && !query) html += rowMarkup('Continue Watching', continueItems);

  html += rowMarkup('Recently Added', matches.slice(0, 12));

  allGenres(matches).forEach((genre) => {
    const items = matches.filter((item) => (item.genres || []).includes(genre));
    if (items.length) html += rowMarkup(genre, items);
  });

  rowsEl.innerHTML = html;
}

function renderHero() {
  const featured = movies[0];
  if (!featured) return;
  heroEl.style.backgroundImage = `linear-gradient(120deg, rgba(0,0,0,.75), rgba(0,0,0,.15)), ${gradientFor(featured)}`;
  heroTitle.textContent = featured.title;
  heroDesc.textContent = featured.description || '';
  heroPlay.onclick = () => {
    if (featured.type === 'series') openPlayer(featured, firstEpisode(featured));
    else openPlayer(featured, null);
  };
  heroInfo.onclick = () => openDetail(featured.id);
}

/* ---------- detail sheet ---------- */
function metaMarkup(item) {
  const bits = [];
  if (item.year) bits.push(item.year);
  if (item.duration) bits.push(item.duration);
  if (item.rating) bits.push(`<span class="match">${item.rating} rating</span>`);
  if (item.type === 'series' && item.seasons) bits.push(`${item.seasons.length} season${item.seasons.length > 1 ? 's' : ''}`);
  return bits.join('<span>|</span>');
}

function updatePlayLabel() {
  if (!activeItem) return;
  if (activeItem.type === 'series' && activeEpisode) {
    detailPlay.innerHTML = `&#9654; Play S${activeEpisode.season} E${activeEpisode.ep}`;
  } else if (activeItem.type === 'series') {
    detailPlay.innerHTML = '&#9654; Play';
  } else {
    detailPlay.innerHTML = '&#9654; Play';
  }
}

function renderEpisodes() {
  if (!activeItem || activeItem.type !== 'series') {
    seasonRow.innerHTML = '';
    episodeList.innerHTML = '';
    episodeHint.textContent = '';
    return;
  }

  seasonRow.innerHTML = activeItem.seasons
    .map((s) => `<button class="season-btn ${s.season === activeSeason ? 'active' : ''}" data-season="${s.season}">Season ${s.season}</button>`)
    .join('');

  const season = activeItem.seasons.find((s) => s.season === activeSeason);
  const episodes = season ? season.episodes : [];

  episodeList.innerHTML = episodes
    .map((ep) => {
      const selected = activeEpisode && activeEpisode.season === ep.season && activeEpisode.ep === ep.ep;
      const chip = ep.intro ? '<span class="ep-chip">SKIP INTRO</span>' : '';
      return `
        <li class="episode ${selected ? 'active' : ''}" data-season="${ep.season}" data-ep="${ep.ep}">
          <div class="ep-num">${ep.ep}</div>
          <div class="ep-main">
            <div class="ep-title">${ep.title} ${chip}</div>
            <div class="ep-sub">${ep.duration || ''}</div>
          </div>
          <div class="ep-play">&#9654;</div>
        </li>`;
    })
    .join('');

  episodeHint.textContent = activeEpisode
    ? `Selected: S${activeEpisode.season} E${activeEpisode.ep}. Press Play to start here.`
    : 'Pick an episode to set the starting point. Nothing plays automatically.';
}

function syncEpisodeSelection() {
  [...episodeList.querySelectorAll('.episode')].forEach((el) => {
    const match = activeEpisode
      && Number(el.dataset.season) === activeEpisode.season
      && Number(el.dataset.ep) === activeEpisode.ep;
    el.classList.toggle('active', Boolean(match));
  });
}

export function openDetail(id) {
  const item = movies.find((m) => m.id === id);
  if (!item) return;

  activeItem = item;
  activeSeason = 1;
  activeEpisode = item.type === 'series' ? firstEpisode(item) : null;

  detailTitle.textContent = item.title;
  detailDesc.textContent = item.description || '';
  detailMeta.innerHTML = metaMarkup(item);
  detailHero.style.backgroundImage = `linear-gradient(0deg, #181818 4%, rgba(24,24,24,.2) 70%), ${gradientFor(item)}`;

  renderEpisodes();
  updatePlayLabel();

  detail.classList.remove('hidden');
  document.body.classList.add('locked');
}

function closeDetail() {
  detail.classList.add('hidden');
  document.body.classList.remove('locked');
}

/* ---------- events ---------- */
rowsEl.addEventListener('click', (event) => {
  const card = event.target.closest('.card');
  if (card) openDetail(card.dataset.id);
});

rowsEl.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const card = event.target.closest('.card');
  if (card) {
    event.preventDefault();
    openDetail(card.dataset.id);
  }
});

detailClose.addEventListener('click', closeDetail);

detail.addEventListener('click', (event) => {
  if (event.target === detail) closeDetail();
});

seasonRow.addEventListener('click', (event) => {
  const btn = event.target.closest('.season-btn');
  if (!btn) return;
  activeSeason = Number(btn.dataset.season);
  activeEpisode = null;
  renderEpisodes();
  updatePlayLabel();
});

episodeList.addEventListener('click', (event) => {
  const row = event.target.closest('.episode');
  if (!row) return;
  const season = Number(row.dataset.season);
  const ep = Number(row.dataset.ep);
  const seasonData = activeItem.seasons.find((s) => s.season === season);
  const found = seasonData && seasonData.episodes.find((e) => e.ep === ep);
  if (!found) return;

  activeEpisode = found;
  syncEpisodeSelection();
  updatePlayLabel();
  episodeHint.textContent = `Selected: S${found.season} E${found.ep}. Press Play to start here.`;
});

detailPlay.addEventListener('click', () => {
  if (!activeItem) return;
  if (activeItem.type === 'series') {
    openPlayer(activeItem, activeEpisode || firstEpisode(activeItem));
  } else {
    openPlayer(activeItem, null);
  }
  closeDetail();
});

detailCast.addEventListener('click', () => {
  if (!activeItem) return;
  if (activeItem.type === 'series') {
    openPlayer(activeItem, activeEpisode || firstEpisode(activeItem), { cast: true });
  } else {
    openPlayer(activeItem, null, { cast: true });
  }
  closeDetail();
});

searchEl.addEventListener('input', () => render(searchEl.value));

window.addEventListener('scroll', () => {
  document.querySelector('.topbar').classList.toggle('solid', window.scrollY > 40);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !detail.classList.contains('hidden')) closeDetail();
});

/* ---------- boot ---------- */
renderHero();
render();
