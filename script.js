const emotionColors = {
  happy: '#EFFF00',
  excited: '#FF6B00',
  calm: '#00FF9D',
  inspired: '#00F0FF',
  loved: '#FF47B6',
  sad: '#2979FF',
  lonely: '#A855F7',
  stressed: '#FF007F',
  angry: '#FF1E42',
  tired: '#B8FF00'
};

const cities = [
  { name: 'Barcelona', region: 'Catalunya · Spain', lat: 41.39, lon: 2.17, color: emotionColors.loved },
  { name: 'Torino', region: 'Piemonte · Italy', lat: 45.07, lon: 7.69, color: emotionColors.calm },
  { name: 'Sassuolo', region: 'Emilia-Romagna · Italy', lat: 44.54, lon: 10.78, color: emotionColors.happy },
  { name: 'Venezia', region: 'Veneto · Italy', lat: 45.44, lon: 12.32, color: emotionColors.excited },
  { name: 'Paris', region: 'Île-de-France · France', lat: 48.86, lon: 2.35, color: emotionColors.inspired },
  { name: 'Madrid', region: 'Community of Madrid · Spain', lat: 40.42, lon: -3.7, color: emotionColors.happy },
  { name: 'Rome', region: 'Lazio · Italy', lat: 41.9, lon: 12.5, color: emotionColors.loved },
  { name: 'Lisbon', region: 'Lisbon · Portugal', lat: 38.72, lon: -9.14, color: emotionColors.calm },
  { name: 'London', region: 'England · United Kingdom', lat: 51.51, lon: -0.13, color: emotionColors.sad },
  { name: 'Berlin', region: 'Germany', lat: 52.52, lon: 13.4, color: emotionColors.lonely },
  { name: 'Amsterdam', region: 'North Holland · Netherlands', lat: 52.37, lon: 4.9, color: emotionColors.excited },
  { name: 'Copenhagen', region: 'Denmark', lat: 55.68, lon: 12.57, color: emotionColors.calm },
  { name: 'New York', region: 'New York · United States', lat: 40.71, lon: -74.01, color: emotionColors.stressed },
  { name: 'Los Angeles', region: 'California · United States', lat: 34.05, lon: -118.24, color: emotionColors.inspired },
  { name: 'Mexico City', region: 'Mexico', lat: 19.43, lon: -99.13, color: emotionColors.excited },
  { name: 'São Paulo', region: 'São Paulo · Brazil', lat: -23.55, lon: -46.63, color: emotionColors.happy },
  { name: 'Buenos Aires', region: 'Argentina', lat: -34.6, lon: -58.38, color: emotionColors.loved },
  { name: 'Cape Town', region: 'Western Cape · South Africa', lat: -33.92, lon: 18.42, color: emotionColors.calm },
  { name: 'Nairobi', region: 'Kenya', lat: -1.29, lon: 36.82, color: emotionColors.inspired },
  { name: 'Cairo', region: 'Egypt', lat: 30.04, lon: 31.24, color: emotionColors.angry },
  { name: 'Istanbul', region: 'Türkiye', lat: 41.01, lon: 28.97, color: emotionColors.excited },
  { name: 'Mumbai', region: 'Maharashtra · India', lat: 19.08, lon: 72.88, color: emotionColors.stressed },
  { name: 'Delhi', region: 'India', lat: 28.61, lon: 77.21, color: emotionColors.happy },
  { name: 'Bangkok', region: 'Thailand', lat: 13.76, lon: 100.5, color: emotionColors.tired },
  { name: 'Singapore', region: 'Singapore', lat: 1.35, lon: 103.82, color: emotionColors.inspired },
  { name: 'Seoul', region: 'South Korea', lat: 37.57, lon: 126.98, color: emotionColors.stressed },
  { name: 'Tokyo', region: 'Japan', lat: 35.68, lon: 139.69, color: emotionColors.excited },
  { name: 'Shanghai', region: 'China', lat: 31.23, lon: 121.47, color: emotionColors.lonely },
  { name: 'Sydney', region: 'New South Wales · Australia', lat: -33.87, lon: 151.21, color: emotionColors.happy },
  { name: 'Reykjavík', region: 'Iceland', lat: 64.15, lon: -21.94, color: emotionColors.calm },
  { name: 'Athens', region: 'Attica · Greece', lat: 37.98, lon: 23.73, color: emotionColors.loved },
  { name: 'Dubai', region: 'United Arab Emirates', lat: 25.2, lon: 55.27, color: emotionColors.excited },
  { name: 'Auckland', region: 'New Zealand', lat: -36.85, lon: 174.76, color: emotionColors.inspired },
  { name: 'Washington, D.C.', region: 'United States', lat: 38.91, lon: -77.04, color: emotionColors.stressed },
  { name: 'Ottawa', region: 'Canada', lat: 45.42, lon: -75.7, color: emotionColors.calm },
  { name: 'Brasília', region: 'Brazil', lat: -15.79, lon: -47.88, color: emotionColors.inspired },
  { name: 'Ankara', region: 'Türkiye', lat: 39.93, lon: 32.86, color: emotionColors.angry },
  { name: 'Beijing', region: 'China', lat: 39.9, lon: 116.4, color: emotionColors.angry },
  { name: 'Canberra', region: 'Australia', lat: -35.28, lon: 149.13, color: emotionColors.happy },
  { name: 'Abu Dhabi', region: 'United Arab Emirates', lat: 24.45, lon: 54.65, color: emotionColors.excited },
  { name: 'Wellington', region: 'New Zealand', lat: -41.29, lon: 174.78, color: emotionColors.calm },
  { name: 'Pretoria', region: 'South Africa', lat: -25.75, lon: 28.19, color: emotionColors.calm },
  { name: 'Stockholm', region: 'Sweden', lat: 59.33, lon: 18.06, color: emotionColors.calm },
  { name: 'Warsaw', region: 'Poland', lat: 52.23, lon: 21.01, color: emotionColors.inspired },
  { name: 'Vienna', region: 'Austria', lat: 48.21, lon: 16.37, color: emotionColors.loved },
  { name: 'Prague', region: 'Czechia', lat: 50.08, lon: 14.44, color: emotionColors.loved },
  { name: 'Brussels', region: 'Belgium', lat: 50.85, lon: 4.35, color: emotionColors.excited },
  { name: 'Helsinki', region: 'Finland', lat: 60.17, lon: 24.94, color: emotionColors.sad }
];

