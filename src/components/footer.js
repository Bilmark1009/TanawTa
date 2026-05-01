export function renderFooter() {
  const footer = document.getElementById('site-footer');
  footer.innerHTML = `
    <div class="footer">
      <div class="footer-inner">
        <div class="footer-top">
          <div class="footer-brand">
            <div class="brand-name" style="display:flex;align-items:center;gap:8px;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <polygon points="10 9 15 12 10 15 10 9" fill="var(--accent)" stroke="none" />
              </svg>
              <span>TanawTa</span>
            </div>
            <p>Your ultimate destination for streaming movies and TV shows. Browse thousands of titles and watch instantly.</p>
          </div>
          <div class="footer-links">
            <h4>Browse</h4>
            <a href="#/">Home</a>
            <a href="#/movies">Movies</a>
            <a href="#/tv">TV Shows</a>
          </div>
          <div class="footer-links">
            <h4>Genres</h4>
            <a href="#/movies">Action</a>
            <a href="#/movies">Drama</a>
            <a href="#/movies">Comedy</a>
            <a href="#/movies">Horror</a>
          </div>
        </div>
        <div class="footer-bottom">
          <p>&copy; ${new Date().getFullYear()} TanawTa. All rights reserved. TanawTa does not host any content.</p>
        </div>
      </div>
    </div>
  `;
}
