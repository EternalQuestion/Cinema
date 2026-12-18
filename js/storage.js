const KEY = 'nightflix.progress.v1';

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) {
    return {};
  }
}

function writeAll(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) {
    /* storage full or blocked */
  }
}

export function saveProgress(key, payload) {
  const all = readAll();
  all[key] = { ...payload, updated: Date.now() };
  writeAll(all);
}

export function getProgress(key) {
  return readAll()[key] || null;
}

export function listProgress() {
  return Object.entries(readAll())
    .map(([key, value]) => ({ key, ...value }))
    .filter((entry) => entry.updated)
    .sort((a, b) => b.updated - a.updated);
}

export function clearProgress(key) {
  const all = readAll();
  delete all[key];
  writeAll(all);
}