const memories = [
  { mood: 'happy', place: 'Parc de la Ciutadella', song: 'Espresso', artist: 'Sabrina Carpenter', note: 'We stopped for one more, and suddenly it was midnight.', photo: 'barcelona-park.jpg', letter: 'E', a: '#EFFF00', b: '#837c2c', x: 53, y: 45 },
  { mood: 'excited', place: 'Bunkers del Carmel', song: 'Rush', artist: 'Troye Sivan', note: 'The whole city was glowing below us. Nobody wanted to leave.', photo: 'barcelona-people.jpg', letter: 'R', a: '#FF6B00', b: '#823c23', x: 61, y: 37 },
  { mood: 'calm', place: 'Jardins de Mossèn Costa i Llobera', song: 'Glue Song', artist: 'beabadoobee', note: 'No plans, no rush. Just the sun moving across the steps.', photo: 'barcelona-park.jpg', letter: 'G', a: '#00FF9D', b: '#16564b', x: 36, y: 58 },
  { mood: 'inspired', place: 'Elisava · La Rambla', song: 'Good Luck, Babe!', artist: 'Chappell Roan', note: 'I left class with ten new ideas and no idea where to start.', photo: 'barcelona-campus.jpg', letter: 'G', a: '#00F0FF', b: '#155d6c', x: 68, y: 48 },
  { mood: 'loved', place: 'Plaça del Sol · Gràcia', song: 'Birds of a Feather', artist: 'Billie Eilish', note: 'A familiar corner, my favourite people, and time to stay.', photo: 'barcelona-people.jpg', letter: 'B', a: '#FF47B6', b: '#733454', x: 47, y: 36 },
  { mood: 'sad', place: 'Barceloneta at dusk', song: 'Saturn', artist: 'SZA', note: 'I missed home for a minute. The sea made room for it.', photo: 'barcelona-park.jpg', letter: 'S', a: '#2979FF', b: '#203a75', x: 65, y: 66 },
  { mood: 'lonely', place: 'Carrer de Verdi', song: 'ceilings', artist: 'Lizzy McAlpine', note: 'Walking the long way back so the evening would last.', photo: 'barcelona-campus.jpg', letter: 'C', a: '#A855F7', b: '#49316d', x: 56, y: 70 },
  { mood: 'stressed', place: 'Eixample · Gran Via', song: 'Von dutch', artist: 'Charli xcx', note: 'Too many tabs open. This one made the walk feel faster.', photo: 'barcelona-campus.jpg', letter: 'V', a: '#FF007F', b: '#70264d', x: 30, y: 45 },
  { mood: 'angry', place: 'El Raval · Carrer de la Cera', song: 'I Love You, I’m Sorry', artist: 'Gracie Abrams', note: 'I needed ten minutes alone before I could call back.', photo: 'barcelona-people.jpg', letter: 'I', a: '#FF1E42', b: '#722a39', x: 65, y: 52 },
  { mood: 'tired', place: 'Poblenou after midnight', song: 'End of Beginning', artist: 'Djo', note: 'Last train, low battery, still not ready for the day to end.', photo: 'barcelona-park.jpg', letter: 'E', a: '#B8FF00', b: '#536528', x: 40, y: 72 }
];

