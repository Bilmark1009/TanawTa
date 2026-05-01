const routes = [];
let currentCleanup = null;

export function addRoute(pattern, handler) {
  routes.push({ pattern, handler });
}

export function navigate(hash) {
  window.location.hash = hash;
}

function matchRoute(hash) {
  const path = hash.replace('#', '') || '/';
  for (const route of routes) {
    const params = matchPattern(route.pattern, path);
    if (params !== null) return { handler: route.handler, params };
  }
  return null;
}

function matchPattern(pattern, path) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = path.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

async function handleRouteChange() {
  const main = document.getElementById('main-content');
  if (currentCleanup) { currentCleanup(); currentCleanup = null; }

  const match = matchRoute(window.location.hash);
  if (match) {
    main.classList.add('page-exit');
    await new Promise(r => setTimeout(r, 150));
    main.innerHTML = '';
    main.classList.remove('page-exit');
    main.classList.add('page-enter');
    currentCleanup = await match.handler(main, match.params);
    requestAnimationFrame(() => {
      main.classList.remove('page-enter');
    });
  } else {
    navigate('#/');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function initRouter() {
  window.addEventListener('hashchange', handleRouteChange);
  if (!window.location.hash) window.location.hash = '#/';
  else handleRouteChange();
}
