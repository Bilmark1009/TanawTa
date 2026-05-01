import { openModal } from './modal.js';

const FALLBACK_POSTER = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" fill="%2312121a"><rect width="300" height="450"/><text x="150" y="225" text-anchor="middle" fill="%236b6b80" font-family="sans-serif" font-size="16">No Poster</text></svg>`);

// Optimize TMDB poster URLs: replace /original/ with a smaller size
export function optimizePoster(url, size = 'w500') {
  if (!url) return FALLBACK_POSTER;
  return url.replace('/original/', `/${size}/`);
}

export function createCard(item) {
  const card = document.createElement('div');
  card.className = 'card';
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');

  const rating = parseFloat(item.rating);
  const poster = optimizePoster(item.poster_url);
  const ratingDisplay = rating > 0 ? rating.toFixed(1) : 'N/A';

  card.innerHTML = `
    <div class="card-poster">
      <img src="${poster}" alt="${item.title}" loading="lazy" onerror="this.src='${FALLBACK_POSTER}'" />
      <div class="card-overlay">
        <div class="card-play">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><polygon points="5,3 19,12 5,21"/></svg>
        </div>
      </div>
      ${rating > 0 ? `<div class="card-rating">★ ${ratingDisplay}</div>` : ''}
    </div>
    <div class="card-info">
      <div class="card-title" title="${item.title}">${item.title}</div>
      <div class="card-meta">
        <span>${item.year || ''}</span>
        ${item.genre ? `<span>${item.genre.split(',')[0].trim()}</span>` : ''}
      </div>
    </div>
  `;

  // Open detail modal on click
  card.addEventListener('click', () => openModal(item));
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter') openModal(item); });

  return card;
}

export function createSkeletonCards(count = 6) {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'card skeleton skeleton-card';
    el.innerHTML = `
      <div class="skeleton-poster"></div>
      <div class="skeleton-info">
        <div class="skeleton-text" style="width:80%"></div>
        <div class="skeleton-text skeleton-text-sm" style="width:50%"></div>
      </div>
    `;
    fragment.appendChild(el);
  }
  return fragment;
}

export function createSkeletonGrid(count = 12) {
  const grid = document.createElement('div');
  grid.className = 'content-grid';
  grid.appendChild(createSkeletonCards(count));
  return grid;
}
