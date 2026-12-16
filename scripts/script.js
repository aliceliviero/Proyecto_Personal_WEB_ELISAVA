window.EchoesPinsReady.then(() => {
const { emotionColors, cities, memories } = window.EchoesData;
const normalizeCityName = (value) => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase();
const cityKey = (city) => city.id || `known:${normalizeCityName(city.name)}:${normalizeCityName(city.country || '')}`;
let userMemories = [];
let globeFilter = 'all';
let selectedCitySuggestion = null;
let citySearchRequest = null;
let citySearchTimer = 0;
try {
  userMemories = JSON.parse(window.localStorage.getItem('echoes-user-memories') || '[]');
  if (!Array.isArray(userMemories)) userMemories = [];
} catch (_) {
  userMemories = [];
}
const sharedMemories = window.EchoesSharedPins.filter((memory) => !memory.isOwner);
userMemories.push(...window.EchoesSharedPins.filter((memory) => memory.isOwner));

[...userMemories, ...sharedMemories].forEach((memory) => {
  if (!memory.city || cities.some((city) => memory.cityId ? cityKey(city) === memory.cityId : normalizeCityName(city.name) === normalizeCityName(memory.city))) return;
  cities.push({
    id: memory.cityId || `saved:${normalizeCityName(memory.city)}`,
    name: memory.city,
    region: memory.cityRegion || memory.cityCountry || 'Added by you',
    country: memory.cityCountry || '',
    lat: Number.isFinite(memory.cityLat) ? memory.cityLat : null,
    lon: Number.isFinite(memory.cityLon) ? memory.cityLon : null,
    color: memory.a || emotionColors.loved
  });
});

function memoriesForCity(cityOrName) {
  const city = typeof cityOrName === 'string' ? null : cityOrName;
  const cityName = city ? city.name : cityOrName;
  const identity = city ? cityKey(city) : null;
  const saved = [...userMemories, ...sharedMemories].filter((memory) => identity && memory.cityId
    ? memory.cityId === identity
    : normalizeCityName(memory.city) === normalizeCityName(cityName));
  return [...memories.filter((memory) => normalizeCityName(memory.city) === normalizeCityName(cityName)), ...saved];
}

const canvas = document.querySelector('#globe');
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let radius = 0;
let globeZoom = 1;
let baseYaw = -.14;
let yawOffset = 0;
let pitch = -.08;
let targetYawOffset = 0;
let targetPitch = -.08;
let pointerInside = false;
let lastClientX = null;
let lastClientY = null;
let projectedCities = [];
let hoveredCity = null;
let animationFrame;
let lastAnimationTime = 0;
let lastPointerMoveAt = 0;
let lastWheelAt = 0;
let currentCity = null;
let currentMemory = null;
let selectedPhotoFile = null;
let selectedSpotifyMusic = null;
let selectedPlaceSuggestion = null;
let spotifyIframeApiPromise = null;
let spotifyEmbedController = null;
let spotifyEmbedMemoryId = null;
let spotifyIsPlaying = false;
let savedCities = new Set();
let savedPins = new Set();
try {
  savedCities = new Set(JSON.parse(window.localStorage.getItem('echoes-favourite-cities') || '[]'));
} catch (_) {
  savedCities = new Set();
}
try {
  savedPins = new Set(JSON.parse(window.localStorage.getItem('echoes-favourite-pins') || '[]'));
} catch (_) {
  savedPins = new Set();
}
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const MIN_GLOBE_ZOOM = 1;
const MAX_GLOBE_ZOOM = 2.4;
let cityMap = null;
let cityMapResizeObserver = null;
let cityMapMarkers = [];

function personalMemories() {
  return [...memories.filter((memory) => memory.owner === 'alice' || String(memory.id || '').startsWith('alice-bcn-')), ...userMemories];
}

function cityHasPersonalPins(city) {
  return personalMemories().some((memory) => memory.cityId && city.id
    ? memory.cityId === cityKey(city)
    : normalizeCityName(memory.city) === normalizeCityName(city.name));
}

const myJourneyCityOrder = ['Barcelona', 'Torino', 'Sassuolo', 'Venezia', 'Madrid', 'London', 'Rome', 'Milan', 'Zaragoza', 'Naples'];
const presentationCities = [
  { name: 'Milan', region: 'Lombardy · Italy', country: 'Italy', lat: 45.4642, lon: 9.19, color: emotionColors.loved },
  { name: 'Zaragoza', region: 'Aragon · Spain', country: 'Spain', lat: 41.6488, lon: -0.8891, color: emotionColors.calm },
  { name: 'Naples', region: 'Campania · Italy', country: 'Italy', lat: 40.8518, lon: 14.2681, color: emotionColors.excited }
];

function visibleGlobeCities() {
  if (globeFilter !== 'mine') return cities;
  const allCities = [...cities, ...presentationCities];
  const cityByName = new Map(allCities.map((city) => [normalizeCityName(city.name), city]));
  const visible = [];
  const included = new Set();
  const addCity = (city) => {
    if (!city) return;
    const key = normalizeCityName(city.name);
    if (included.has(key)) return;
    included.add(key);
    visible.push(city);
  };
  myJourneyCityOrder.forEach((name) => addCity(cityByName.get(normalizeCityName(name))));
  allCities.filter(cityHasPersonalPins).forEach(addCity);
  return visible;
}

function canOpenGlobeCity(city) {
  return Boolean(city) && (globeFilter !== 'mine' || normalizeCityName(city.name) === 'barcelona');
}

function fitGlobe() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = rect.width;
  height = rect.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  radius = Math.min(width, height) * .445;
}

function project(lat, lon, yaw, tilt) {
  const phi = lat * Math.PI / 180;
  const lambda = lon * Math.PI / 180 + yaw;
  const cosPhi = Math.cos(phi);
  const x = cosPhi * Math.sin(lambda);
  const y = Math.sin(phi);
  const z = cosPhi * Math.cos(lambda);
  const tiltedY = y * Math.cos(tilt) - z * Math.sin(tilt);
  const tiltedZ = y * Math.sin(tilt) + z * Math.cos(tilt);
  return { x: width * .5 + radius * globeZoom * x, y: height * .5 - radius * globeZoom * tiltedY, z: tiltedZ };
}

function drawGlobeLine(points, opacity, weight = 1) {
  ctx.beginPath();
  let penDown = false;
  for (const point of points) {
    if (point.z > -.025) {
      if (!penDown) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
      penDown = true;
    } else {
      penDown = false;
    }
  }
  ctx.strokeStyle = `rgba(243, 244, 246, ${opacity})`;
  ctx.lineWidth = weight;
  ctx.stroke();
}

function renderGlobe(timestamp = performance.now()) {
  if (!width || !height) return;
  const elapsed = lastAnimationTime ? Math.min(timestamp - lastAnimationTime, 40) : 16;
  lastAnimationTime = timestamp;
  ctx.clearRect(0, 0, width, height);
  const centerX = width * .5;
  const centerY = height * .5;
  const yaw = baseYaw + yawOffset;

  const globeFill = ctx.createRadialGradient(centerX - radius * .26, centerY - radius * .3, radius * .06, centerX, centerY, radius * 1.15);
  globeFill.addColorStop(0, '#171a20');
  globeFill.addColorStop(.78, '#101319');
  globeFill.addColorStop(1, 'rgba(15,17,21,.1)');
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fillStyle = globeFill;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.clip();

  for (let lat = -80; lat <= 80; lat += 20) {
    const line = [];
    for (let lon = -180; lon <= 180; lon += 4) line.push(project(lat, lon, yaw, pitch));
    drawGlobeLine(line, lat === 0 ? .35 : .19, lat === 0 ? 1.1 : .7);
  }
  for (let lon = -180; lon < 180; lon += 20) {
    const line = [];
    for (let lat = -88; lat <= 88; lat += 4) line.push(project(lat, lon, yaw, pitch));
    drawGlobeLine(line, lon === 0 ? .34 : .2, lon === 0 ? 1.1 : .7);
  }

  const cityDots = [];
  projectedCities = [];
  for (const city of visibleGlobeCities()) {
    if (!Number.isFinite(city.lat) || !Number.isFinite(city.lon)) continue;
    const point = project(city.lat, city.lon, yaw, pitch);
    if (point.z <= .015) continue;
    cityDots.push({ city, point });
    const label = city.name;
    ctx.font = `${city.name === 'Barcelona' ? 600 : 500} ${city.name === 'Barcelona' || city.name === 'Torino' || city.name === 'Venezia' || city.name === 'Paris' ? 12 : 10}px Helvetica, Arial, sans-serif`;
    const labelWidth = ctx.measureText(label).width;
    const offset = labelOffsets[city.name] || [10, -9];
    const labelX = point.x + offset[0];
    const labelY = point.y + offset[1];
    projectedCities.push({ city, point, labelX, labelY, labelWidth, offset });
  }

  for (const { city, point } of cityDots) {
    const pulse = reducedMotion ? .72 : .5 + .5 * Math.sin(timestamp * .0032 + city.lat * .17 + city.lon * .035);
    const haloRadius = (city.name === 'Barcelona' ? 20 : 14) * (.78 + pulse * .42);
    const aura = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, haloRadius);
    aura.addColorStop(0, `${city.color}${Math.round(112 + pulse * 112).toString(16).padStart(2, '0')}`);
    aura.addColorStop(.32, `${city.color}${Math.round(48 + pulse * 70).toString(16).padStart(2, '0')}`);
    aura.addColorStop(1, `${city.color}00`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(point.x, point.y, haloRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(point.x, point.y, (city.name === 'Barcelona' ? 2.8 : 2.1) * (.88 + pulse * .2), 0, Math.PI * 2);
    ctx.fillStyle = city.color;
    ctx.fill();
  }

  for (const entry of projectedCities) {
    const { city, point, labelX, labelY } = entry;
    const labelAlpha = Math.min(.95, .46 + point.z * .52);
    ctx.font = `${['Barcelona', 'Torino', 'Venezia', 'Paris', 'Sassuolo'].includes(city.name) ? 600 : 400} ${['Barcelona', 'Torino', 'Venezia', 'Paris', 'Sassuolo'].includes(city.name) ? 12 : 10}px Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(15,17,21,.88)';
    ctx.strokeText(city.name, labelX, labelY);
    ctx.fillStyle = `rgba(243,244,246,${labelAlpha})`;
    ctx.fillText(city.name, labelX, labelY);
    entry.labelWidth = ctx.measureText(city.name).width;
  }
  ctx.restore();

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(243,244,246,.38)';
  ctx.lineWidth = 1;
  ctx.stroke();

  if (!reducedMotion && !pointerInside) baseYaw += .000014 * elapsed;
  if (pointerInside && lastPointerMoveAt && timestamp - lastPointerMoveAt > 105) {
    targetYawOffset = yawOffset;
    targetPitch = pitch;
  }
  const hit = cityAtPointer(lastPointerX, lastPointerY);
  hoveredCity = hit;
  if (pointerInside && hit && timestamp - lastWheelAt > 180) {
    targetYawOffset = yawOffset;
    targetPitch = pitch;
  }
  const easing = 1 - Math.exp(-elapsed / 58);
  yawOffset += (targetYawOffset - yawOffset) * easing;
  pitch += (targetPitch - pitch) * easing;
  canvas.style.cursor = canOpenGlobeCity(hit) ? 'pointer' : 'default';
  animationFrame = window.requestAnimationFrame(renderGlobe);
}

const labelOffsets = {
  Barcelona: [-82, -4], Torino: [-56, -28], Sassuolo: [20, 2], Venezia: [23, -18], Paris: [-5, -24],
  Madrid: [-54, 29], Rome: [19, 25], Lisbon: [-48, 1], London: [-29, -39], Berlin: [12, -23],
  Milan: [14, -34], Zaragoza: [-73, 7], Naples: [17, 44],
  Amsterdam: [11, 13], Copenhagen: [12, -14], 'New York': [-58, -16], 'Los Angeles': [-73, 12],
  'Mexico City': [-69, 16], 'São Paulo': [12, 8], 'Buenos Aires': [-75, 17], 'Cape Town': [12, 13],
  Nairobi: [12, 12], Cairo: [12, -6], Istanbul: [13, -17], Mumbai: [12, -10], Delhi: [12, -16],
  Bangkok: [12, 15], Singapore: [12, 14], Seoul: [12, -12], Tokyo: [12, -19], Shanghai: [12, 12],
  Sydney: [12, 14], 'Reykjavík': [12, -12], Athens: [12, 15], Dubai: [12, 12], Auckland: [12, 12],
  'Washington, D.C.': [-89, 14], Ottawa: [-42, -22], Brasília: [12, -12], Ankara: [14, 8], Beijing: [14, -14],
  Canberra: [12, -12], 'Abu Dhabi': [14, 13], Wellington: [12, 13], Pretoria: [12, 14], Stockholm: [12, -18],
  Warsaw: [12, 12], Vienna: [-37, -19], Prague: [-43, 13], Brussels: [-49, -18], Helsinki: [12, -18]
};

let lastPointerX = -1000;
let lastPointerY = -1000;

function cityAtPointer(x, y) {
  let closestLabel = null;
  let closestLabelDistance = Infinity;
  for (const entry of projectedCities) {
    const { point, labelX, labelY, labelWidth } = entry;
    const withinLabel = x >= labelX - 7 && x <= labelX + labelWidth + 10 && y >= labelY - 13 && y <= labelY + 13;
    if (!withinLabel) continue;
    const distance = Math.hypot(x - (labelX + labelWidth / 2), y - labelY);
    if (distance < closestLabelDistance) {
      closestLabel = entry.city;
      closestLabelDistance = distance;
    }
  }
  if (closestLabel) return closestLabel;
  let closestDot = null;
  let closestDotDistance = 23;
  for (const entry of projectedCities) {
    const distance = Math.hypot(entry.point.x - x, entry.point.y - y);
    if (distance < closestDotDistance) {
      closestDot = entry.city;
      closestDotDistance = distance;
    }
  }
  return closestDot;
}

function bindCityMapNavigation() {
  const MapLibre = window.EchoesMapLibre;
  if (!MapLibre || cityMap) return;
  const mapArt = document.querySelector('#city-map-art');
  cityMap = new MapLibre.Map({
    container: mapArt,
    style: 'https://tiles.openfreemap.org/styles/dark',
    center: [2.17, 41.39],
    zoom: 13,
    minZoom: 1,
    maxZoom: 19,
    attributionControl: false,
    scrollZoom: false,
    dragRotate: false,
    touchPitch: false,
    pitchWithRotate: false,
    cooperativeGestures: true
  });
  cityMap.touchZoomRotate.disableRotation();
  cityMap.addControl(new MapLibre.NavigationControl({ showCompass: false }), 'top-left');
  cityMap.addControl(new MapLibre.ScaleControl({ maxWidth: 90, unit: 'metric' }), 'bottom-left');
  cityMap.addControl(new MapLibre.AttributionControl({ compact: false }), 'bottom-right');
  if ('ResizeObserver' in window) {
    cityMapResizeObserver = new ResizeObserver(() => cityMap.resize());
    cityMapResizeObserver.observe(mapArt);
  }
  mapArt.addEventListener('wheel', (event) => {
    if (document.querySelector('#city-map-view').hidden) return;
    event.preventDefault();
    const bounds = mapArt.getBoundingClientRect();
    const wheelUnit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1;
    if (event.ctrlKey || event.metaKey) {
      const zoom = cityMap.getZoom() - event.deltaY * wheelUnit * .002;
      cityMap.zoomTo(zoom, { around: [event.clientX - bounds.left, event.clientY - bounds.top], duration: 0 });
    } else {
      cityMap.panBy([event.deltaX * wheelUnit, event.deltaY * wheelUnit], { duration: 0 });
    }
  }, { passive: false });
  if (currentCity) openCityMap(currentCity);
}

function openCityMap(city) {
  clearMemorySpotifyPlayer();
  currentMemory = null;
  pointerInside = false;
  lastClientX = null;
  lastClientY = null;
  lastPointerX = -1000;
  lastPointerY = -1000;
  currentCity = city;
  const mapView = document.querySelector('#city-map-view');
  const cityMemories = memoriesForCity(city);
  const hasMemories = cityMemories.length > 0;
  mapView.hidden = false;
  mapView.setAttribute('aria-hidden', 'false');
  document.body.classList.add('map-open');
  document.querySelector('#map-city-title').textContent = city.name;
  document.querySelector('#map-city-region').textContent = (city.region || city.country || 'ADDED BY YOU').toUpperCase();
  document.querySelector('#map-city-subtitle').textContent = hasMemories ? `${cityMemories.length} ${cityMemories.length === 1 ? 'moment' : 'moments'}, gathered in one city.` : `A map of ${city.name} and the places around it.`;
  const mapArt = document.querySelector('#city-map-art');
  mapArt.setAttribute('aria-label', `Map of ${city.name}. Use two fingers to move the map and pinch to zoom.`);
  document.querySelector('#memory-card').hidden = true;
  document.querySelector('#memory-city').textContent = city.name;
  renderMemoryMarkers(city);
  const centerLat = Number.isFinite(city.lat) ? city.lat : cityMemories.find((memory) => Number.isFinite(memory.placeLat))?.placeLat ?? 41.39;
  const centerLon = Number.isFinite(city.lon) ? city.lon : cityMemories.find((memory) => Number.isFinite(memory.placeLon))?.placeLon ?? 2.17;
  if (cityMap) requestAnimationFrame(() => {
    cityMap.resize();
    cityMap.jumpTo({ center: [centerLon, centerLat], zoom: 13 });
  });
  const saveCityButton = document.querySelector('#save-city');
  const isSaved = savedCities.has(city.name);
  saveCityButton.setAttribute('aria-pressed', String(isSaved));
  saveCityButton.textContent = isSaved ? '♥ saved' : '♡ save city';
  document.querySelectorAll('.memory-marker').forEach((marker) => {
    marker.classList.remove('is-active');
    marker.setAttribute('aria-pressed', 'false');
  });
  document.querySelector('#save-city').focus({ preventScroll: true });
}

function renderMemoryMarkers(cityOrName = 'Barcelona') {
  if (!cityMap) return;
  cityMapMarkers.forEach((marker) => marker.remove());
  cityMapMarkers = [];
  [...memories, ...userMemories, ...sharedMemories].forEach((memory, index) => {
    const ownerCity = cities.find((item) => normalizeCityName(item.name) === normalizeCityName(memory.city));
    const centerLat = Number.isFinite(memory.cityLat) ? memory.cityLat : Number.isFinite(ownerCity?.lat) ? ownerCity.lat : 41.39;
    const centerLon = Number.isFinite(memory.cityLon) ? memory.cityLon : Number.isFinite(ownerCity?.lon) ? ownerCity.lon : 2.17;
    const x = Number.isFinite(memory.x) ? memory.x : 50;
    const y = Number.isFinite(memory.y) ? memory.y : 50;
    const lat = Number.isFinite(memory.placeLat) ? memory.placeLat : centerLat + ((50 - y) * .0007);
    const lon = Number.isFinite(memory.placeLon) ? memory.placeLon : centerLon + ((x - 50) * .0009) / Math.max(.35, Math.cos(centerLat * Math.PI / 180));
    const button = document.createElement('button');
    button.className = 'memory-marker';
    button.type = 'button';
    button.dataset.memoryId = memory.id || String(index);
    button.style.setProperty('--mood-color', emotionColors[memory.mood] || emotionColors.loved);
    button.style.setProperty('--marker-delay', `${index * -.22}s`);
    button.setAttribute('aria-label', `${memory.mood} memory at ${memory.place} · ${memory.city}`);
    button.setAttribute('aria-pressed', 'false');
    button.title = `${memory.mood} · ${memory.place} · ${memory.city}`;
    button.addEventListener('click', (event) => { event.stopPropagation(); showMemory(memory, button); });
    const markerElement = document.createElement('div');
    markerElement.className = 'memory-marker-position';
    markerElement.append(button);
    const mapMarker = new window.EchoesMapLibre.Marker({ element: markerElement, anchor: 'center' })
      .setLngLat([lon, lat])
      .addTo(cityMap);
    cityMapMarkers.push(mapMarker);
  });
}

function initializeCityMap() {
  bindCityMapNavigation();
}
if (window.EchoesMapLibre) initializeCityMap();
else window.addEventListener('echoes-maplibre-ready', initializeCityMap, { once: true });

function loadSpotifyIframeAPI() {
  if (window.EchoesSpotifyIframeAPI) return Promise.resolve(window.EchoesSpotifyIframeAPI);
  if (spotifyIframeApiPromise) return spotifyIframeApiPromise;
  spotifyIframeApiPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (api) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(api || null);
    };
    window.onSpotifyIframeApiReady = (api) => {
      window.EchoesSpotifyIframeAPI = api;
      finish(api);
    };
    const timeout = window.setTimeout(() => finish(null), 12000);
    const script = document.createElement('script');
    script.src = 'https://open.spotify.com/embed/iframe-api/v1';
    script.async = true;
    script.onerror = () => finish(null);
    document.head.append(script);
  });
  return spotifyIframeApiPromise;
}

function setMemoryPlayState(isPlaying, memory) {
  spotifyIsPlaying = isPlaying;
  const button = document.querySelector('#memory-play-button');
  button.classList.toggle('is-playing', isPlaying);
  button.setAttribute('aria-pressed', String(isPlaying));
  button.setAttribute('aria-label', `${isPlaying ? 'Pause' : 'Play'} ${memory.song} on Spotify`);
}

function clearMemorySpotifyPlayer() {
  const player = document.querySelector('#memory-spotify-player');
  if (spotifyEmbedController) {
    try { spotifyEmbedController.destroy(); } catch (_) { /* The embed may already have been removed by Spotify. */ }
  }
  spotifyEmbedController = null;
  spotifyEmbedMemoryId = null;
  spotifyIsPlaying = false;
  const embedTarget = document.createElement('div');
  embedTarget.id = 'memory-spotify-embed';
  player.replaceChildren(embedTarget);
  player.classList.remove('is-open');
  player.setAttribute('aria-hidden', 'true');
  const button = document.querySelector('#memory-play-button');
  button.classList.remove('is-playing');
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', 'Play song on Spotify');
  button.disabled = true;
}

function prepareMemorySpotifyPlayer(memory) {
  const button = document.querySelector('#memory-play-button');
  const player = document.querySelector('#memory-spotify-player');
  const hasTrack = Boolean(memory.spotifyId);
  const fallbackUrl = memory.spotifyUrl || `https://open.spotify.com/search/${encodeURIComponent(`${memory.song} ${memory.artist}`)}`;
  button.hidden = !hasTrack && !fallbackUrl;
  if (button.hidden) return;
  button.dataset.spotifyFallback = fallbackUrl;
  button.setAttribute('aria-label', `Play ${memory.song} on Spotify`);
  button.disabled = false;
  if (!hasTrack) return;

  button.disabled = true;
  player.setAttribute('aria-label', `Spotify player for ${memory.song} by ${memory.artist}`);
  player.setAttribute('aria-hidden', 'true');
  player.classList.remove('is-open');
  const memoryId = memory.id;
  const spotifyUri = `spotify:${memory.spotifyType || 'track'}:${memory.spotifyId}`;
  loadSpotifyIframeAPI().then((api) => {
    if (currentMemory?.id !== memoryId) return;
    if (!api) {
      button.disabled = false;
      return;
    }
    const embedTarget = document.querySelector('#memory-spotify-embed');
    if (!embedTarget) return;
    api.createController(embedTarget, { uri: spotifyUri, width: '100%', height: 152 }, (controller) => {
      if (currentMemory?.id !== memoryId) {
        controller.destroy();
        return;
      }
      spotifyEmbedController = controller;
      spotifyEmbedMemoryId = memoryId;
      controller.addListener('ready', () => {
        if (currentMemory?.id === memoryId) button.disabled = false;
      });
      controller.addListener('playback_update', (event) => {
        if (currentMemory?.id !== memoryId || event.data.playingURI !== spotifyUri) return;
        setMemoryPlayState(!event.data.isPaused, memory);
      });
    });
  });
}

function showMemory(memory, marker) {
  clearMemorySpotifyPlayer();
  currentMemory = memory;
  document.querySelectorAll('.memory-marker').forEach((item) => {
    item.classList.remove('is-active');
    item.setAttribute('aria-pressed', 'false');
  });
  marker.classList.add('is-active');
  marker.setAttribute('aria-pressed', 'true');
  const card = document.querySelector('#memory-card');
  card.hidden = false;
  document.querySelector('#memory-city').textContent = currentCity.name;
  document.querySelector('#memory-place').textContent = memory.place;
  const memoryDate = document.querySelector('#memory-date');
  memoryDate.textContent = memory.date || '';
  memoryDate.hidden = !memory.date;
  const visibility = document.querySelector('#memory-visibility');
  visibility.hidden = !memory.visibility;
  visibility.textContent = memory.visibility === 'private' ? 'Private · only you' : 'Public';
  const photo = document.querySelector('#memory-photo');
  const photoFrame = document.querySelector('.memory-photo-frame');
  const photoBackdrop = document.querySelector('#memory-photo-backdrop');
  const photoSource = memory.photo.startsWith('data:') ? memory.photo : window.EchoesHomeUrl(`assets/gallery/${memory.photo}`);
  const updatePhotoRatio = () => {
    if (!photo.naturalWidth || !photo.naturalHeight) return;
    photoFrame.style.setProperty('--memory-photo-ratio', `${photo.naturalWidth} / ${photo.naturalHeight}`);
  };
  photo.onload = updatePhotoRatio;
  photoFrame.style.setProperty('--memory-photo-ratio', '3 / 4');
  photo.src = photoSource;
  photoBackdrop.src = photoSource;
  if (photo.complete) updatePhotoRatio();
  photo.alt = `${memory.place}, ${currentCity.name}`;
  document.querySelector('#memory-song').textContent = memory.song;
  document.querySelector('#memory-artist').textContent = memory.artist;
  const musicLabel = document.querySelector('#memory-music-label');
  musicLabel.textContent = memory.musicType === 'album' ? 'FULL ALBUM' : memory.album ? `FROM ${memory.album}` : 'ON REPEAT';
  document.querySelector('#memory-note').textContent = `“${memory.note}”`;
  const mood = document.querySelector('#memory-mood');
  mood.replaceChildren();
  const moodDot = document.createElement('i');
  mood.append(moodDot, document.createTextNode(` ${memory.mood}`));
  mood.style.setProperty('--mood-color', emotionColors[memory.mood] || emotionColors.loved);
  const cover = document.querySelector('#album-cover');
  const coverImage = document.querySelector('#album-art-image');
  if (memory.coverImage) {
    coverImage.src = memory.coverImage;
    coverImage.hidden = false;
  } else {
    coverImage.removeAttribute('src');
    coverImage.hidden = true;
  }
  cover.style.setProperty('--album-a', memory.a || emotionColors[memory.mood] || emotionColors.loved);
  cover.style.setProperty('--album-b', memory.b || '#29232c');
  const coverTitle = memory.album || memory.song;
  cover.querySelector('.album-letter').textContent = memory.musicType === 'album' ? memory.song.slice(0, 1).toUpperCase() : coverTitle.slice(0, 1).toUpperCase();
  cover.querySelector('small').textContent = coverTitle.toUpperCase();
  prepareMemorySpotifyPlayer(memory);
  const savePin = document.querySelector('#save-pin');
  const isSaved = savedPins.has(memory.id);
  savePin.textContent = isSaved ? '♥' : '♡';
  savePin.setAttribute('aria-pressed', String(isSaved));
  savePin.setAttribute('aria-label', isSaved ? 'Remove this pin from favourites' : 'Save this pin to favourites');
}

function openAddPinForm() {
  const dialog = document.querySelector('#add-pin-dialog');
  const form = document.querySelector('#add-pin-form');
  form.reset();
  const publicOption = form.querySelector('[name="visibility"][value="public"]');
  publicOption.disabled = !window.EchoesPinServer;
  document.querySelector('#visibility-hint').textContent = window.EchoesPinServer
    ? 'Private pins are linked to this browser.'
    : 'Public sharing requires the site server. Private pins stay in this browser.';
  document.querySelector('#pin-storage-note').textContent = window.EchoesPinServer ? 'Saved on the site' : 'Saved in this browser';
  selectedPhotoFile = null;
  selectedSpotifyMusic = null;
  selectedPlaceSuggestion = null;
  selectedCitySuggestion = null;
  citySearchRequest?.abort();
  window.clearTimeout(citySearchTimer);
  placeSearchRequest?.abort();
  window.clearTimeout(placeSearchTimer);
  document.querySelectorAll('.spotify-suggestions').forEach((panel) => { panel.replaceChildren(); panel.hidden = true; });
  document.querySelector('#photo-choice').textContent = 'No photo selected yet';
  document.querySelectorAll('.pin-photo-input').forEach((input) => { input.value = ''; });
  document.querySelectorAll('.photo-source-button').forEach((button) => button.setAttribute('aria-pressed', 'false'));
  const preferredCity = currentCity || cities.find((city) => city.name === 'Barcelona') || cities[0];
  if (preferredCity) setSelectedCity(preferredCity);
  else document.querySelector('#pin-city').value = 'Barcelona';
  document.querySelector('#add-pin-error').hidden = true;
  if (!dialog.open) {
    dialog.showModal();
    document.querySelector('#close-add-pin').focus({ preventScroll: true });
    window.EchoesCursor?.raise();
  }
}

function choosePinPosition(cityOrName) {
  const existing = memoriesForCity(cityOrName);
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const x = 22 + Math.random() * 58;
    const y = 30 + Math.random() * 52;
    const clear = existing.every((memory) => Math.hypot((memory.x || 50) - x, (memory.y || 50) - y) > 13);
    if (clear) return { x: Math.round(x), y: Math.round(y) };
  }
  return { x: 24 + (existing.length % 4) * 16, y: 34 + (Math.floor(existing.length / 4) % 3) * 18 };
}

function readPinPhoto(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Photo could not be prepared.'));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL('image/jpeg', .78));
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('This photo format could not be opened.'));
    };
    image.src = objectUrl;
  });
}

