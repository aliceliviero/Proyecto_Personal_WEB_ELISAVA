const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = __dirname;
const envPath = path.join(root, '.env');
if (fs.existsSync(envPath)) {
  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.indexOf('=');
    if (separator < 1) continue;
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (!process.env[key]) process.env[key] = value;
  }
}

const port = Number(process.env.PORT || 8765);
const host = process.env.HOST || '127.0.0.1';
const mimeTypes = {
  '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp'
};
let cachedToken = '';
let tokenExpiresAt = 0;
const liveReloadClients = new Set();
const pinStorePath = path.join(root, '.pin-store.json');

function pinOwner(request, response, create = false) {
  const token = (request.headers.cookie || '').split(';').map((part) => part.trim())
    .find((part) => part.startsWith('echoes_owner='))?.slice('echoes_owner='.length);
  if (token && /^[a-f0-9]{64}$/.test(token)) return crypto.createHash('sha256').update(token).digest('hex');
  if (!create) return null;
  const fresh = crypto.randomBytes(32).toString('hex');
  response.setHeader('Set-Cookie', `echoes_owner=${fresh}; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000${request.socket.encrypted ? '; Secure' : ''}`);
  return crypto.createHash('sha256').update(fresh).digest('hex');
}

function readPins() {
  try { return JSON.parse(fs.readFileSync(pinStorePath, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}

function visiblePin(record, owner) {
  const { ownerId, ...pin } = record;
  return { ...pin, isOwner: ownerId === owner };
}

async function handlePins(request, response) {
  if (request.headers['sec-fetch-site'] === 'cross-site') {
    sendJson(response, 403, { error: 'Forbidden' });
    return;
  }
  if (request.method === 'GET') {
    const owner = pinOwner(request, response, true);
    const pins = readPins().filter((pin) => pin.visibility === 'public' || pin.ownerId === owner);
    sendJson(response, 200, { pins: pins.map((pin) => visiblePin(pin, owner)) });
    return;
  }
  const owner = pinOwner(request, response);
  let originMatches = true;
  if (request.headers.origin) {
    try { originMatches = new URL(request.headers.origin).host === request.headers.host; }
    catch (_) { originMatches = false; }
  }
  if (request.method !== 'POST' || !owner || !originMatches || !request.headers['content-type']?.startsWith('application/json')) {
    sendJson(response, 403, { error: 'Forbidden' });
    return;
  }
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > 2_000_000) { sendJson(response, 413, { error: 'Photo too large' }); return; }
  }
  let input;
  try { input = JSON.parse(body); } catch (_) { sendJson(response, 400, { error: 'Invalid pin' }); return; }
  const textFields = { city: 100, cityId: 160, cityRegion: 120, cityCountry: 100, mood: 20, place: 120, song: 80, artist: 60, note: 180, musicType: 10, album: 120, spotifyId: 80, spotifyType: 20, spotifyUrl: 300, previewUrl: 300, coverImage: 500, letter: 2, a: 20, b: 20 };
  const pin = {};
  for (const [key, limit] of Object.entries(textFields)) pin[key] = typeof input[key] === 'string' ? input[key].slice(0, limit) : '';
  for (const key of ['cityLat', 'cityLon', 'placeLat', 'placeLon', 'x', 'y']) pin[key] = Number.isFinite(input[key]) ? input[key] : null;
  if (!['public', 'private'].includes(input.visibility) || !pin.city || !pin.place || !pin.song || !pin.artist || !pin.note ||
      !['happy', 'excited', 'calm', 'inspired', 'loved', 'sad', 'lonely', 'stressed', 'angry', 'tired'].includes(pin.mood) ||
      typeof input.photo !== 'string' || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(input.photo)) {
    sendJson(response, 400, { error: 'Invalid pin' });
    return;
  }
  Object.assign(pin, { id: crypto.randomUUID(), createdAt: new Date().toISOString(), visibility: input.visibility, photo: input.photo, ownerId: owner });
  const pins = readPins();
  pins.push(pin);
  const temporary = `${pinStorePath}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(pins), { mode: 0o600 });
  fs.renameSync(temporary, pinStorePath);
  sendJson(response, 201, { pin: visiblePin(pin, owner) });
}

function sendReloadClient(response) {
  response.writeHead(200, {
    'content-type': 'text/event-stream; charset=utf-8',
    'cache-control': 'no-cache, no-transform',
    connection: 'keep-alive'
  });
  response.write('retry: 1200\n\n');
  liveReloadClients.add(response);
  const heartbeat = setInterval(() => response.write(': keep-alive\n\n'), 20_000);
  response.on('close', () => {
    clearInterval(heartbeat);
    liveReloadClients.delete(response);
  });
}

function notifyBrowsersOfChange() {
  for (const response of liveReloadClients) response.write('event: reload\ndata: update\n\n');
}

function watchProjectFiles() {
  let reloadTimer;
  try {
    fs.watch(root, { recursive: true }, (_event, filename) => {
      const changed = String(filename || '');
      if ((changed && changed.startsWith('.')) || changed.includes('node_modules')) return;
      clearTimeout(reloadTimer);
      reloadTimer = setTimeout(notifyBrowsersOfChange, 180);
    });
  } catch (error) {
    console.warn('Automatic browser refresh could not start:', error.message);
  }
}

function sendJson(response, status, payload) {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  response.end(JSON.stringify(payload));
}

async function getSpotifyToken() {
  if (cachedToken && Date.now() < tokenExpiresAt - 30_000) return cachedToken;
  const credentials = `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`;
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      authorization: `Basic ${Buffer.from(credentials).toString('base64')}`,
      'content-type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({ grant_type: 'client_credentials' }),
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) throw new Error('spotify-auth-failed');
  const payload = await response.json();
  cachedToken = payload.access_token;
  tokenExpiresAt = Date.now() + (Number(payload.expires_in) || 3600) * 1000;
  return cachedToken;
}

function normalizeSpotifyResults(payload, types) {
  const results = [];
  const addItems = (type, items) => {
    for (const item of items || []) {
      if (!item?.id || !item.name) continue;
      const artists = type === 'artist' ? item.name : (item.artists || []).map((artist) => artist.name).join(', ');
      results.push({
        id: item.id,
        type,
        name: item.name,
        artists,
        album: type === 'track' ? (item.album?.name || '') : (type === 'album' ? item.name : ''),
        image: (type === 'track' ? item.album?.images : item.images)?.[0]?.url || '',
        previewUrl: type === 'track' ? (item.preview_url || '') : '',
        spotifyUrl: item.external_urls?.spotify || '',
        spotifyUri: item.uri || ''
      });
    }
  };
  for (const type of types) addItems(type, payload[`${type}s`]?.items);
  return results;
}

async function searchSpotify(url, response) {
  if (!process.env.SPOTIFY_CLIENT_ID || !process.env.SPOTIFY_CLIENT_SECRET) {
    sendJson(response, 503, { error: 'spotify-not-configured' });
    return;
  }
  const query = (url.searchParams.get('q') || '').trim().slice(0, 100);
  const allowedTypes = new Set(['track', 'album', 'artist']);
  const types = [...new Set((url.searchParams.get('type') || 'track').split(',').filter((type) => allowedTypes.has(type)))];
  const limit = Math.max(1, Math.min(5, Number(url.searchParams.get('limit')) || 4));
  if (query.length < 2 || !types.length) {
    sendJson(response, 200, { results: [] });
    return;
  }
  try {
    const token = await getSpotifyToken();
    const searchUrl = new URL('https://api.spotify.com/v1/search');
    searchUrl.searchParams.set('q', query);
    searchUrl.searchParams.set('type', types.join(','));
    searchUrl.searchParams.set('limit', String(limit));
    const spotifyResponse = await fetch(searchUrl, {
      headers: { authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000)
    });
    if (spotifyResponse.status === 401) {
      cachedToken = '';
      tokenExpiresAt = 0;
    }
    if (!spotifyResponse.ok) {
      sendJson(response, spotifyResponse.status === 429 ? 429 : 502, { error: 'spotify-search-failed' });
      return;
    }
    const payload = await spotifyResponse.json();
    sendJson(response, 200, { results: normalizeSpotifyResults(payload, types) });
  } catch (_) {
    sendJson(response, 502, { error: 'spotify-search-unavailable' });
  }
}

async function searchPlaces(url, response) {
  const query = (url.searchParams.get('q') || '').trim().slice(0, 120);
  if (query.length < 2) {
    sendJson(response, 200, { results: [] });
    return;
  }
  try {
    const searchUrl = new URL('https://photon.komoot.io/api/');
    searchUrl.searchParams.set('q', query);
    searchUrl.searchParams.set('limit', '5');
    const language = (url.searchParams.get('lang') || '').slice(0, 2).toLowerCase();
    if (/^[a-z]{2}$/.test(language)) searchUrl.searchParams.set('lang', language);
    const lat = Number(url.searchParams.get('lat'));
    const lon = Number(url.searchParams.get('lon'));
    if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      searchUrl.searchParams.set('lat', String(lat));
      searchUrl.searchParams.set('lon', String(lon));
      searchUrl.searchParams.set('zoom', '12');
      searchUrl.searchParams.set('location_bias_scale', '0.15');
    }
    const placesResponse = await fetch(searchUrl, {
      headers: { accept: 'application/json', 'user-agent': 'EchoesInTheCities/1.0 (place autocomplete)' },
      signal: AbortSignal.timeout(8_000)
    });
    if (!placesResponse.ok) {
      sendJson(response, 502, { error: 'place-search-failed' });
      return;
    }
    const payload = await placesResponse.json();
    const results = (payload.features || []).slice(0, 5).flatMap((feature) => {
      const properties = feature?.properties || {};
      const coordinates = feature?.geometry?.coordinates || [];
      const [longitude, latitude] = coordinates;
      if (!properties.name || !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) return [];
      const street = [properties.housenumber, properties.street].filter(Boolean).join(' ');
      const locality = properties.city || properties.locality || properties.district || properties.county || '';
      const details = [...new Set([street, locality, properties.state, properties.country].filter(Boolean))]
        .filter((part) => part.toLocaleLowerCase() !== properties.name.toLocaleLowerCase());
      const value = [...new Set([properties.name, locality, properties.state, properties.country].filter(Boolean))]
        .filter((part, index, parts) => parts.findIndex((candidate) => candidate.toLocaleLowerCase() === part.toLocaleLowerCase()) === index)
        .join(', ');
      return [{
        id: `${properties.osm_type || 'place'}-${properties.osm_id || value}`,
        name: properties.name,
        details: details.join(' · '),
        value,
        city: locality,
        country: properties.country || '',
        lat: Number(latitude),
        lon: Number(longitude)
      }];
    });
    sendJson(response, 200, { results });
  } catch (_) {
    sendJson(response, 502, { error: 'place-search-unavailable' });
  }
}

async function searchCities(url, response) {
  const query = (url.searchParams.get('q') || '').trim().slice(0, 100);
  if (query.length < 2) {
    sendJson(response, 200, { results: [] });
    return;
  }
  try {
    const searchUrl = new URL('https://photon.komoot.io/api/');
    searchUrl.searchParams.set('q', query);
    searchUrl.searchParams.set('limit', '8');
    searchUrl.searchParams.append('layer', 'city');
    searchUrl.searchParams.append('layer', 'locality');
    const language = (url.searchParams.get('lang') || '').slice(0, 2).toLowerCase();
    if (/^[a-z]{2}$/.test(language)) searchUrl.searchParams.set('lang', language);
    const citiesResponse = await fetch(searchUrl, {
      headers: { accept: 'application/json', 'user-agent': 'EchoesInTheCities/1.0 (city autocomplete)' },
      signal: AbortSignal.timeout(8_000)
    });
    if (!citiesResponse.ok) {
      sendJson(response, 502, { error: 'city-search-failed' });
      return;
    }
    const payload = await citiesResponse.json();
    const results = (payload.features || []).flatMap((feature) => {
      const properties = feature?.properties || {};
      const [lon, lat] = feature?.geometry?.coordinates || [];
      if (!properties.name || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon))) return [];
      const region = properties.state || properties.county || properties.district || '';
      const country = properties.country || '';
      const details = [region, country].filter(Boolean).join(' · ');
      return [{
        id: `${properties.osm_type || 'city'}-${properties.osm_id || `${properties.name}-${country}`}`,
        name: properties.name,
        region,
        country,
        details,
        lat: Number(lat),
        lon: Number(lon)
      }];
    });
    sendJson(response, 200, { results });
  } catch (_) {
    sendJson(response, 502, { error: 'city-search-unavailable' });
  }
}

function serveFile(url, response) {
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch (_) { pathname = '/'; }
  if (pathname === '/') pathname = '/index.html';
  const filePath = path.resolve(root, `.${pathname}`);
  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403);
    response.end('Forbidden');
    return;
  }
  if (pathname.split('/').some((part) => part.startsWith('.'))) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }
  fs.stat(filePath, (statError, stat) => {
    const target = !statError && stat.isDirectory() ? path.join(filePath, 'index.html') : filePath;
    fs.readFile(target, (error, content) => {
      if (error) {
        response.writeHead(404);
        response.end('Not found');
        return;
      }
      const isHtml = path.extname(target).toLowerCase() === '.html';
      const body = isHtml
        ? content.toString('utf8').replace('</body>', '<script src="/__live-reload.js"></script></body>')
        : content;
      response.writeHead(200, {
        'content-type': mimeTypes[path.extname(target).toLowerCase()] || 'application/octet-stream',
        'cache-control': 'no-cache'
      });
      response.end(body);
    });
  });
}

const server = http.createServer((request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || `${host}:${port}`}`);
  if (url.pathname === '/api/pins') {
    handlePins(request, response).catch(() => {
      if (!response.headersSent) sendJson(response, 500, { error: 'Could not save or load pins' });
      else response.end();
    });
    return;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { allow: 'GET, HEAD' });
    response.end();
    return;
  }
  if (url.pathname === '/api/spotify-search') {
    searchSpotify(url, response);
    return;
  }
  if (url.pathname === '/api/place-search') {
    searchPlaces(url, response);
    return;
  }
  if (url.pathname === '/api/city-search') {
    searchCities(url, response);
    return;
  }
  if (url.pathname === '/__events') {
    sendReloadClient(response);
    return;
  }
  if (url.pathname === '/__live-reload.js') {
    response.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' });
    response.end("const events = new EventSource('/__events'); events.addEventListener('reload', () => location.reload());");
    return;
  }
  serveFile(url, response);
});

server.listen(port, host, () => {
  console.log(`Echoes preview ready at http://${host}:${port}`);
  watchProjectFiles();
});
