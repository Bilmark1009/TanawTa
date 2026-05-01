import { getProgress, saveProgress } from '../storage.js';

export function createPlayer(embedUrl, mediaId) {
  const wrapper = document.createElement('div');
  wrapper.className = 'player-wrapper';

  const savedProgress = getProgress(mediaId);
  let src = embedUrl;
  if (savedProgress > 30) {
    src += (src.includes('?') ? '&' : '?') + `resumeAt=${Math.floor(savedProgress)}`;
  }
  src += (src.includes('?') ? '&' : '?') + 'primaryColor=%23e50914';

  wrapper.innerHTML = `<iframe src="${src}" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="origin"></iframe>`;

  // Listen for player events to save progress
  function onMessage(e) {
    if (!e.data || e.data.type !== 'PLAYER_EVENT') return;
    const { player_status, player_progress } = e.data.data;
    if (player_status === 'playing' && player_progress > 0) {
      saveProgress(mediaId, player_progress);
    }
  }
  window.addEventListener('message', onMessage);

  // Return cleanup function
  wrapper._cleanup = () => window.removeEventListener('message', onMessage);
  return wrapper;
}
