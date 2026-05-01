import { fetchLatestTVShows } from '../api.js';
import { createCard, createSkeletonCards } from '../components/card.js';

const GENRES = ['All', 'Drama', 'Action & Adventure', 'Comedy', 'Crime', 'Sci-Fi & Fantasy', 'Mystery', 'Animation', 'Documentary', 'Family', 'Reality', 'War & Politics'];

export async function renderTVShows(container) {
  let currentPage = 1;
  let loading = false;
  let activeGenre = 'All';
  let allItems = [];

  container.innerHTML = `
    <div class="section" style="padding-top: 32px;">
      <div class="container">
        <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 8px; letter-spacing: -0.5px;">TV Shows</h1>
        <p style="color: var(--text-muted); margin-bottom: 24px;">Explore the latest TV series and episodes</p>
        <div class="genre-chips" id="tv-genre-chips"></div>
        <div class="content-grid" id="tv-grid"></div>
        <div class="load-more-wrapper">
          <button class="load-more-btn" id="tv-load-more">Load More</button>
        </div>
      </div>
    </div>
  `;

  const chipsEl = document.getElementById('tv-genre-chips');
  const gridEl = document.getElementById('tv-grid');
  const loadMoreBtn = document.getElementById('tv-load-more');

  // Show skeleton while loading
  gridEl.appendChild(createSkeletonCards(12));

  GENRES.forEach(genre => {
    const chip = document.createElement('button');
    chip.className = `genre-chip${genre === 'All' ? ' active' : ''}`;
    chip.textContent = genre;
    chip.addEventListener('click', () => {
      chipsEl.querySelectorAll('.genre-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeGenre = genre;
      renderGrid();
    });
    chipsEl.appendChild(chip);
  });

  function renderGrid() {
    gridEl.innerHTML = '';
    const filtered = activeGenre === 'All'
      ? allItems
      : allItems.filter(t => t.genre && t.genre.toLowerCase().includes(activeGenre.toLowerCase()));

    if (filtered.length === 0) {
      gridEl.innerHTML = '<div class="empty-state"><h3>No shows found</h3><p>Try a different genre</p></div>';
      return;
    }
    filtered.forEach(item => gridEl.appendChild(createCard(item)));
  }

  async function loadPage() {
    if (loading) return;
    loading = true;
    loadMoreBtn.textContent = 'Loading...';
    loadMoreBtn.disabled = true;

    try {
      const data = await fetchLatestTVShows(currentPage);
      const newItems = data.items.filter(t => t.poster_url);
      allItems.push(...newItems);
      renderGrid();
      currentPage++;
      loadMoreBtn.textContent = 'Load More';
      loadMoreBtn.disabled = currentPage > data.total_pages;
      if (currentPage > data.total_pages) loadMoreBtn.textContent = 'No more shows';
    } catch (err) {
      loadMoreBtn.textContent = 'Retry';
    }
    loading = false;
  }

  loadMoreBtn.addEventListener('click', loadPage);
  await loadPage();
}
