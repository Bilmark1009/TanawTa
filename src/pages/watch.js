import { getMovieEmbedUrl, getTVEmbedUrl, fetchMovieDetails, fetchTVDetails } from '../api.js';
import { createPlayer } from '../components/player.js';
import { toggleWatchlist, isInWatchlist, addToHistory } from '../storage.js';

export async function renderWatch(container, params) {
  const { type, id } = params;
  const isTV = type === 'tv';

  // Try to get item data from session storage
  let item = null;
  try { item = JSON.parse(sessionStorage.getItem(`cv_item_${id}`)); } catch {}

  const title = item?.title || 'Loading...';
  const year = item?.year || '';
  const rating = item ? parseFloat(item.rating) : 0;
  const genre = item?.genre || '';
  const poster = item?.poster_url || '';

  let currentSeason = 1;
  let currentEpisode = 1;

  container.innerHTML = '';
  container.className = 'watch-page';

  // Player
  const embedUrl = isTV
    ? getTVEmbedUrl(id, currentSeason, currentEpisode)
    : getMovieEmbedUrl(id);

  const playerEl = createPlayer(embedUrl, id);
  container.appendChild(playerEl);

  // Info section
  const infoSection = document.createElement('div');
  infoSection.className = 'watch-info';

  const inWatchlist = isInWatchlist(id);
  const ratingHtml = rating > 0 ? `<span class="rating">★ ${rating.toFixed(1)}</span><span class="dot"></span>` : '';
  const genreTags = genre ? genre.split(',').map(g => `<span class="watch-genre-tag">${g.trim()}</span>`).join('') : '';

  infoSection.innerHTML = `
    <h1 class="watch-title">${title}</h1>
    <div class="watch-meta">
      ${ratingHtml}
      <span>${year}</span>
      <span class="dot"></span>
      <span id="watch-runtime"></span>
      <span>${isTV ? 'TV Series' : 'Movie'}</span>
    </div>
    <div class="watch-genre-tags">${genreTags}</div>
    <p class="watch-description" id="watch-description" style="color:var(--text-secondary);font-size:0.95rem;line-height:1.7;margin-bottom:20px;max-width:800px"></p>
    <div class="watch-cast" id="watch-cast" style="font-size:0.9rem;margin-bottom:8px;display:none">
      <span style="color:var(--text-muted);font-weight:600">Cast: </span>
      <span id="watch-cast-names" style="color:var(--text-secondary)"></span>
    </div>
    <div class="watch-director" id="watch-director" style="font-size:0.9rem;margin-bottom:20px;display:none">
      <span style="color:var(--text-muted);font-weight:600">Director: </span>
      <span id="watch-director-name" style="color:var(--text-secondary)"></span>
    </div>
    <div class="watch-actions">
      <button class="btn btn-secondary" id="watchlist-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="${inWatchlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        ${inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
      </button>
      <button class="btn btn-secondary" id="watch-trailer-btn" style="display:none">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 15l5.19-3L10 9v6z"/><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM5 19V5h14v14H5z"/></svg>
        Watch Trailer
      </button>
    </div>
    ${isTV ? '<div id="episode-selector-container"></div>' : ''}
  `;

  container.appendChild(infoSection);

  // Watchlist toggle
  const watchlistBtn = document.getElementById('watchlist-btn');
  watchlistBtn.addEventListener('click', () => {
    if (!item) return;
    const added = toggleWatchlist({ id, ...item });
    const heart = watchlistBtn.querySelector('svg');
    heart.setAttribute('fill', added ? 'currentColor' : 'none');
    watchlistBtn.querySelector('svg').nextSibling.textContent = added ? ' In Watchlist' : ' Add to Watchlist';
    watchlistBtn.classList.toggle('watchlist-active', added);
  });
  if (inWatchlist) watchlistBtn.classList.add('watchlist-active');

  // Add to history
  if (item) addToHistory({ id, ...item });

  // Fetch rich details from Cinemeta
  const imdbId = item?.imdb_id || (id.startsWith('tt') ? id : null);
  if (imdbId) {
    const fetchFn = isTV ? fetchTVDetails : fetchMovieDetails;
    fetchFn(imdbId).then(meta => {
      if (!meta) return;
      const descEl = document.getElementById('watch-description');
      if (meta.description && descEl) descEl.textContent = meta.description;
      if (meta.runtime) {
        const rtEl = document.getElementById('watch-runtime');
        const mins = parseInt(meta.runtime);
        if (rtEl && !isNaN(mins)) {
          const h = Math.floor(mins / 60), m = mins % 60;
          rtEl.textContent = (h > 0 ? `${h}h ${m}m` : `${m}m`) + ' • ';
        }
      }
      if (meta.cast && meta.cast.length > 0) {
        const castEl = document.getElementById('watch-cast');
        const namesEl = document.getElementById('watch-cast-names');
        if (castEl && namesEl) { namesEl.textContent = meta.cast.slice(0, 6).join(', '); castEl.style.display = ''; }
      }
      if (meta.director) {
        const dirEl = document.getElementById('watch-director');
        const nameEl = document.getElementById('watch-director-name');
        if (dirEl && nameEl) {
          nameEl.textContent = Array.isArray(meta.director) ? meta.director.join(', ') : meta.director;
          dirEl.style.display = '';
        }
      }
      // Trailer logic
      const trailer = meta.trailerStreams?.find(t => t.ytId) || meta.trailers?.find(t => t.type === 'Trailer');
      const trailerId = trailer?.ytId || trailer?.source;
      
      if (trailerId) {
        const trailerBtn = document.getElementById('watch-trailer-btn');
        if (trailerBtn) {
          trailerBtn.style.display = 'inline-flex';
          trailerBtn.onclick = () => openTrailerOverlay(trailerId);
        }
      }
    });
  }

  // TV Episode selector
  if (isTV) {
    const epContainer = document.getElementById('episode-selector-container');
    const maxSeasons = 10;
    const maxEpisodes = 24;

    const selector = document.createElement('div');
    selector.className = 'episode-selector';
    selector.innerHTML = `
      <h3>Episodes</h3>
      <select class="season-select" id="season-select">
        ${Array.from({ length: maxSeasons }, (_, i) => `<option value="${i + 1}" ${i === 0 ? 'selected' : ''}>Season ${i + 1}</option>`).join('')}
      </select>
      <div class="episode-grid" id="episode-grid"></div>
    `;
    epContainer.appendChild(selector);

    function renderEpisodes() {
      const grid = document.getElementById('episode-grid');
      grid.innerHTML = '';
      for (let ep = 1; ep <= maxEpisodes; ep++) {
        const btn = document.createElement('button');
        btn.className = `episode-btn${ep === currentEpisode && currentSeason === parseInt(document.getElementById('season-select').value) ? ' active' : ''}`;
        btn.textContent = `E${ep}`;
        btn.addEventListener('click', () => {
          currentSeason = parseInt(document.getElementById('season-select').value);
          currentEpisode = ep;
          // Update player
          const newUrl = getTVEmbedUrl(id, currentSeason, currentEpisode);
          const iframe = container.querySelector('iframe');
          if (iframe) {
            let src = newUrl + '?primaryColor=%23e50914';
            iframe.src = src;
          }
          // Update active state
          grid.querySelectorAll('.episode-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        grid.appendChild(btn);
      }
    }

    document.getElementById('season-select').addEventListener('change', renderEpisodes);
    renderEpisodes();

    // Auto-next episode
    function onPlayerEvent(e) {
      if (!e.data || e.data.type !== 'PLAYER_EVENT') return;
      if (e.data.data.player_status === 'completed') {
        currentEpisode++;
        if (currentEpisode > maxEpisodes) { currentEpisode = 1; currentSeason++; }
        const newUrl = getTVEmbedUrl(id, currentSeason, currentEpisode);
        const iframe = container.querySelector('iframe');
        if (iframe) iframe.src = newUrl + '?primaryColor=%23e50914';
        renderEpisodes();
      }
    }
    window.addEventListener('message', onPlayerEvent);

    return () => {
      window.removeEventListener('message', onPlayerEvent);
      if (playerEl._cleanup) playerEl._cleanup();
    };
  }

  return () => {
    if (playerEl._cleanup) playerEl._cleanup();
  };
}

function openTrailerOverlay(ytId) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.style.zIndex = '3000';
  overlay.innerHTML = `
    <div class="modal-content" style="max-width:900px;aspect-ratio:16/9;background:#000;padding:0;overflow:hidden">
      <button class="modal-close" style="top:10px;right:10px;background:rgba(0,0,0,0.8)" onclick="this.parentElement.parentElement.remove()">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
      <iframe width="100%" height="100%" src="https://www.youtube.com/embed/${ytId}?autoplay=1" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>
    </div>
  `;
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  document.body.appendChild(overlay);
}