const canvas = document.querySelector('#globe');
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let radius = 0;
let baseYaw = -.14;
let yawOffset = 0;
let pitch = -.08;
let targetYawOffset = 0;
let targetPitch = -.08;
let pointerInside = false;
let projectedCities = [];
let hoveredCity = null;
let animationFrame;
let lastAnimationTime = 0;
let currentCity = null;
let savedCities = new Set();
try {
  savedCities = new Set(JSON.parse(window.localStorage.getItem('echoes-favourite-cities') || '[]'));
} catch (_) {
  savedCities = new Set();
}
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  return { x: width * .5 + radius * x, y: height * .5 - radius * tiltedY, z: tiltedZ };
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
  for (const city of cities) {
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
    const haloRadius = city.name === 'Barcelona' ? 20 : 14;
    const aura = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, haloRadius);
    aura.addColorStop(0, `${city.color}a8`);
    aura.addColorStop(.32, `${city.color}70`);
    aura.addColorStop(1, `${city.color}00`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(point.x, point.y, haloRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(point.x, point.y, city.name === 'Barcelona' ? 2.8 : 2.1, 0, Math.PI * 2);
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
  const easing = 1 - Math.exp(-elapsed / 145);
  yawOffset += (targetYawOffset - yawOffset) * easing;
  pitch += (targetPitch - pitch) * easing;
  const hit = cityAtPointer(lastPointerX, lastPointerY);
  hoveredCity = hit;
  canvas.style.cursor = hit ? 'pointer' : 'grab';
  animationFrame = window.requestAnimationFrame(renderGlobe);
}

const labelOffsets = {
  Barcelona: [-72, -12], Torino: [-48, -25], Sassuolo: [12, 15], Venezia: [13, -10], Paris: [-5, -24],
  Madrid: [-46, 14], Rome: [11, 18], Lisbon: [-48, 1], London: [-44, -24], Berlin: [12, -23],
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
  for (const entry of projectedCities) {
    const { point, labelX, labelY, labelWidth } = entry;
    const pointDistance = Math.hypot(point.x - x, point.y - y);
    const withinLabel = x >= labelX - 5 && x <= labelX + labelWidth + 7 && y >= labelY - 10 && y <= labelY + 11;
    if (pointDistance < 17 || withinLabel) return entry.city;
  }
  return null;
}

function openCityMap(city) {
  currentCity = city;
  const mapView = document.querySelector('#city-map-view');
  const isBarcelona = city.name === 'Barcelona';
  mapView.hidden = false;
  mapView.setAttribute('aria-hidden', 'false');
  document.body.classList.add('map-open');
  document.querySelector('#map-city-title').textContent = city.name;
  document.querySelector('#map-city-region').textContent = city.region.toUpperCase();
  document.querySelector('#map-city-subtitle').textContent = isBarcelona ? 'Ten moments, gathered in one city.' : `A schematic map of ${city.name}, ready for its first memory.`;
  const mapArt = document.querySelector('#city-map-art');
  mapArt.setAttribute('aria-label', `Map of ${city.name}`);
  mapArt.classList.toggle('is-generic', !isBarcelona);
  document.querySelectorAll('.map-area-label').forEach((label) => { label.hidden = !isBarcelona; });
  document.querySelector('#memory-markers').hidden = !isBarcelona;
  document.querySelector('#generic-map-message').hidden = isBarcelona;
  document.querySelector('#memory-card').hidden = true;
  document.querySelector('#memory-city').textContent = city.name;
  const saveCityButton = document.querySelector('#save-city');
  const isSaved = savedCities.has(city.name);
  saveCityButton.setAttribute('aria-pressed', String(isSaved));
  saveCityButton.textContent = isSaved ? '♥ saved' : '♡ save city';
  document.querySelectorAll('.memory-marker').forEach((marker) => {
    marker.classList.remove('is-active');
    marker.setAttribute('aria-pressed', 'false');
  });
  document.querySelector('#favourite-copy').textContent = `${city.name} is in your orbit. Save the moments you want to return to.`;
  document.querySelector('#close-map').focus({ preventScroll: true });
}

function renderMemoryMarkers() {
  const markers = document.querySelector('#memory-markers');
  memories.forEach((memory, index) => {
    const button = document.createElement('button');
    button.className = 'memory-marker';
    button.type = 'button';
    button.style.left = `${memory.x}%`;
    button.style.top = `${memory.y}%`;
    button.style.setProperty('--mood-color', emotionColors[memory.mood]);
    button.style.animationDelay = `${index * -.22}s`;
    button.setAttribute('aria-label', `${memory.mood} memory at ${memory.place}`);
    button.setAttribute('aria-pressed', 'false');
    button.title = `${memory.mood} · ${memory.place}`;
    button.addEventListener('click', () => showMemory(memory, button));
    markers.append(button);
  });
}

function showMemory(memory, marker) {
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
  const photo = document.querySelector('#memory-photo');
  photo.src = `assets/gallery/${memory.photo}`;
  photo.alt = `${memory.place}, Barcelona`;
  document.querySelector('#memory-song').textContent = memory.song;
  document.querySelector('#memory-artist').textContent = memory.artist;
  document.querySelector('#memory-note').textContent = `“${memory.note}”`;
  const mood = document.querySelector('#memory-mood');
  mood.innerHTML = `<i></i> ${memory.mood}`;
  mood.style.setProperty('--mood-color', emotionColors[memory.mood]);
  const cover = document.querySelector('#album-cover');
  cover.style.setProperty('--album-a', memory.a);
  cover.style.setProperty('--album-b', memory.b);
  cover.querySelector('.album-letter').textContent = memory.letter;
  cover.querySelector('small').textContent = memory.song.toUpperCase();
}

canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  lastPointerX = x;
  lastPointerY = y;
  pointerInside = true;
  targetYawOffset = (x / rect.width - .5) * 1.3;
  targetPitch = (y / rect.height - .5) * -.46;
});
canvas.addEventListener('pointerleave', () => {
  pointerInside = false;
  lastPointerX = -1000;
  lastPointerY = -1000;
  targetYawOffset = 0;
  targetPitch = -.08;
});
canvas.addEventListener('click', (event) => {
  const rect = canvas.getBoundingClientRect();
  const city = cityAtPointer(event.clientX - rect.left, event.clientY - rect.top);
  if (city) openCityMap(city);
});
canvas.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    openCityMap(hoveredCity || cities[0]);
  }
});
canvas.addEventListener('pointerdown', () => { canvas.style.cursor = 'grabbing'; });
canvas.addEventListener('pointerup', () => { canvas.style.cursor = hoveredCity ? 'pointer' : 'grab'; });

