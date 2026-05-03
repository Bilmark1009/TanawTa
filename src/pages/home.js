import { fetchLatestMovies, fetchLatestTVShows } from '../api.js';
import { createContentRow } from '../components/row.js';
import { createSkeletonCards, optimizePoster } from '../components/card.js';
import { getHistory } from '../storage.js';

function createHeroSlider(heroMovies) {
  let currentIndex = 0;
  let autoPlayTimer = null;

  const wrapper = document.createElement('div');
  wrapper.className = 'hero-slider';

  wrapper.innerHTML = `
    <div class="hero-slides" id="hero-slides"></div>
    <button class="hero-arrow hero-arrow-left" id="hero-prev" aria-label="Previous">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
    </button>
    <button class="hero-arrow hero-arrow-right" id="hero-next" aria-label="Next">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
    </button>
    <div class="hero-dots" id="hero-dots"></div>
  `;

  const slidesContainer = wrapper.querySelector('#hero-slides');
  const dotsContainer = wrapper.querySelector('#hero-dots');

  // Build slides
  heroMovies.forEach((movie, i) => {
    const posterBg = optimizePoster(movie.poster_url, 'w1280');
    const rating = parseFloat(movie.rating);
    const genres = movie.genre || '';
    const id = movie.imdb_id || movie.tmdb_id;
    const isTV = movie.type === 'tv';
    const watchRoute = isTV ? `#/watch/tv/${id}` : `#/watch/movie/${id}`;

    const slide = document.createElement('section');
    slide.className = `hero hero-slide ${i === 0 ? 'active' : ''}`;
    slide.innerHTML = `
      <div class="hero-bg" style="background-image: url('${posterBg}')"></div>
      <div class="hero-content container">
        <div class="hero-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
          ${isTV ? 'Trending Series' : 'Featured Movie'}
        </div>
        <h1 class="hero-title">${movie.title}</h1>
        <div class="hero-meta">
          ${rating > 0 ? `<span class="rating">★ ${rating.toFixed(1)}</span><span class="dot"></span>` : ''}
          <span>${movie.year || ''}</span>
          ${genres ? `<span class="dot"></span><span>${genres}</span>` : ''}
        </div>
        <div class="hero-actions">
          <a href="${watchRoute}" class="btn btn-primary hero-watch-btn" data-id="${id}" data-item='${JSON.stringify(movie).replace(/'/g, "&#39;")}'>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
            Watch Now
          </a>
        </div>
      </div>
    `;
    slidesContainer.appendChild(slide);

    // Dot indicator
    const dot = document.createElement('button');
    dot.className = `hero-dot ${i === 0 ? 'active' : ''}`;
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });

  // Store session data on watch click
  wrapper.addEventListener('click', (e) => {
    const btn = e.target.closest('.hero-watch-btn');
    if (btn) {
      const id = btn.dataset.id;
      try {
        const item = JSON.parse(btn.dataset.item.replace(/&#39;/g, "'"));
        sessionStorage.setItem(`cv_item_${id}`, JSON.stringify(item));
      } catch {}
    }
  });

  const slides = wrapper.querySelectorAll('.hero-slide');
  const dots = wrapper.querySelectorAll('.hero-dot');

  function goToSlide(index) {
    slides[currentIndex].classList.remove('active');
    dots[currentIndex].classList.remove('active');
    currentIndex = (index + heroMovies.length) % heroMovies.length;
    slides[currentIndex].classList.add('active');
    dots[currentIndex].classList.add('active');
    resetAutoPlay();
  }

  wrapper.querySelector('#hero-prev').addEventListener('click', () => goToSlide(currentIndex - 1));
  wrapper.querySelector('#hero-next').addEventListener('click', () => goToSlide(currentIndex + 1));

  // Keyboard navigation
  wrapper.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') goToSlide(currentIndex - 1);
    if (e.key === 'ArrowRight') goToSlide(currentIndex + 1);
  });

  // Auto-play every 6 seconds
  function resetAutoPlay() {
    clearInterval(autoPlayTimer);
    autoPlayTimer = setInterval(() => goToSlide(currentIndex + 1), 6000);
  }
  resetAutoPlay();

  // Pause on hover
  wrapper.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
  wrapper.addEventListener('mouseleave', resetAutoPlay);

  wrapper._cleanup = () => clearInterval(autoPlayTimer);
  return wrapper;
}

export async function renderHome(container) {
  // Skeleton loading state
  container.innerHTML = `
    <div class="hero-slider" style="min-height:80vh;background:var(--bg-surface)">
      <div class="skeleton" style="width:100%;height:80vh"></div>
    </div>
    <section class="section">
      <div class="section-header"><div class="skeleton-text" style="width:200px;height:22px"></div></div>
      <div class="content-row"><div class="content-row-scroll" id="skel-row-1"></div></div>
    </section>
    <section class="section">
      <div class="section-header"><div class="skeleton-text" style="width:180px;height:22px"></div></div>
      <div class="content-row"><div class="content-row-scroll" id="skel-row-2"></div></div>
    </section>
  `;
  // Fill skeleton rows
  ['skel-row-1', 'skel-row-2'].forEach(id => {
    const row = document.getElementById(id);
    if (row) row.appendChild(createSkeletonCards(8));
  });

  try {
    const [moviesData, tvData] = await Promise.all([
      fetchLatestMovies(1),
      fetchLatestTVShows(1),
    ]);

    const movies = moviesData.items.filter(m => m.poster_url && parseFloat(m.rating) > 0);
    const tvShows = tvData.items.filter(t => t.poster_url);

    container.innerHTML = '';

    // Hero slider — pick top popular movies with posters
    const heroPool = movies
      .filter(m => parseFloat(m.popularity) > 1 && m.poster_url)
      .sort((a, b) => parseFloat(b.popularity) - parseFloat(a.popularity))
      .slice(0, 8);

    if (heroPool.length > 0) {
      const slider = createHeroSlider(heroPool);
      container.appendChild(slider);
    }

    // Continue Watching Row (Local Storage)
    const history = getHistory();
    if (history && history.length > 0) {
      const historyRow = createContentRow('⏱️ Continue Watching', history.slice(0, 15), null);
      container.appendChild(historyRow);
    }

    // Content rows
    const trendingRow = createContentRow('🔥 Trending Movies', movies.slice(0, 20), '#/movies');
    container.appendChild(trendingRow);

    const tvRow = createContentRow('📺 Latest TV Shows', tvShows.slice(0, 20), '#/tv');
    container.appendChild(tvRow);

    fetchLatestMovies(2).then(data2 => {
      const newReleases = data2.items.filter(m => m.poster_url);
      const newRow = createContentRow('🆕 New Releases', newReleases.slice(0, 20), '#/movies');
      container.appendChild(newRow);
    }).catch(() => {});

    fetchLatestMovies(3).then(data3 => {
      const more = data3.items.filter(m => m.poster_url && parseFloat(m.rating) > 0);
      if (more.length > 0) {
        const moreRow = createContentRow('⭐ Top Rated', more.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating)).slice(0, 20), '#/movies');
        container.appendChild(moreRow);
      }
    }).catch(() => {});

  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h3>Failed to load content</h3><p>${err.message}</p></div>`;
  }
}
