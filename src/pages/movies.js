import { fetchLatestMovies } from '../api.js';
import { createCard, createSkeletonCards, createSkeletonGrid } from '../components/card.js';

const GENRES = ['All', 'Action', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Adventure', 'Animation', 'Crime', 'Documentary', 'Fantasy', 'Mystery', 'War'];

export async function renderMovies(container) {
  let currentPage = 1;
  let loading = false;
  let activeGenre = 'All';
  let allItems = [];

  container.innerHTML = `
    <div class="section" style="padding-top: 32px;">
      <div class="container">
        <h1 style="font-size: 2rem; font-weight: 800; margin-bottom: 8px; letter-spacing: -0.5px;">Movies</h1>
        <p style="color: var(--text-muted); margin-bottom: 24px;">Browse the latest movies from our collection</p>
        <div class="genre-chips" id="genre-chips"></div>
        <div class="content-grid" id="movies-grid"></div>
        <div id="movies-skeleton"></div>
        <div class="load-more-wrapper">
          <button class="load-more-btn" id="load-more-btn">Load More</button>
        </div>
      </div>
    </div>
  `;

  const chipsEl = document.getElementById('genre-chips');
  const gridEl = document.getElementById('movies-grid');
  const loadMoreBtn = document.getElementById('load-more-btn');
  const skelEl = document.getElementById('movies-skeleton');

  // Show skeleton while loading
  gridEl.appendChild(createSkeletonCards(12));

  // Render genre chips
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
      : allItems.filter(m => m.genre && m.genre.toLowerCase().includes(activeGenre.toLowerCase()));

    if (filtered.length === 0) {
      gridEl.innerHTML = '<div class="empty-state"><h3>No movies found</h3><p>Try a different genre</p></div>';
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
      const data = await fetchLatestMovies(currentPage);
      const newItems = data.items.filter(m => m.poster_url);
      allItems.push(...newItems);
      if (skelEl) skelEl.remove();
      renderGrid();
      currentPage++;
      loadMoreBtn.textContent = 'Load More';
      loadMoreBtn.disabled = currentPage > data.total_pages;
      if (currentPage > data.total_pages) loadMoreBtn.textContent = 'No more movies';
    } catch (err) {
      loadMoreBtn.textContent = 'Retry';
    }
    loading = false;
  }

  loadMoreBtn.addEventListener('click', loadPage);
  await loadPage();
}