const cityAccessList = document.querySelector('#city-access-list');
cities.forEach((city) => {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = `${city.name}, ${city.region}`;
  button.addEventListener('click', () => openCityMap(city));
  item.append(button);
  cityAccessList.append(item);
});

renderMemoryMarkers();
fitGlobe();
window.addEventListener('resize', fitGlobe);
if (window.ResizeObserver) new ResizeObserver(fitGlobe).observe(canvas);
animationFrame = window.requestAnimationFrame(renderGlobe);

const searchToggle = document.querySelector('#search-toggle');
const favouriteToggle = document.querySelector('#favourite-toggle');
const profileToggle = document.querySelector('#profile-toggle');
const searchPanel = document.querySelector('#search-panel');
const favouritePanel = document.querySelector('#favourite-panel');
const profilePanel = document.querySelector('#profile-panel');
const searchInput = document.querySelector('#city-search');
const searchResults = document.querySelector('#search-results');
const panels = [searchPanel, favouritePanel, profilePanel];
const toggles = [searchToggle, favouriteToggle, profileToggle];

function closeUtilityPanels() {
  panels.forEach((panel) => { panel.hidden = true; });
  toggles.forEach((button) => button.setAttribute('aria-expanded', 'false'));
}

function renderFavourites() {
  const list = document.querySelector('#favourite-list');
  const copy = document.querySelector('#favourite-copy');
  list.replaceChildren();
  copy.textContent = savedCities.size ? `${savedCities.size} ${savedCities.size === 1 ? 'city' : 'cities'} kept close.` : 'Open a city map and save it to keep it close.';
  cities.filter((city) => savedCities.has(city.name)).forEach((city) => {
    const button = document.createElement('button');
    button.className = 'favourite-city';
    button.type = 'button';
    button.textContent = `${city.name}  ↗`;
    button.addEventListener('click', () => { openCityMap(city); closeUtilityPanels(); });
    list.append(button);
  });
}

