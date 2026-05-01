const VIDAPI_BASE = 'https://vidapi.ru';
const cache = new Map();

async function fetchWithCache(url, ttl = 300000) {
  if (cache.has(url)) {
    const { data, timestamp } = cache.get(url);
    if (Date.now() - timestamp < ttl) return data;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  cache.set(url, { data, timestamp: Date.now() });
  return data;
}

export async function fetchLatestMovies(page = 1) {
  return fetchWithCache(`${VIDAPI_BASE}/movies/latest/page-${page}.json`);
}

export async function fetchLatestTVShows(page = 1) {
  return fetchWithCache(`${VIDAPI_BASE}/tvshows/latest/page-${page}.json`);
}

export async function fetchLatestEpisodes(page = 1) {
  return fetchWithCache(`${VIDAPI_BASE}/episodes/latest/page-${page}.json`);
}

export function getMovieEmbedUrl(id) {
  return `https://vaplayer.ru/embed/movie/${id}`;
}

export function getTVEmbedUrl(id, season, episode) {
  return `https://vaplayer.ru/embed/tv/${id}/${season}/${episode}`;
}

// Cinemeta API — free metadata (synopsis, cast, runtime, etc.)
const CINEMETA_BASE = 'https://v3-cinemeta.strem.io/meta';

export async function fetchMovieDetails(imdbId) {
  if (!imdbId || !imdbId.startsWith('tt')) return null;
  try {
    const data = await fetchWithCache(`${CINEMETA_BASE}/movie/${imdbId}.json`, 600000);
    return data?.meta || null;
  } catch { return null; }
}

export async function fetchTVDetails(imdbId) {
  if (!imdbId || !imdbId.startsWith('tt')) return null;
  try {
    const data = await fetchWithCache(`${CINEMETA_BASE}/series/${imdbId}.json`, 600000);
    return data?.meta || null;
  } catch { return null; }
}

// Cinemeta Search
const CINEMETA_CATALOG = 'https://v3-cinemeta.strem.io/catalog';

export async function searchMovies(query) {
  if (!query || query.trim().length < 2) return [];
  try {
    const data = await fetchWithCache(
      `${CINEMETA_CATALOG}/movie/top/search=${encodeURIComponent(query.trim())}.json`,
      120000
    );
    return data?.metas || [];
  } catch { return []; }
}

export async function searchTVShows(query) {
  if (!query || query.trim().length < 2) return [];
  try {
    const data = await fetchWithCache(
      `${CINEMETA_CATALOG}/series/top/search=${encodeURIComponent(query.trim())}.json`,
      120000
    );
    return data?.metas || [];
  } catch { return []; }
}

export async function fetchPopularMovies(pages = 3) {
  const all = [];
  for (let p = 1; p <= pages; p++) {
    const data = await fetchLatestMovies(p);
    all.push(...data.items);
  }
  return all
    .filter(m => parseFloat(m.rating) > 0 && m.poster_url)
    .sort((a, b) => parseFloat(b.popularity) - parseFloat(a.popularity));
}

export async function fetchPopularTVShows(pages = 3) {
  const all = [];
  for (let p = 1; p <= pages; p++) {
    const data = await fetchLatestTVShows(p);
    all.push(...data.items);
  }
  return all
    .filter(t => parseFloat(t.rating) > 0 && t.poster_url)
    .sort((a, b) => parseFloat(b.popularity) - parseFloat(a.popularity));
}
