import { addRoute, initRouter } from './router.js';
import { renderNavbar } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { initBackToTop } from './components/back-to-top.js';
import { renderHome } from './pages/home.js';
import { renderMovies } from './pages/movies.js';
import { renderTVShows } from './pages/tvshows.js';
import { renderWatch } from './pages/watch.js';
import { renderSearch } from './pages/search.js';

// Register routes
addRoute('/', (container) => renderHome(container));
addRoute('/movies', (container) => renderMovies(container));
addRoute('/tv', (container) => renderTVShows(container));
addRoute('/watch/:type/:id', (container, params) => renderWatch(container, params));
addRoute('/search/:q', (container, params) => renderSearch(container, params));

// Initialize
renderNavbar();
renderFooter();
initBackToTop();
initRouter();