function createPinId() {
  return window.crypto?.randomUUID?.() || `pin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const landingSection = document.querySelector('.landing');

function moveGlobeWithPointer(event) {
  if (event.pointerType === 'touch') return;
  const hero = landingSection.getBoundingClientRect();
  const overNavigation = event.target.closest('.site-header, .explore-nav');
  if (event.clientY < Math.max(0, hero.top) || event.clientY > Math.min(window.innerHeight, hero.bottom) || overNavigation || document.body.classList.contains('map-open')) {
    pointerInside = false;
    lastClientX = null;
    lastClientY = null;
    lastPointerX = -1000;
    lastPointerY = -1000;
    lastPointerMoveAt = 0;
    return;
  }

  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const insideCanvas = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
  const overCity = insideCanvas && cityAtPointer(x, y);
  if (overCity) {
    targetYawOffset = yawOffset;
    targetPitch = pitch;
  }
  lastClientX = event.clientX;
  lastClientY = event.clientY;
  lastPointerX = insideCanvas ? x : -1000;
  lastPointerY = insideCanvas ? y : -1000;
  lastPointerMoveAt = performance.now();
  pointerInside = true;
}

window.addEventListener('pointermove', moveGlobeWithPointer, { passive: true });
canvas.addEventListener('wheel', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
  event.preventDefault();
  pointerInside = true;
  if (event.ctrlKey) {
    globeZoom = Math.max(MIN_GLOBE_ZOOM, Math.min(MAX_GLOBE_ZOOM, globeZoom * Math.exp(-event.deltaY * unit * .002)));
  } else {
    const horizontal = Math.max(-180, Math.min(180, event.deltaX * unit));
    const vertical = Math.max(-180, Math.min(180, event.deltaY * unit));
    targetYawOffset -= horizontal * .0024;
    targetPitch = Math.max(-.88, Math.min(.88, targetPitch + vertical * .0022));
  }
  lastPointerX = x;
  lastPointerY = y;
  lastPointerMoveAt = performance.now();
  lastWheelAt = lastPointerMoveAt;
}, { passive: false });
let touchGesture = null;
function touchCenter(touches, rect) {
  return {
    x: ((touches[0].clientX + touches[1].clientX) / 2) - rect.left,
    y: ((touches[0].clientY + touches[1].clientY) / 2) - rect.top,
    distance: Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY)
  };
}
canvas.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 2) return;
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const point = touchCenter(event.touches, rect);
  touchGesture = { ...point, yaw: yawOffset, tilt: targetPitch, zoom: globeZoom };
  pointerInside = true;
}, { passive: false });
canvas.addEventListener('touchmove', (event) => {
  if (!touchGesture || event.touches.length !== 2) return;
  event.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const point = touchCenter(event.touches, rect);
  targetYawOffset = touchGesture.yaw + ((point.x - touchGesture.x) / Math.max(radius, 1)) * 1.25;
  targetPitch = Math.max(-.88, Math.min(.88, touchGesture.tilt + ((point.y - touchGesture.y) / Math.max(radius, 1)) * 1.25));
  globeZoom = Math.max(MIN_GLOBE_ZOOM, Math.min(MAX_GLOBE_ZOOM, touchGesture.zoom * (point.distance / Math.max(touchGesture.distance, 1))));
  lastPointerX = point.x;
  lastPointerY = point.y;
  lastPointerMoveAt = performance.now();
  lastWheelAt = lastPointerMoveAt;
}, { passive: false });
canvas.addEventListener('touchend', (event) => {
  if (event.touches.length < 2) {
    touchGesture = null;
    lastPointerMoveAt = 0;
    lastPointerX = -1000;
    lastPointerY = -1000;
    pointerInside = false;
  }
});
canvas.addEventListener('touchcancel', () => { touchGesture = null; lastPointerMoveAt = 0; pointerInside = false; });
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const city = cityAtPointer(event.clientX - rect.left, event.clientY - rect.top);
  if (canOpenGlobeCity(city)) openCityMap(city);
});
canvas.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    const city = canOpenGlobeCity(hoveredCity) ? hoveredCity : cities.find((item) => normalizeCityName(item.name) === 'barcelona') || cities[0];
    openCityMap(city);
  }
});
canvas.addEventListener('pointerdown', (event) => {
  targetYawOffset = yawOffset;
  targetPitch = pitch;
  lastClientX = event.clientX;
  lastClientY = event.clientY;
  lastPointerMoveAt = performance.now();
});

const cityAccessList = document.querySelector('#city-access-list');
function addCityAccessItem(city) {
  if (!cityAccessList || [...cityAccessList.querySelectorAll('[data-city-key]')].some((item) => item.dataset.cityKey === cityKey(city))) return;
  const item = document.createElement('li');
  item.dataset.cityKey = cityKey(city);
  const label = `${city.name}, ${city.region || city.country || 'Added by you'}`;
  if (canOpenGlobeCity(city)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => openCityMap(city));
    item.append(button);
  } else {
    const text = document.createElement('span');
    text.textContent = label;
    text.setAttribute('aria-disabled', 'true');
    item.append(text);
  }
  cityAccessList.append(item);
}
function renderCityAccessList() {
  cityAccessList?.replaceChildren();
  visibleGlobeCities().forEach(addCityAccessItem);
}
document.querySelectorAll('[data-globe-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    globeFilter = button.dataset.globeFilter === 'mine' ? 'mine' : 'all';
    document.querySelectorAll('[data-globe-filter]').forEach((option) => {
      option.setAttribute('aria-pressed', String(option === button));
    });
    canvas.setAttribute('aria-label', globeFilter === 'mine'
      ? 'Interactive globe showing your cities. Barcelona opens its map; the other cities are presentation locations.'
      : 'Interactive globe showing cities around the world. Click a city name to open its map.');
    pointerInside = false;
    lastPointerMoveAt = 0;
    lastPointerX = -1000;
    lastPointerY = -1000;
    yawOffset = 0;
    targetYawOffset = 0;
    targetPitch = globeFilter === 'mine' ? .72 : -.08;
    globeZoom = 1;
    hoveredCity = null;
    renderCityAccessList();
  });
});
renderCityAccessList();

loadSpotifyIframeAPI();
renderMemoryMarkers();
fitGlobe();
window.addEventListener('resize', fitGlobe);
if (window.ResizeObserver) new ResizeObserver(fitGlobe).observe(canvas);
animationFrame = window.requestAnimationFrame(renderGlobe);

document.querySelector('#search-toggle').addEventListener('click', () => { window.location.href = window.EchoesPageUrl('search.html'); });
document.querySelector('#favourite-toggle').addEventListener('click', () => { window.location.href = window.EchoesPageUrl('favourites.html'); });
document.querySelector('#profile-toggle').addEventListener('click', () => { window.location.href = window.EchoesPageUrl('profile.html'); });

document.querySelector('#save-city').addEventListener('click', () => {
  if (!currentCity) return;
  if (savedCities.has(currentCity.name)) savedCities.delete(currentCity.name);
  else savedCities.add(currentCity.name);
  try { window.localStorage.setItem('echoes-favourite-cities', JSON.stringify([...savedCities])); } catch (_) { /* Keep favourites for this visit. */ }
  const button = document.querySelector('#save-city');
  const isSaved = savedCities.has(currentCity.name);
  button.setAttribute('aria-pressed', String(isSaved));
  button.textContent = isSaved ? '♥ saved' : '♡ save city';
});
document.querySelector('#save-pin').addEventListener('click', () => {
  if (!currentMemory?.id) return;
  if (savedPins.has(currentMemory.id)) savedPins.delete(currentMemory.id);
  else savedPins.add(currentMemory.id);
  try { window.localStorage.setItem('echoes-favourite-pins', JSON.stringify([...savedPins])); } catch (_) { /* Keep the pin saved for this visit. */ }
  const button = document.querySelector('#save-pin');
  const isSaved = savedPins.has(currentMemory.id);
  button.textContent = isSaved ? '♥' : '♡';
  button.setAttribute('aria-pressed', String(isSaved));
  button.setAttribute('aria-label', isSaved ? 'Remove this pin from favourites' : 'Save this pin to favourites');
});
document.querySelector('#memory-play-button').addEventListener('click', (event) => {
  const memory = currentMemory;
  if (!memory) return;
  const player = document.querySelector('#memory-spotify-player');
  player.classList.add('is-open');
  player.setAttribute('aria-hidden', 'false');
  if (!memory.spotifyId || !spotifyEmbedController || spotifyEmbedMemoryId !== memory.id) {
    window.open(event.currentTarget.dataset.spotifyFallback, '_blank', 'noopener,noreferrer');
    return;
  }
  if (spotifyIsPlaying) spotifyEmbedController.pause();
  else spotifyEmbedController.play();
});
document.querySelector('#add-pin-toggle').addEventListener('click', openAddPinForm);
document.querySelector('#close-add-pin').addEventListener('click', () => document.querySelector('#add-pin-dialog').close());

const photoInputs = {
  camera: document.querySelector('#pin-photo-camera'),
  library: document.querySelector('#pin-photo-library'),
  files: document.querySelector('#pin-photo-files')
};
document.querySelectorAll('.photo-source-button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.photo-source-button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    photoInputs[button.dataset.photoSource]?.click();
  });
});
Object.values(photoInputs).forEach((input) => input.addEventListener('change', () => {
  const file = input.files?.[0];
  if (!file) return;
  selectedPhotoFile = file;
  document.querySelector('#photo-choice').textContent = file.name;
  document.querySelectorAll('.photo-source-button').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.photoSource === input.id.replace('pin-photo-', ''))));
}));

const pinSongInput = document.querySelector('#pin-song');
const pinArtistInput = document.querySelector('#pin-artist');
const pinPlaceInput = document.querySelector('#pin-place');
const placeSuggestionsPanel = document.querySelector('#place-suggestions');
const musicTypeSelect = document.querySelector('#pin-music-type');
const emotionSelect = document.querySelector('#pin-emotion');
const emotionPicker = document.querySelector('#emotion-picker');
const emotionPickerTrigger = document.querySelector('#emotion-picker-trigger');
const emotionPickerValue = document.querySelector('#emotion-picker-value');
const emotionPickerOptions = document.querySelector('#emotion-picker-options');
const emotionPickerItems = [];
Array.from(emotionSelect.options).forEach((item) => {
  const option = document.createElement('button');
  option.type = 'button';
  option.className = 'emotion-picker-option';
  option.setAttribute('role', 'option');
  option.dataset.value = item.value;
  option.dataset.label = item.textContent;
  option.style.setProperty('--emotion-color', emotionColors[item.value] || emotionColors.happy);
  const dot = document.createElement('span');
  dot.className = 'emotion-option-dot';
  dot.setAttribute('aria-hidden', 'true');
  option.append(dot, document.createTextNode(item.textContent));
  option.addEventListener('click', () => {
    emotionSelect.value = item.value;
    syncEmotionSelectColor();
    emotionSelect.dispatchEvent(new Event('change', { bubbles: true }));
    closeEmotionPicker(true);
  });
  emotionPickerItems.push(option);
  emotionPickerOptions.append(option);
});

function syncEmotionSelectColor() {
  const color = emotionColors[emotionSelect.value] || emotionColors.happy;
  const selected = emotionPickerItems.find((item) => item.dataset.value === emotionSelect.value);
  emotionPickerTrigger.style.setProperty('--emotion-color', color);
  emotionPickerTrigger.setAttribute('aria-label', `Emotion: ${selected?.dataset.label || 'Happy'}`);
  emotionPickerValue.textContent = selected?.dataset.label || 'Happy';
  emotionPickerItems.forEach((item) => item.setAttribute('aria-selected', String(item.dataset.value === emotionSelect.value)));
}
function closeEmotionPicker(returnFocus = false) {
  emotionPickerOptions.hidden = true;
  emotionPickerTrigger.setAttribute('aria-expanded', 'false');
  if (returnFocus) emotionPickerTrigger.focus();
}
function openEmotionPicker() {
  emotionPickerOptions.hidden = false;
  emotionPickerTrigger.setAttribute('aria-expanded', 'true');
  (emotionPickerItems.find((item) => item.dataset.value === emotionSelect.value) || emotionPickerItems[0])?.focus();
}
emotionPickerTrigger.addEventListener('click', () => {
  if (emotionPickerOptions.hidden) openEmotionPicker();
  else closeEmotionPicker();
});
emotionPickerTrigger.addEventListener('keydown', (event) => {
  if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
    event.preventDefault();
    openEmotionPicker();
  }
});
emotionPickerOptions.addEventListener('keydown', (event) => {
  const currentIndex = emotionPickerItems.indexOf(document.activeElement);
  let nextIndex = currentIndex;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeEmotionPicker(true);
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    nextIndex = (currentIndex + (event.key === 'ArrowDown' ? 1 : -1) + emotionPickerItems.length) % emotionPickerItems.length;
    emotionPickerItems[nextIndex]?.focus();
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault();
    emotionPickerItems[event.key === 'Home' ? 0 : emotionPickerItems.length - 1]?.focus();
  }
});
emotionSelect.addEventListener('change', syncEmotionSelectColor);
syncEmotionSelectColor();

function showSpotifyMessage(panel, message) {
  panel.replaceChildren();
  const text = document.createElement('span');
  text.className = 'spotify-suggestions-message';
  text.textContent = message;
  panel.append(text);
  panel.hidden = false;
}

function renderSpotifySuggestions(panel, results, onChoose) {
  panel.replaceChildren();
  if (!results.length) {
    showSpotifyMessage(panel, 'No Spotify matches. You can still keep your own text.');
    return;
  }
  results.forEach((result) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'spotify-suggestion';
    option.setAttribute('role', 'option');
    if (result.image) {
      const image = document.createElement('img');
      image.src = result.image;
      image.alt = '';
      image.loading = 'lazy';
      option.append(image);
    } else {
      const placeholder = document.createElement('span');
      placeholder.className = 'spotify-suggestion-placeholder';
      placeholder.textContent = result.name.slice(0, 1).toUpperCase();
      option.append(placeholder);
    }
    const copy = document.createElement('span');
    copy.className = 'spotify-suggestion-copy';
    const title = document.createElement('strong');
    title.textContent = result.name;
    const detail = document.createElement('small');
    detail.textContent = result.type === 'artist' ? 'Artist' : [result.artists, result.album].filter(Boolean).join(' · ');
    copy.append(title, detail);
    const kind = document.createElement('span');
    kind.className = 'spotify-suggestion-kind';
    kind.textContent = result.type.toUpperCase();
    option.append(copy, kind);
    option.addEventListener('click', () => onChoose(result));
    panel.append(option);
  });
  panel.hidden = false;
}

function enableSpotifySearch(input, panel, types, onChoose) {
  let timer = 0;
  let request = null;
  input.addEventListener('input', () => {
    if (input === pinSongInput) selectedSpotifyMusic = null;
    window.clearTimeout(timer);
    request?.abort();
    const query = input.value.trim();
    if (query.length < 2) {
      panel.replaceChildren();
      panel.hidden = true;
      return;
    }
    showSpotifyMessage(panel, 'Searching Spotify…');
    timer = window.setTimeout(async () => {
      request = new AbortController();
      try {
        const params = new URLSearchParams({ q: query, type: types.join(','), limit: '4' });
        const response = await fetch(`${window.EchoesApiUrl('spotify-search')}?${params}`, { signal: request.signal });
        const payload = await response.json();
        if (!response.ok) {
          const message = payload.error === 'spotify-not-configured'
            ? 'Create a Spotify Developer app and add its ID and secret to the local .env file.'
            : 'Spotify search is unavailable right now. You can still type any title.';
          showSpotifyMessage(panel, message);
          return;
        }
        renderSpotifySuggestions(panel, payload.results || [], onChoose);
      } catch (issue) {
        if (issue.name !== 'AbortError') showSpotifyMessage(panel, 'Spotify search is unavailable. You can still type any title.');
      }
    }, 280);
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') panel.hidden = true;
    if (event.key === 'ArrowDown' && !panel.hidden) {
      event.preventDefault();
      panel.querySelector('button')?.focus();
    }
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { panel.hidden = true; input.focus(); }
  });
}

enableSpotifySearch(pinSongInput, document.querySelector('#song-suggestions'), ['track', 'album', 'artist'], (result) => {
  if (result.type === 'artist') {
    pinArtistInput.value = result.name;
    selectedSpotifyMusic = null;
    pinArtistInput.focus();
  } else {
    pinSongInput.value = result.name;
    pinArtistInput.value = result.artists || pinArtistInput.value;
    musicTypeSelect.value = result.type === 'album' ? 'album' : 'track';
    selectedSpotifyMusic = result;
    pinSongInput.focus();
  }
  document.querySelector('#song-suggestions').hidden = true;
});
enableSpotifySearch(pinArtistInput, document.querySelector('#artist-suggestions'), ['artist'], (result) => {
  pinArtistInput.value = result.name;
  document.querySelector('#artist-suggestions').hidden = true;
  pinArtistInput.focus();
});

const pinCityInput = document.querySelector('#pin-city');
const citySuggestionsPanel = document.querySelector('#city-suggestions');

function registerCity(result) {
  const name = String(result.name || '').trim();
  const country = String(result.country || '').trim();
  const normalizedName = normalizeCityName(name);
  if (!normalizedName) return null;
  const existing = (result.id ? cities.find((city) => city.id === result.id) : null)
    || cities.find((city) => normalizeCityName(city.name) === normalizedName
      && (!country || !city.country || normalizeCityName(city.country) === normalizeCityName(country)));
  if (existing) return existing;
  const city = {
    id: result.id || `manual:${normalizedName}`,
    name,
    region: result.region || country || 'Added by you',
    country,
    lat: Number.isFinite(Number(result.lat)) ? Number(result.lat) : null,
    lon: Number.isFinite(Number(result.lon)) ? Number(result.lon) : null,
    color: emotionColors.loved
  };
  cities.push(city);
  addCityAccessItem(city);
  return city;
}

function setSelectedCity(city) {
  pinCityInput.value = city.name;
  selectedCitySuggestion = { inputValue: city.name, cityObject: city };
  citySuggestionsPanel.replaceChildren();
  citySuggestionsPanel.hidden = true;
}

function renderCitySuggestions(results) {
  citySuggestionsPanel.replaceChildren();
  if (!results.length) {
    showSpotifyMessage(citySuggestionsPanel, 'No exact matches. Your city name can still be used.');
    return;
  }
  results.forEach((result) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'place-suggestion';
    option.setAttribute('role', 'option');
    const mark = document.createElement('span');
    mark.className = 'place-suggestion-mark';
    mark.textContent = '⌖';
    const copy = document.createElement('span');
    copy.className = 'place-suggestion-copy';
    const title = document.createElement('strong');
    title.textContent = result.name;
    const detail = document.createElement('small');
    detail.textContent = result.details || [result.region, result.country].filter(Boolean).join(' · ') || 'City or town';
    copy.append(title, detail);
    option.append(mark, copy);
    option.addEventListener('click', () => {
      const city = registerCity(result);
      if (city) setSelectedCity(city);
      pinCityInput.focus();
    });
    citySuggestionsPanel.append(option);
  });
  citySuggestionsPanel.hidden = false;
}

async function resolveCityForForm(value) {
  const query = value.trim();
  if (selectedCitySuggestion?.inputValue === query) return selectedCitySuggestion.cityObject;
  const known = cities.find((city) => normalizeCityName(city.name) === normalizeCityName(query));
  if (known) return known;
  try {
    const params = new URLSearchParams({ q: query, lang: (navigator.language || 'en').slice(0, 2) });
    const response = await fetch(`${window.EchoesApiUrl('city-search')}?${params}`);
    if (response.ok) {
      const payload = await response.json();
      const exact = (payload.results || []).find((city) => normalizeCityName(city.name) === normalizeCityName(query));
      if (exact) return registerCity(exact);
    }
  } catch (_) { /* Keep typed city names usable when live lookup is unavailable. */ }
  return registerCity({ id: `manual:${normalizeCityName(query)}`, name: query, region: 'Added by you' });
}

pinCityInput.addEventListener('input', () => {
  if (selectedCitySuggestion?.inputValue !== pinCityInput.value) selectedCitySuggestion = null;
  window.clearTimeout(citySearchTimer);
  citySearchRequest?.abort();
  const query = pinCityInput.value.trim();
  if (query.length < 2) {
    citySuggestionsPanel.replaceChildren();
    citySuggestionsPanel.hidden = true;
    return;
  }
  const normalizedQuery = normalizeCityName(query);
  const localMatches = cities.filter((city) => normalizeCityName(`${city.name} ${city.region} ${city.country}`).includes(normalizedQuery)).slice(0, 5);
  if (localMatches.length) renderCitySuggestions(localMatches);
  else showSpotifyMessage(citySuggestionsPanel, 'Searching cities and towns…');
  citySearchTimer = window.setTimeout(async () => {
    citySearchRequest = new AbortController();
    try {
      const params = new URLSearchParams({ q: query, lang: (navigator.language || 'en').slice(0, 2) });
      const response = await fetch(`${window.EchoesApiUrl('city-search')}?${params}`, { signal: citySearchRequest.signal });
      const payload = await response.json();
      if (!response.ok || pinCityInput.value.trim() !== query) throw new Error('city-search-failed');
      const results = [...localMatches];
      const seen = new Set(results.map((city) => `${normalizeCityName(city.name)}|${normalizeCityName(city.country)}`));
      (payload.results || []).forEach((city) => {
        const key = `${normalizeCityName(city.name)}|${normalizeCityName(city.country)}`;
        if (seen.has(key)) return;
        seen.add(key);
        results.push(city);
      });
      renderCitySuggestions(results.slice(0, 8));
    } catch (issue) {
      if (issue.name !== 'AbortError' && !localMatches.length) showSpotifyMessage(citySuggestionsPanel, 'Live city search is unavailable. You can still use any city name.');
    }
  }, 300);
});
pinCityInput.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') citySuggestionsPanel.hidden = true;
  if (event.key === 'ArrowDown' && !citySuggestionsPanel.hidden) {
    event.preventDefault();
    citySuggestionsPanel.querySelector('button')?.focus();
  }
});
citySuggestionsPanel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { citySuggestionsPanel.hidden = true; pinCityInput.focus(); }
});

const savedPlaceSuggestions = [...new Set([...memories, ...userMemories, ...sharedMemories].map((memory) => memory.place).filter(Boolean))]
  .map((place) => ({ id: `saved-${place}`, name: place, details: 'From a memory in this atlas', value: place }));

function renderPlaceSuggestions(results) {
  placeSuggestionsPanel.replaceChildren();
  if (!results.length) {
    showSpotifyMessage(placeSuggestionsPanel, 'No matching places yet. You can still type any place.');
    return;
  }
  results.forEach((result) => {
    const option = document.createElement('button');
    option.type = 'button';
    option.className = 'place-suggestion';
    option.setAttribute('role', 'option');
    const mark = document.createElement('span');
    mark.className = 'place-suggestion-mark';
    mark.textContent = '⌖';
    const copy = document.createElement('span');
    copy.className = 'place-suggestion-copy';
    const title = document.createElement('strong');
    title.textContent = result.name;
    const detail = document.createElement('small');
    detail.textContent = result.details || result.city || result.country || '';
    copy.append(title, detail);
    option.append(mark, copy);
    option.addEventListener('click', () => {
      pinPlaceInput.value = result.value || result.name;
      selectedPlaceSuggestion = result;
      placeSuggestionsPanel.hidden = true;
      const placeCity = String(result.city || '').trim();
      const cityMatch = cities.find((city) => normalizeCityName(city.name) === normalizeCityName(placeCity));
      if (cityMatch) setSelectedCity(cityMatch);
      else if (placeCity) {
        pinCityInput.value = placeCity;
        pinCityInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      pinPlaceInput.focus();
    });
    placeSuggestionsPanel.append(option);
  });
  placeSuggestionsPanel.hidden = false;
}

let placeSearchTimer = 0;
let placeSearchRequest = null;
pinPlaceInput.addEventListener('input', () => {
  if (selectedPlaceSuggestion?.value !== pinPlaceInput.value) selectedPlaceSuggestion = null;
  window.clearTimeout(placeSearchTimer);
  placeSearchRequest?.abort();
  const query = pinPlaceInput.value.trim();
  if (query.length < 2) {
    placeSuggestionsPanel.replaceChildren();
    placeSuggestionsPanel.hidden = true;
    return;
  }

  const localMatches = savedPlaceSuggestions.filter((place) => place.value.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  if (localMatches.length) renderPlaceSuggestions(localMatches.slice(0, 5));
  else showSpotifyMessage(placeSuggestionsPanel, 'Searching places…');

  placeSearchTimer = window.setTimeout(async () => {
    placeSearchRequest = new AbortController();
    const selectedCity = selectedCitySuggestion?.inputValue === pinCityInput.value
      ? selectedCitySuggestion.cityObject
      : cities.find((city) => normalizeCityName(city.name) === normalizeCityName(pinCityInput.value));
    const params = new URLSearchParams({ q: query, lang: (navigator.language || 'en').slice(0, 2) });
    if (selectedCity) {
      params.set('lat', String(selectedCity.lat));
      params.set('lon', String(selectedCity.lon));
    }
    try {
      const response = await fetch(`${window.EchoesApiUrl('place-search')}?${params}`, { signal: placeSearchRequest.signal });
      const payload = await response.json();
      if (!response.ok) throw new Error('place-search-failed');
      const seen = new Set(localMatches.map((place) => place.value.toLocaleLowerCase()));
      const results = [...localMatches, ...(payload.results || []).filter((place) => {
        const key = String(place.value || place.name).toLocaleLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })].slice(0, 5);
      renderPlaceSuggestions(results);
    } catch (issue) {
      if (issue.name === 'AbortError') return;
      if (!localMatches.length) showSpotifyMessage(placeSuggestionsPanel, 'Place search is unavailable right now. You can still type any place.');
    }
  }, 320);
});
pinPlaceInput.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') placeSuggestionsPanel.hidden = true;
  if (event.key === 'ArrowDown' && !placeSuggestionsPanel.hidden) {
    event.preventDefault();
    placeSuggestionsPanel.querySelector('button')?.focus();
  }
});
placeSuggestionsPanel.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { placeSuggestionsPanel.hidden = true; pinPlaceInput.focus(); }
});
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('#emotion-picker')) closeEmotionPicker();
  if (!event.target.closest('#pin-place, #place-suggestions')) placeSuggestionsPanel.hidden = true;
  if (!event.target.closest('#pin-city, #city-suggestions')) citySuggestionsPanel.hidden = true;
});

document.querySelector('#add-pin-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = new FormData(form);
    const file = selectedPhotoFile;
  const error = document.querySelector('#add-pin-error');
  error.hidden = true;
  try {
    const city = await resolveCityForForm(String(values.get('city') || ''));
    if (!city || !(file instanceof File) || !file.size || !file.type.startsWith('image/')) throw new Error('Choose an image from the camera, photo library or files.');
    const photo = await readPinPhoto(file);
    const mood = String(values.get('emotion'));
    const musicTitle = String(values.get('song')).trim();
    const musicType = String(values.get('musicType'));
    const position = choosePinPosition(city);
    const memory = {
      id: createPinId(),
      createdAt: new Date().toISOString(),
      visibility: String(values.get('visibility') || 'private'),
      city: city.name,
      cityId: cityKey(city),
      cityLat: Number.isFinite(city.lat) ? city.lat : null,
      cityLon: Number.isFinite(city.lon) ? city.lon : null,
      cityRegion: city.region || '',
      cityCountry: city.country || '',
      mood,
      place: String(values.get('place')).trim(),
      placeLat: selectedPlaceSuggestion?.value === String(values.get('place')).trim() && Number.isFinite(selectedPlaceSuggestion.lat) ? selectedPlaceSuggestion.lat : null,
      placeLon: selectedPlaceSuggestion?.value === String(values.get('place')).trim() && Number.isFinite(selectedPlaceSuggestion.lon) ? selectedPlaceSuggestion.lon : null,
      song: musicTitle,
      musicType,
      album: selectedSpotifyMusic?.type === 'album' ? selectedSpotifyMusic.name : selectedSpotifyMusic?.album || (musicType === 'album' ? musicTitle : ''),
      artist: String(values.get('artist')).trim(),
      spotifyId: selectedSpotifyMusic?.id || '',
      spotifyType: selectedSpotifyMusic?.type || '',
      spotifyUrl: selectedSpotifyMusic?.spotifyUrl || '',
      previewUrl: selectedSpotifyMusic?.previewUrl || '',
      coverImage: selectedSpotifyMusic?.image || '',
      note: String(values.get('note')).trim(),
      photo,
      letter: musicTitle.slice(0, 1).toUpperCase(),
      a: emotionColors[mood] || emotionColors.loved,
      b: '#25232b',
      ...position
    };
    let savedMemory = memory;
    if (window.EchoesPinServer) {
      const response = await fetch(window.EchoesApiUrl('pins'), {
        method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(memory)
      });
      if (!response.ok) throw new Error('The pin could not be saved to the site. Please try again.');
      savedMemory = (await response.json()).pin;
    } else {
      if (memory.visibility !== 'private') throw new Error('Public pins require the site server.');
      const localPins = JSON.parse(window.localStorage.getItem('echoes-user-memories') || '[]');
      localPins.push(memory);
      window.localStorage.setItem('echoes-user-memories', JSON.stringify(localPins));
    }
    userMemories.push(savedMemory);
    renderCityAccessList();
    document.querySelector('#add-pin-dialog').close();
    openCityMap(city);
    requestAnimationFrame(() => [...document.querySelectorAll('.memory-marker')].find((marker) => marker.dataset.memoryId === savedMemory.id)?.click());
  } catch (issue) {
    error.textContent = issue instanceof Error ? issue.message : 'The pin could not be saved. Try another photo.';
    error.hidden = false;
  }
});

function closeCityMap() {
  clearMemorySpotifyPlayer();
  currentMemory = null;
  const mapView = document.querySelector('#city-map-view');
  mapView.hidden = true;
  mapView.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('map-open');
  canvas.focus?.({ preventScroll: true });
}
document.querySelector('.site-header .wordmark').addEventListener('click', (event) => {
  if (!document.body.classList.contains('map-open')) return;
  event.preventDefault();
  closeCityMap();
});
document.querySelector('#close-memory').addEventListener('click', () => {
  clearMemorySpotifyPlayer();
  currentMemory = null;
  document.querySelector('#memory-card').hidden = true;
  document.querySelectorAll('.memory-marker').forEach((marker) => {
    marker.classList.remove('is-active');
    marker.setAttribute('aria-pressed', 'false');
  });
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (document.querySelector('#add-pin-dialog').open) return;
    if (!document.querySelector('#city-map-view').hidden) closeCityMap();
    else {
      clearMemorySpotifyPlayer();
      currentMemory = null;
      document.querySelector('#memory-card').hidden = true;
    }
  }
});

const geography = document.querySelector('.geography');
const geographyStage = document.querySelector('.geography-stage');
function updateAura() {
  const rect = geography.getBoundingClientRect();
  const travel = Math.max(1, geography.offsetHeight - window.innerHeight);
  const progress = Math.max(0, Math.min(1, -rect.top / travel));
  const start = 110;
  const finish = Math.hypot(window.innerWidth, window.innerHeight) * 3.4;
  const size = start + (finish - start) * progress;
  geographyStage.style.setProperty('--aura-size', `${size}px`);
  geographyStage.style.setProperty('--aura-opacity', String(Math.min(1, progress * 5)));
  geographyStage.style.setProperty('--copy-opacity', String(Math.min(1, progress / .4)));
  geographyStage.dataset.scrollProgress = progress.toFixed(3);
}
window.addEventListener('scroll', updateAura, { passive: true });
window.addEventListener('resize', updateAura);
updateAura();

const galleryWindow = document.querySelector('#gallery-window');
galleryWindow.addEventListener('wheel', (event) => {
  if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
    const next = galleryWindow.scrollLeft + event.deltaY;
    const max = galleryWindow.scrollWidth - galleryWindow.clientWidth;
    if (next >= 0 && next <= max) {
      event.preventDefault();
      galleryWindow.scrollLeft = next;
    }
  }
}, { passive: false });
document.querySelector('#gallery-prev').addEventListener('click', () => galleryWindow.scrollBy({ left: -window.innerWidth * .72, behavior: 'smooth' }));
document.querySelector('#gallery-next').addEventListener('click', () => galleryWindow.scrollBy({ left: window.innerWidth * .72, behavior: 'smooth' }));

let dragStartX = 0;
let dragScrollLeft = 0;
let isDragging = false;
galleryWindow.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  isDragging = true;
  dragStartX = event.clientX;
  dragScrollLeft = galleryWindow.scrollLeft;
  galleryWindow.classList.add('is-dragging');
  galleryWindow.setPointerCapture(event.pointerId);
});
galleryWindow.addEventListener('pointermove', (event) => {
  if (!isDragging) return;
  galleryWindow.scrollLeft = dragScrollLeft - (event.clientX - dragStartX);
});
const stopDragging = () => {
  isDragging = false;
  galleryWindow.classList.remove('is-dragging');
};
galleryWindow.addEventListener('pointerup', stopDragging);
galleryWindow.addEventListener('pointercancel', stopDragging);

const pageParams = new URLSearchParams(window.location.search);
const requestedCity = pageParams.get('city');
const requestedMemory = pageParams.get('memory');
if (requestedCity) {
  const city = cities.find((item) => item.name.toLocaleLowerCase() === requestedCity.toLocaleLowerCase());
  if (city) {
    openCityMap(city);
    if (requestedMemory) {
      requestAnimationFrame(() => {
        const marker = [...document.querySelectorAll('.memory-marker')].find((item) => item.dataset.memoryId === requestedMemory);
        marker?.click();
      });
    }
  }
}
if (pageParams.get('addPin') === '1') requestAnimationFrame(openAddPinForm);

window.addEventListener('beforeunload', () => window.cancelAnimationFrame(animationFrame));
});
