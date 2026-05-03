import { toggleWatchlist, isInWatchlist } from '../storage.js';
import { fetchMovieDetails, fetchTVDetails } from '../api.js';
import { optimizePoster } from './card.js';

let modalEl = null;

function ensureModal() {
  if (modalEl) return modalEl;
  modalEl = document.createElement('div');
  modalEl.className = 'modal-overlay';
  modalEl.id = 'detail-modal';
  modalEl.innerHTML = `<div class="modal-content" id="modal-body"></div>`;
  document.getElementById('app').appendChild(modalEl);

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl.classList.contains('open')) closeModal();
  });
  return modalEl;
}

function formatRuntime(runtime) {
  if (!runtime) return '';
  const mins = parseInt(runtime);
  if (isNaN(mins)) return runtime;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function openModal(item) {
  const modal = ensureModal();
  const body = modal.querySelector('#modal-body');

  const id = item.imdb_id || item.tmdb_id;
  const imdbId = item.imdb_id;
  const isTV = item.type === 'tv';
  const rating = parseFloat(item.rating);
  const poster = optimizePoster(item.poster_url, 'w780');
  const year = item.year || '';
  const inWatchlist = isInWatchlist(id);
  const watchRoute = isTV ? `#/watch/tv/${id}` : `#/watch/movie/${id}`;
  const genres = item.genre || '';
  const genreTags = genres
    ? genres.split(',').map(g => `<span class="modal-genre-tag">${g.trim()}</span>`).join('')
    : '';

  body.innerHTML = `
    <button class="modal-close" id="modal-close-btn" aria-label="Close">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
    </button>
    <div class="modal-poster-wrapper">
      <img class="modal-poster" src="${poster}" alt="${item.title}" onerror="this.style.display='none'" />
      <div class="modal-poster-fade"></div>
    </div>
    <div class="modal-info">
      <div class="modal-type-badge">${isTV ? '📺 TV Series' : '🎬 Movie'}</div>
      <h2 class="modal-title">${item.title}</h2>
      <div class="modal-meta-row" id="modal-meta-row">
        ${year ? `<span class="modal-meta-chip">${year}</span>` : ''}
        ${rating > 0 ? `<span class="modal-meta-chip modal-meta-rating">★ ${rating.toFixed(1)}</span>` : ''}
        <span class="modal-meta-chip modal-meta-loading" id="modal-runtime-chip" style="display:none"></span>
      </div>
      <div class="modal-genres" id="modal-genres">${genreTags}</div>
      <div class="modal-description" id="modal-description">
        <div class="skeleton-text" style="width:100%;height:14px;margin-bottom:6px"></div>
        <div class="skeleton-text" style="width:90%;height:14px;margin-bottom:6px"></div>
        <div class="skeleton-text" style="width:70%;height:14px"></div>
      </div>
      <div class="modal-cast" id="modal-cast" style="display:none">
        <span class="modal-cast-label">Cast:</span>
        <span class="modal-cast-names" id="modal-cast-names"></span>
      </div>
      <div class="modal-director" id="modal-director" style="display:none">
        <span class="modal-cast-label">Director:</span>
        <span class="modal-cast-names" id="modal-director-name"></span>
      </div>
      <div class="modal-actions">
        <a href="${watchRoute}" class="btn btn-primary btn-lg" id="modal-watch-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
          Watch Now
        </a>
        <button class="btn btn-secondary ${inWatchlist ? 'watchlist-active' : ''}" id="modal-watchlist-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="${inWatchlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          ${inWatchlist ? 'In Watchlist' : 'Watchlist'}
        </button>
        <button class="btn btn-secondary" id="modal-trailer-btn" style="display:none">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M10 15l5.19-3L10 9v6z"/><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM5 19V5h14v14H5z"/></svg>
          Trailer
        </button>
      </div>
    </div>
  `;

  // Close button
  body.querySelector('#modal-close-btn').addEventListener('click', closeModal);

  // Watch button
  body.querySelector('#modal-watch-btn').addEventListener('click', () => {
    sessionStorage.setItem(`cv_item_${id}`, JSON.stringify(item));
    closeModal();
  });

  // Watchlist toggle
  const wlBtn = body.querySelector('#modal-watchlist-btn');
  wlBtn.addEventListener('click', () => {
    const added = toggleWatchlist({ id, ...item });
    const heart = wlBtn.querySelector('svg');
    heart.setAttribute('fill', added ? 'currentColor' : 'none');
    wlBtn.classList.toggle('watchlist-active', added);
    wlBtn.querySelector('svg').nextSibling.textContent = added ? ' In Watchlist' : ' Watchlist';
  });

  // Open modal
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Fetch rich details from Cinemeta (async, fills in after modal opens)
  if (imdbId) {
    const fetchFn = isTV ? fetchTVDetails : fetchMovieDetails;
    fetchFn(imdbId).then(meta => {
      if (!meta || !modal.classList.contains('open')) return;

      // Description
      const descEl = document.getElementById('modal-description');
      if (meta.description) {
        descEl.innerHTML = `<p>${meta.description}</p>`;
      } else {
        descEl.innerHTML = '<p style="color:var(--text-muted)">No description available.</p>';
      }

      // Runtime
      if (meta.runtime) {
        const chip = document.getElementById('modal-runtime-chip');
        chip.textContent = formatRuntime(meta.runtime);
        chip.style.display = '';
      }

      // Cast
      if (meta.cast && meta.cast.length > 0) {
        const castEl = document.getElementById('modal-cast');
        const namesEl = document.getElementById('modal-cast-names');
        namesEl.textContent = meta.cast.slice(0, 5).join(', ');
        castEl.style.display = '';
      }

      // Director
      if (meta.director && meta.director.length > 0) {
        const dirEl = document.getElementById('modal-director');
        const nameEl = document.getElementById('modal-director-name');
        nameEl.textContent = Array.isArray(meta.director) ? meta.director.join(', ') : meta.director;
        dirEl.style.display = '';
      }

      // Update genres from Cinemeta if richer
      if (meta.genres && meta.genres.length > 0) {
        const genresEl = document.getElementById('modal-genres');
        genresEl.innerHTML = meta.genres.map(g => `<span class="modal-genre-tag">${g}</span>`).join('');
      }

      // Trailer
      const trailer = meta.trailerStreams?.find(t => t.ytId) || meta.trailers?.find(t => t.type === 'Trailer');
      const trailerId = trailer?.ytId || trailer?.source;
      
      if (trailerId) {
        const trailerBtn = document.getElementById('modal-trailer-btn');
        trailerBtn.style.display = 'inline-flex';
        trailerBtn.onclick = () => openTrailerModal(trailerId);
      }
    });
  } else {
    // No IMDB ID — just show what we have
    document.getElementById('modal-description').innerHTML = '<p style="color:var(--text-muted)">No description available.</p>';
  }
}

export function closeModal() {
  if (!modalEl) return;
  modalEl.classList.remove('open');
  document.body.style.overflow = '';
}

function openTrailerModal(ytId) {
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
