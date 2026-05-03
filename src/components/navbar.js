import { navigate } from '../router.js';

export function renderNavbar() {
  const nav = document.getElementById('navbar');
  nav.innerHTML = `
    <div class="navbar">
      <div class="navbar-inner">
        <a href="#/" class="navbar-brand">
          <div class="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <polygon points="10 9 15 12 10 15 10 9" fill="white" stroke="none" />
            </svg>
          </div>
          <span>TanawTa</span>
        </a>
        <div class="navbar-links" id="nav-links">
          <a href="#/" data-route="/">Home</a>
          <a href="#/movies" data-route="/movies">Movies</a>
          <a href="#/tv" data-route="/tv">TV Shows</a>
        </div>
        <form class="navbar-search" id="navbar-search">
          <div class="search-input-wrapper">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" class="search-input" id="nav-search-input" placeholder="Search..." autocomplete="off" />
          </div>
          <button type="button" class="search-close-mobile" id="search-close-mobile">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </form>
        <div class="navbar-right-group">
          <button class="mobile-search-btn" id="mobile-search-btn" aria-label="Search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </button>
          <button class="mobile-toggle" id="mobile-toggle" aria-label="Toggle menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>
      </div>
    </div>
  `;

  // Mobile toggle
  const toggle = document.getElementById('mobile-toggle');
  const links = document.getElementById('nav-links');
  toggle.addEventListener('click', () => links.classList.toggle('open'));

  // Mobile search toggle
  const mobileSearchBtn = document.getElementById('mobile-search-btn');
  const searchForm = document.getElementById('navbar-search');
  const searchCloseMobile = document.getElementById('search-close-mobile');
  const searchInput = document.getElementById('nav-search-input');

  mobileSearchBtn.addEventListener('click', () => {
    searchForm.classList.add('mobile-active');
    searchInput.focus();
  });
  searchCloseMobile.addEventListener('click', () => {
    searchForm.classList.remove('mobile-active');
  });

  // Active link highlight
  function updateActive() {
    const hash = window.location.hash.replace('#', '') || '/';
    links.querySelectorAll('a').forEach(a => {
      const route = a.dataset.route;
      a.classList.toggle('active', hash === route || (route !== '/' && hash.startsWith(route)));
    });
    links.classList.remove('open');
  }
  window.addEventListener('hashchange', updateActive);
  updateActive();

  // Search submission
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query.length >= 2) {
      window.location.hash = `#/search/${encodeURIComponent(query)}`;
      searchInput.blur();
      searchForm.classList.remove('mobile-active');
    }
  });

  // Clear input when navigating away from search
  window.addEventListener('hashchange', () => {
    if (!window.location.hash.startsWith('#/search')) {
      searchInput.value = '';
    }
  });

  // Scroll effect
  window.addEventListener('scroll', () => {
    nav.querySelector('.navbar').classList.toggle('scrolled', window.scrollY > 50);
  });
}
