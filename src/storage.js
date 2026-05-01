function getStore(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}
function setStore(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Watchlist
export function getWatchlist() { return getStore('cv_watchlist'); }
export function isInWatchlist(id) { return getWatchlist().some(i => i.id === id); }
export function addToWatchlist(item) {
  const list = getWatchlist().filter(i => i.id !== item.id);
  list.unshift(item);
  setStore('cv_watchlist', list);
}
export function removeFromWatchlist(id) {
  setStore('cv_watchlist', getWatchlist().filter(i => i.id !== id));
}
export function toggleWatchlist(item) {
  if (isInWatchlist(item.id)) { removeFromWatchlist(item.id); return false; }
  else { addToWatchlist(item); return true; }
}

// Watch History
export function getHistory() { return getStore('cv_history'); }
export function addToHistory(item) {
  const list = getHistory().filter(i => i.id !== item.id);
  list.unshift({ ...item, watchedAt: Date.now() });
  if (list.length > 50) list.length = 50;
  setStore('cv_history', list);
}

// Resume Progress
export function saveProgress(id, time) {
  const prog = JSON.parse(localStorage.getItem('cv_progress') || '{}');
  prog[id] = time;
  localStorage.setItem('cv_progress', JSON.stringify(prog));
}
export function getProgress(id) {
  const prog = JSON.parse(localStorage.getItem('cv_progress') || '{}');
  return prog[id] || 0;
}
