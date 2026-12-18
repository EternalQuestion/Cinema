import { saveProgress, getProgress } from './storage.js';
import { createCaster } from './cast.js';

const wrap = document.getElementById('player');
const video = document.getElementById('video');
const titleEl = document.getElementById('playerTitle');
const skipBtn = document.getElementById('skipIntro');
const backBtn = document.getElementById('backBtn');
const castBtn = document.getElementById('castBtn');
const toastEl = document.getElementById('toast');

let current = null;
let intro = null;
let lastSaved = 0;
let toastTimer = null;
let caster = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
}

function episodeKey(item, episode) {
  return episode ? `${item.id}:s${episode.season}e${episode.ep}` : item.id;
}

export function openPlayer(item, episode, options = {}) {
  current = { item, episode, key: episodeKey(item, episode) };
  intro = episode && episode.intro ? episode.intro : null;

  const src = episode ? episode.url : item.url;
  if (!src) {
    showToast('No video file set for this title.');
    return;
  }

  titleEl.textContent = episode
    ? `${item.title} - S${episode.season} E${episode.ep} - ${episode.title}`
    : item.title;

  wrap.classList.remove('hidden');
  wrap.classList.add('show-ui');
  document.body.classList.add('locked');

  video.src = src;
  video.load();

  const resumeAt = getProgress(current.key);

  const onReady = () => {
    video.removeEventListener('loadedmetadata', onReady);
    if (resumeAt && resumeAt.time > 10 && resumeAt.time < video.duration - 20) {
      video.currentTime = resumeAt.time;
      showToast('Resuming where you left off');
    }
    video.play().catch(() => {});
  };
  video.addEventListener('loadedmetadata', onReady);

  setTimeout(() => wrap.classList.remove('show-ui'), 3200);

  if (options.cast) setTimeout(() => promptCast(), 900);
}

export function closePlayer() {
  video.pause();
  video.removeAttribute('src');
  video.load();
  wrap.classList.add('hidden');
  document.body.classList.remove('locked');
  skipBtn.classList.add('hidden');
  current = null;
}

export async function promptCast() {
  if (!caster) caster = createCaster(video, showToast);
  await caster.castCurrent();
}

skipBtn.addEventListener('click', () => {
  if (!intro) return;
  video.currentTime = intro.end;
  skipBtn.classList.add('hidden');
});

backBtn.addEventListener('click', closePlayer);
castBtn.addEventListener('click', promptCast);

video.addEventListener('timeupdate', () => {
  if (intro) {
    const t = video.currentTime;
    const inside = t >= intro.start && t < intro.end;
    skipBtn.classList.toggle('hidden', !inside);
  } else {
    skipBtn.classList.add('hidden');
  }

  if (!current || !video.duration) return;
  const now = Date.now();
  if (now - lastSaved > 5000) {
    lastSaved = now;
    saveProgress(current.key, {
      itemId: current.item.id,
      title: current.item.title,
      season: current.episode ? current.episode.season : null,
      ep: current.episode ? current.episode.ep : null,
      time: video.currentTime,
      duration: video.duration,
      progress: video.currentTime / video.duration
    });
  }
});

video.addEventListener('ended', () => {
  if (current) {
    saveProgress(current.key, {
      itemId: current.item.id,
      title: current.item.title,
      season: current.episode ? current.episode.season : null,
      ep: current.episode ? current.episode.ep : null,
      time: 0,
      duration: video.duration || 0,
      progress: 1
    });
  }
});

video.addEventListener('error', () => {
  showToast('This video could not be loaded. Check the link.');
});

wrap.addEventListener('mousemove', () => {
  wrap.classList.add('show-ui');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !wrap.classList.contains('hidden')) closePlayer();
});
