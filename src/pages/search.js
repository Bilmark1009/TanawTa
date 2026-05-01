import { searchMovies, searchTVShows } from '../api.js';
import { openModal } from '../components/modal.js';
import { createSkeletonCards } from '../components/card.js';

function createSearchCard(meta, type) {
  const card = document.createElement('div');
  card.className = 'card';
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');

  const poster = meta.poster || '';
  const year = meta.releaseInfo || meta.year || '';
  const rating = parseFloat(meta.imdbRating) || 0;
  const ratingDisplay = rating > 0 ? rating.toFixed(1) : '';
  const genres = meta.genres || meta.genre || [];
  const genreStr = Array.isArray(genres) ? genres.join(', ') : genres;

  card.innerHTML = `
    <div class="card-poster">
      <img src="${poster}" alt="${meta.name}" loading="lazy" onerror="this.style.opacity='0'" />
      <div class="card-overlay">
        <div class="card-play">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><polygon points="5,3 19,12 5,21"/></svg>
        </div>
      </div>
      ${rating > 0 ? `<div class="card-rating">★ ${ratingDisplay}</div>` : ''}
    </div>
    <div class="card-info">
      <div class="card-title" title="${meta.name}">${meta.name}</div>
      <div class="card-meta">
        <span>${year}</span>
        ${genreStr ? `<span>${genreStr.split(',')[0].trim()}</span>` : ''}
      </div>
    </div>
  `;

  // Map Cinemeta result to an item format the modal understands
  const item = {
    imdb_id: meta.imdb_id || meta.id,
    tmdb_id: null,
    title: meta.name,
    year: year,
    poster_url: poster,
    rating: meta.imdbRating || '0',
    genre: genreStr,
    popularity: '0',
    type: type,
  };

  card.addEventListener('click', () => openModal(item));
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter') openModal(item); });

  return card;
}

export async function renderSearch(container, params) {
  const query = decodeURIComponent(params.q || '').trim();

  container.innerHTML = `
    <div class="section" style="padding-top: 32px;">
      <div class="container">
        <h1 class="search-page-title">
          ${query ? `Results for "<span class="search-highlight">${query}</span>"` : 'Search'}
        </h1>
        <form class="search-form-page" id="search-form-page">
          <div class="search-input-wrapper-page">
            <svg class="search-icon-page" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" class="search-input-page" id="search-input-page" placeholder="Search movies & TV shows..." value="${query}" autocomplete="off" autofocus />
          </div>
        </form>
        <div id="search-results"></div>
      </div>
    </div>
  `;

  const form = document.getElementById('search-form-page');
  const input = document.getElementById('search-input-page');
  const resultsEl = document.getElementById('search-results');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (val.length >= 2) {
      window.location.hash = `#/search/${encodeURIComponent(val)}`;
    }
  });

  if (!query || query.length < 2) {
    resultsEl.innerHTML = `
      <div class="empty-state" style="padding-top:40px">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1.5" style="margin-bottom:16px"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <h3>Find your next watch</h3>
        <p>Search for movies, TV shows, actors, and more</p>
      </div>
    `;
    return;
  }

  // Show skeleton loading
  resultsEl.innerHTML = `
    <div class="search-section">
      <h2 class="search-section-title">🎬 Movies</h2>
      <div class="content-grid" id="movie-results"></div>
    </div>
    <div class="search-section">
      <h2 class="search-section-title">📺 TV Shows</h2>
      <div class="content-grid" id="tv-results"></div>
    </div>
  `;
  document.getElementById('movie-results').appendChild(createSkeletonCards(6));
  document.getElementById('tv-results').appendChild(createSkeletonCards(6));

  // Fetch both in parallel
  const [movies, tvShows] = await Promise.all([
    searchMovies(query),
    searchTVShows(query),
  ]);

  // Render movie results
  const movieGrid = document.getElementById('movie-results');
  movieGrid.innerHTML = '';
  if (movies.length === 0) {
    movieGrid.innerHTML = '<p style="color:var(--text-muted);padding:16px 0">No movies found</p>';
  } else {
    movies.forEach(m => movieGrid.appendChild(createSearchCard(m, 'movie')));
  }

  // Render TV results
  const tvGrid = document.getElementById('tv-results');
  tvGrid.innerHTML = '';
  if (tvShows.length === 0) {
    tvGrid.innerHTML = '<p style="color:var(--text-muted);padding:16px 0">No TV shows found</p>';
  } else {
    tvShows.forEach(t => tvGrid.appendChild(createSearchCard(t, 'tv')));
  }

  // Show total count
  const total = movies.length + tvShows.length;
  const titleEl = document.querySelector('.search-page-title');
  if (titleEl) {
    titleEl.innerHTML = `${total} result${total !== 1 ? 's' : ''} for "<span class="search-highlight">${query}</span>"`;
  }
}