document.querySelector('#save-city').addEventListener('click', () => {
  if (!currentCity) return;
  if (savedCities.has(currentCity.name)) savedCities.delete(currentCity.name);
  else savedCities.add(currentCity.name);
  try { window.localStorage.setItem('echoes-favourite-cities', JSON.stringify([...savedCities])); } catch (_) { /* Keep favourites for this visit. */ }
  const button = document.querySelector('#save-city');
  const isSaved = savedCities.has(currentCity.name);
  button.setAttribute('aria-pressed', String(isSaved));
  button.textContent = isSaved ? '♥ saved' : '♡ save city';
  renderFavourites();
});

function togglePanel(button, panel) {
  const shouldOpen = panel.hidden;
  closeUtilityPanels();
  panel.hidden = !shouldOpen;
  button.setAttribute('aria-expanded', String(shouldOpen));
  if (shouldOpen && panel === searchPanel) searchInput.focus();
}

searchToggle.addEventListener('click', () => togglePanel(searchToggle, searchPanel));
favouriteToggle.addEventListener('click', () => { renderFavourites(); togglePanel(favouriteToggle, favouritePanel); });
profileToggle.addEventListener('click', () => togglePanel(profileToggle, profilePanel));

function updateSearchResults() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  searchResults.replaceChildren();
  if (!query) return;
  const matches = cities.filter((city) => `${city.name} ${city.region}`.toLocaleLowerCase().includes(query)).slice(0, 7);
  matches.forEach((city) => {
    const button = document.createElement('button');
    button.className = 'search-result';
    button.type = 'button';
    button.innerHTML = `<span>${city.name}</span><small>${city.region}</small>`;
    button.addEventListener('click', () => { openCityMap(city); closeUtilityPanels(); });
    searchResults.append(button);
  });
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.textContent = 'No city found yet.';
    searchResults.append(empty);
  }
}

searchInput.addEventListener('input', updateSearchResults);
searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') searchResults.querySelector('.search-result')?.click();
  if (event.key === 'Escape') closeUtilityPanels();
});
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.site-header')) closeUtilityPanels();
});

document.querySelector('#close-map').addEventListener('click', () => {
  const mapView = document.querySelector('#city-map-view');
  mapView.hidden = true;
  mapView.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('map-open');
  canvas.focus?.({ preventScroll: true });
});
document.querySelector('#close-memory').addEventListener('click', () => {
  document.querySelector('#memory-card').hidden = true;
  document.querySelectorAll('.memory-marker').forEach((marker) => {
    marker.classList.remove('is-active');
    marker.setAttribute('aria-pressed', 'false');
  });
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeUtilityPanels();
    if (!document.querySelector('#city-map-view').hidden) document.querySelector('#close-map').click();
    else document.querySelector('#memory-card').hidden = true;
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

window.addEventListener('beforeunload', () => window.cancelAnimationFrame(animationFrame));
