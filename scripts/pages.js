window.EchoesPinsReady.then(() => {
  const { cities, memories, emotions, emotionColors, musicExamples } = window.EchoesData;
  const content = document.querySelector('#page-content');
  const page = document.body.dataset.page;
  const exploreDestination = { project: window.EchoesPageUrl('project.html'), emotions: window.EchoesPageUrl('emotions.html'), emotion: window.EchoesPageUrl('emotions.html'), map: window.EchoesPageUrl('map.html') }[page];
  if (exploreDestination) {
    document.querySelectorAll('.explore-nav a').forEach((item) => {
      if (item.href === exploreDestination) item.setAttribute('aria-current', 'page');
    });
  }
  const readList = (key) => {
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  };
  const writeList = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* Keep the current view usable if storage is unavailable. */ }
  };
  const userMemories = readList('echoes-user-memories');
  userMemories.push(...window.EchoesSharedPins.filter((memory) => memory.isOwner));
  const allMemories = [...memories, ...userMemories, ...window.EchoesSharedPins.filter((memory) => !memory.isOwner)];
  allMemories.filter((memory) => !memories.includes(memory)).forEach((memory) => {
    if (!memory.city || cities.some((city) => city.name.toLocaleLowerCase() === memory.city.toLocaleLowerCase())) return;
    cities.push({
      id: memory.cityId || `saved:${memory.city.toLocaleLowerCase()}`,
      name: memory.city,
      region: memory.cityRegion || memory.cityCountry || 'Added by you',
      country: memory.cityCountry || '',
      lat: Number.isFinite(memory.cityLat) ? memory.cityLat : null,
      lon: Number.isFinite(memory.cityLon) ? memory.cityLon : null,
      color: memory.a || emotionColors.loved
    });
  });
  const savedCities = new Set(readList('echoes-favourite-cities'));
  const savedTracks = new Set(readList('echoes-favorite-tracks'));
  const savedPins = new Set(readList('echoes-favourite-pins'));
  const params = new URLSearchParams(location.search);

  document.querySelector('#search-toggle').addEventListener('click', () => { location.href = window.EchoesPageUrl('search.html'); });
  document.querySelector('#favourite-toggle').addEventListener('click', () => { location.href = window.EchoesPageUrl('favourites.html'); });
  document.querySelector('#profile-toggle').addEventListener('click', () => { location.href = window.EchoesPageUrl('profile.html'); });
  document.querySelector('#add-pin-toggle').addEventListener('click', () => { location.href = window.EchoesHomeUrl('index.html?addPin=1'); });

  const node = (tag, className = '', text = '') => {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== '') item.textContent = text;
    return item;
  };
  const link = (href, className, text) => {
    const item = node('a', className, text);
    item.href = href;
    return item;
  };
  const cityUrl = (cityName, memoryId = '') => `${window.EchoesHomeUrl("index.html")}?city=${encodeURIComponent(cityName)}${memoryId ? `&memory=${encodeURIComponent(memoryId)}` : ''}`;
  const memoriesFor = (cityName) => allMemories.filter((memory) => memory.city === cityName);
  const emotionById = (id) => emotions.find((emotion) => emotion.id === id) || emotions[0];
  const spotifyUrl = (item, embed = false) => `https://open.spotify.com/${embed ? 'embed/' : ''}${item.spotifyType}/${item.spotifyId}${embed ? '?utm_source=generator&theme=0' : ''}`;
  const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const addPageHeading = (kicker, title, intro) => {
    const heading = node('header', 'content-heading');
    heading.append(node('p', 'eyebrow', kicker), node('h1', '', title), node('p', 'content-lede', intro));
    content.append(heading);
  };
  const addSection = (parent, title, eyebrow = '') => {
    const section = node('section', 'content-section');
    if (eyebrow) section.append(node('p', 'eyebrow', eyebrow));
    section.append(node('h2', '', title));
    parent.append(section);
    return section;
  };
  const createMomentLink = (memory, extraClass = '') => {
    const moment = link(cityUrl(memory.city, memory.id), `moment-link ${extraClass}`.trim(), '');
    const mood = emotionById(memory.mood);
    moment.style.setProperty('--mood-color', mood.color);
    moment.append(node('span', 'moment-dot'), node('span', 'moment-copy', `${memory.song} · ${memory.city}`), node('small', '', mood.label), node('span', 'moment-arrow', '↗'));
    return moment;
  };
  const drawMapCard = (city, withMoments = true, pinCountOverride = null) => {
    const cityMemories = memoriesFor(city.name);
    const card = link(cityUrl(city.name, cityMemories[0]?.id || ''), 'city-card', '');
    const map = node('span', 'mini-map-art');
    map.setAttribute('aria-hidden', 'true');
    const seed = (city.name.length * 17) % 80;
    map.style.setProperty('--map-turn', `${seed - 40}deg`);
    map.style.setProperty('--map-glow', city.color);
    map.append(node('i'), node('i'), node('i'));
    const copy = node('span', 'city-card-copy');
    copy.append(node('strong', '', city.name), node('small', '', city.region));
    const pinCount = Number.isFinite(pinCountOverride) ? pinCountOverride : cityMemories.length;
    card.append(map, copy, node('span', 'city-pin-count', `${pinCount} ${pinCount === 1 ? 'pin' : 'pins'} ↗`));
    if (withMoments && cityMemories.length) {
      const tags = node('span', 'city-mood-tags');
      for (const memory of cityMemories.slice(0, 4)) {
        const mood = emotionById(memory.mood);
        const tag = node('i', '', mood.label);
        tag.style.setProperty('--mood-color', mood.color);
        tags.append(tag);
      }
      card.append(tags);
    }
    return card;
  };
  const createTrackCard = (item, options = {}) => {
    const card = node('article', 'track-card');
    const cover = node('div', 'track-cover', item.title.slice(0, 1).toUpperCase());
    cover.style.setProperty('--cover-color', options.color || emotionColors.loved);
    cover.append(node('small', '', item.kind.toUpperCase()));
    const copy = node('div', 'track-card-copy');
    copy.append(node('p', 'track-kicker', item.kind === 'genre' ? 'A SOUND FOR THE CITY' : 'IN THE COLLECTIVE ATLAS'), node('h3', '', item.title), node('p', '', item.artist));
    const actions = node('div', 'track-actions');
    const save = node('button', 'text-button save-track', savedTracks.has(item.id) ? '♥ saved' : '♡ save');
    save.type = 'button';
    save.setAttribute('aria-pressed', String(savedTracks.has(item.id)));
    save.addEventListener('click', () => {
      if (savedTracks.has(item.id)) savedTracks.delete(item.id); else savedTracks.add(item.id);
      writeList('echoes-favorite-tracks', [...savedTracks]);
      save.textContent = savedTracks.has(item.id) ? '♥ saved' : '♡ save';
      save.setAttribute('aria-pressed', String(savedTracks.has(item.id)));
    });
    const open = link(spotifyUrl(item), 'text-button', 'Open Spotify ↗');
    open.target = '_blank';
    open.rel = 'noopener noreferrer';
    actions.append(save, open);
    copy.append(actions);
    card.append(cover, copy);
    const player = document.createElement('iframe');
    player.className = 'spotify-player';
    player.src = spotifyUrl(item, true);
    player.title = `Spotify preview: ${item.title} by ${item.artist}`;
    player.loading = 'lazy';
    player.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    card.append(player);
    return card;
  };
  const resolveEmotion = (query) => {
    const normalized = normalize(query);
    if (!normalized) return null;
    const exact = emotions.find((emotion) => normalize(emotion.id) === normalized || normalize(emotion.label) === normalized || emotion.aliases.some((alias) => normalize(alias) === normalized));
    if (exact) return { emotion: exact, matchedAlias: ![exact.id, exact.label.toLowerCase()].includes(normalized) };
    const partial = emotions.find((emotion) => [emotion.id, emotion.label, ...emotion.aliases].some((alias) => normalize(alias).includes(normalized) || normalized.includes(normalize(alias))));
    if (partial) return { emotion: partial, matchedAlias: true };
    if (normalized.length < 5) return null;
    const distance = (a, b) => {
      const row = Array.from({ length: b.length + 1 }, (_, index) => index);
      for (let i = 1; i <= a.length; i += 1) {
        let previous = row[0];
        row[0] = i;
        for (let j = 1; j <= b.length; j += 1) {
          const old = row[j];
          row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
          previous = old;
        }
      }
      return row[b.length];
    };
    let closest = null;
    let best = 3;
    for (const emotion of emotions) for (const term of [emotion.id, emotion.label, ...emotion.aliases]) {
      const score = distance(normalized, normalize(term));
      if (score < best) { best = score; closest = emotion; }
    }
    return closest ? { emotion: closest, matchedAlias: true } : null;
  };

  function renderMap() {
    addPageHeading('01 / THE COLLECTIVE MAP', 'Everywhere holds a moment.', 'Choose a city to enter its map. Search by city, country, region or feeling.');
    const search = node('input', 'catalog-search');
    search.type = 'search';
    search.placeholder = 'Search city or country…';
    search.setAttribute('aria-label', 'Filter cities by city, country or region');
    const filters = node('div', 'catalog-toolbar');
    const count = node('span', 'quiet-label', `${cities.length} places in the atlas`);
    filters.append(search, count);
    content.append(filters);
    const grid = node('div', 'city-grid');
    const render = () => {
      const query = normalize(search.value);
      const results = cities.filter((city) => normalize(`${city.name} ${city.region} ${city.country}`).includes(query));
      grid.replaceChildren(...results.map((city) => drawMapCard(city)));
      count.textContent = `${results.length} ${results.length === 1 ? 'place' : 'places'} in the atlas`;
    };
    search.addEventListener('input', render);
    render();
    content.append(grid);
    const country = params.get('country');
    if (country) { search.value = country; render(); }
  }

  function renderProject() {
    addPageHeading('THE THREAD BETWEEN US', 'A place. A song. A feeling.', 'Echoes in the Cities is a shared atlas where the geography of everyday life meets the music we carry.');
    const geography = addSection(content, 'Every city knows something about you', '02 / THE GEOGRAPHY OF ME');
    geography.classList.add('project-geography');
    geography.append(node('p', 'content-lede', 'A place keeps a version of us: a voice, a song, a feeling that returns when we find our way back.'));
    const story = node('div', 'project-story-grid');
    const steps = [
      ['01', 'Choose a place', 'Move around the world and open a city. Each map gathers the moments people have left there.'],
      ['02', 'Leave a trace', 'Connect a street, a song and one of ten emotions. A short note keeps the moment human.'],
      ['03', 'Follow the echoes', 'Search the music or the feeling. See where else it appears and how one mood travels between people.']
    ];
    for (const [number, title, description] of steps) {
      const card = node('article', 'story-card');
      card.append(node('span', 'story-number', number), node('h2', '', title), node('p', '', description));
      story.append(card);
    }
    content.append(story);
    const links = node('div', 'feature-links');
    links.append(link(window.EchoesPageUrl('map.html'), 'feature-link', 'Enter the map ↗'), link(window.EchoesPageUrl('emotions.html'), 'feature-link', 'Meet the emotions ↗'), link(window.EchoesPageUrl('search.html'), 'feature-link', 'Search a song or a place ↗'), link(window.EchoesPageUrl('profile.html'), 'feature-link', 'Browse the photo gallery ↗'));
    content.append(links);
  }

  function renderEmotions() {
    addPageHeading('THE EMOTIONAL PALETTE', 'Ten ways to feel a place.', 'A shared vocabulary for the moments that music and cities leave behind.');
    const groups = ['Positive', 'Negative'];
    for (const group of groups) {
      const section = addSection(content, group, group === 'Positive' ? '01 / OPENING UP' : '02 / TURNING INWARD');
      const grid = node('div', 'emotion-grid');
      emotions.filter((emotion) => emotion.group === group).forEach((emotion) => {
        const card = link(`${window.EchoesPageUrl('emotion.html')}?mood=${encodeURIComponent(emotion.id)}`, 'emotion-card', '');
        card.style.setProperty('--mood-color', emotion.color);
        card.append(node('span', 'emotion-swatch'), node('p', 'emotion-group', emotion.group), node('h3', '', emotion.label), node('p', 'emotion-description', emotion.description), node('span', 'card-arrow', 'Explore this feeling ↗'));
        grid.append(card);
      });
      section.append(grid);
    }
  }

  function renderEmotion() {
    const rawMood = params.get('from') || params.get('q') || params.get('mood') || 'happy';
    const result = resolveEmotion(rawMood) || { emotion: emotionById(rawMood), matchedAlias: false };
    const emotion = result.emotion;
    document.body.style.setProperty('--page-accent', emotion.color);
    addPageHeading(`${emotion.group.toUpperCase()} / A SHARED FEELING`, emotion.label.toLowerCase(), emotion.description);
    if (result.matchedAlias) {
      const match = node('p', 'match-note', `“${rawMood}” is closest to ${emotion.label.toLowerCase()} in this palette.`);
      content.append(match);
    }
    const section = addSection(content, 'Where have I felt this way?', 'YOUR PERSONAL ATLAS');
    const related = allMemories.filter((memory) => memory.mood === emotion.id);
    const moments = node('div', 'moment-list');
    moments.id = 'personal-emotion-moments';
    const personalMore = node('button', 'profile-discover-more', 'Discover more');
    personalMore.type = 'button';
    personalMore.setAttribute('aria-controls', moments.id);
    let personalExpanded = false;
    const renderPersonalMoments = () => {
      moments.replaceChildren();
      if (related.length) related.slice(0, personalExpanded ? related.length : 4).forEach((memory) => moments.append(createMomentLink(memory)));
      else moments.append(node('p', 'empty-note', 'No memory pins with this feeling yet. Add the first one to the map.'));
      personalMore.hidden = related.length <= 4;
      personalMore.textContent = personalExpanded ? 'Show less' : 'Discover more';
      personalMore.setAttribute('aria-expanded', String(personalExpanded));
    };
    personalMore.addEventListener('click', () => { personalExpanded = !personalExpanded; renderPersonalMoments(); });
    section.append(moments, personalMore);
    renderPersonalMoments();
    const citiesSection = addSection(content, 'City signals', 'ACROSS THE GLOBE');
    const cityGrid = node('div', 'city-grid city-grid-compact');
    cityGrid.id = 'global-emotion-signals';
    const moodIndex = emotions.findIndex((item) => item.id === emotion.id);
    const matchingCities = Array.from({ length: 16 }, (_, index) => {
      const city = cities[(moodIndex * 5 + index * 7) % cities.length];
      return {
        ...city,
        color: emotion.color,
        pinCount: 8 + ((moodIndex * 19 + index * 13) % 87)
      };
    });
    const globalMore = node('button', 'profile-discover-more', 'Discover more');
    globalMore.type = 'button';
    globalMore.setAttribute('aria-controls', cityGrid.id);
    let globalExpanded = false;
    const renderGlobalSignals = () => {
      cityGrid.replaceChildren(...matchingCities.slice(0, globalExpanded ? matchingCities.length : 4).map((city) => drawMapCard(city, false, city.pinCount)));
      globalMore.hidden = matchingCities.length <= 4;
      globalMore.textContent = globalExpanded ? 'Show less' : 'Discover more';
      globalMore.setAttribute('aria-expanded', String(globalExpanded));
    };
    globalMore.addEventListener('click', () => { globalExpanded = !globalExpanded; renderGlobalSignals(); });
    renderGlobalSignals();
    citiesSection.append(cityGrid);
    citiesSection.append(globalMore);
    const note = node('p', 'quiet-note', 'Illustrative community data for this prototype. Pin counts are examples; open a city to explore its map.');
    citiesSection.append(note);
  }

  function renderSearch() {
    addPageHeading('SEARCH THE ATLAS', 'What are you carrying?', 'Find a place, a sound or a feeling. Every result leads back to the shared map.');
    const form = node('form', 'search-form');
    const input = node('input', 'search-main-input');
    input.type = 'search';
    input.name = 'q';
    input.placeholder = 'Try Barcelona, LUX, techno, euforico…';
    input.value = params.get('q') || '';
    input.setAttribute('aria-label', 'Search cities, countries, music, artists, albums, genres or emotions');
    const submit = node('button', 'place-pin-button', 'Search ↗');
    submit.type = 'submit';
    form.append(input, submit);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const q = input.value.trim();
      if (q) location.href = `${window.EchoesPageUrl('search.html')}?q=${encodeURIComponent(q)}`;
    });
    content.append(form);
    const examples = node('div', 'search-examples');
    examples.append(node('span', 'quiet-label', 'Try an example'));
    for (const text of ['Don’t Look Back in Anger', 'Harry Styles', 'LUX', 'techno', 'euforico']) examples.append(link(`${window.EchoesPageUrl('search.html')}?q=${encodeURIComponent(text)}`, 'example-chip', text));
    content.append(examples);
    const results = node('div', 'search-results-page');
    content.append(results);
    const query = params.get('q') || '';
    if (!query) return;
    const normalized = normalize(query);
    const foundCities = cities.filter((city) => normalize(`${city.name} ${city.region} ${city.country}`).includes(normalized));
    if (foundCities.length) {
      const exact = foundCities.find((city) => normalize(city.name) === normalized);
      const section = addSection(results, exact ? `The map of ${exact.name}` : 'Places in this search', 'PLACE RESULTS');
      const grid = node('div', 'city-grid city-grid-compact');
      (exact ? [exact] : foundCities).forEach((city) => grid.append(drawMapCard(city)));
      section.append(grid);
    }
    const music = musicExamples.find((item) => item.terms.some((term) => normalize(term) === normalized || normalize(term).includes(normalized) || normalized.includes(normalize(term))));
    const memoryMatches = allMemories.filter((memory) => normalize(`${memory.song} ${memory.artist} ${memory.album || ''} ${memory.genre || ''}`).includes(normalized));
    if (music) {
      const section = addSection(results, 'Listen, then follow the place', 'MUSIC RESULTS');
      section.append(createTrackCard(music, { color: memories.find((memory) => music.mapCities.includes(memory.city)) ? emotionById(memories.find((memory) => music.mapCities.includes(memory.city)).mood).color : emotionColors.loved }));
      const mapLinks = node('div', 'moment-list');
      const related = allMemories.filter((memory) => music.mapCities.includes(memory.city));
      related.forEach((memory) => mapLinks.append(createMomentLink(memory)));
      if (!related.length) music.mapCities.forEach((cityName) => {
        const city = cities.find((item) => item.name === cityName);
        if (city) mapLinks.append(link(cityUrl(cityName), 'moment-link', `Open ${cityName} map ↗`));
      });
      section.append(node('h3', 'subheading', 'Connected map moments'), mapLinks);
    }
    if (!music && memoryMatches.length) {
      const section = addSection(results, 'This sound has a place in the atlas', 'CONNECTED MEMORY');
      memoryMatches.forEach((memory) => section.append(createMomentLink(memory)));
      const spotifySearch = link(`https://open.spotify.com/search/${encodeURIComponent(query)}`, 'text-button spotify-search-link', 'Search this sound on Spotify ↗');
      spotifySearch.target = '_blank';
      spotifySearch.rel = 'noopener noreferrer';
      section.append(spotifySearch);
    }
    const resolved = resolveEmotion(query);
    if (resolved) results.append(link(`${window.EchoesPageUrl('emotion.html')}?mood=${encodeURIComponent(resolved.emotion.id)}&from=${encodeURIComponent(query)}`, 'emotion-result', `Explore ${resolved.emotion.label.toLowerCase()} ↗`));
    if (!foundCities.length && !music && !resolved) results.append(node('p', 'empty-note', 'No exact match yet. Try a city, song, artist, album, genre or one of the ten emotions.'));
  }

  function renderFavourites() {
    addPageHeading('YOUR ORBIT', 'What you return to.', 'A living collection of saved music, favourite places and feelings that keep appearing.');
    const pinsSection = addSection(content, 'Saved pins', 'MEMORIES TO RETURN TO');
    const pinControls = node('div', 'pin-sort-controls');
    pinControls.append(node('label', '', 'View'));
    const pinSort = document.createElement('select');
    pinSort.setAttribute('aria-label', 'Order favourite pins');
    const newest = node('option', '', 'Newest · latest songs added');
    newest.value = 'newest';
    const oldest = node('option', '', 'Oldest · first songs added');
    oldest.value = 'oldest';
    pinSort.append(newest, oldest);
    pinControls.append(pinSort);
    const pinList = node('div', 'favorite-pin-list');
    const pinMore = node('button', 'profile-discover-more', 'Discover more');
    pinMore.type = 'button';
    let pinsExpanded = false;
    const favoritePinRecords = [...savedPins].map((id) => allMemories.find((memory) => memory.id === id)).filter(Boolean);
    const renderPins = () => {
      pinList.replaceChildren();
      const sorted = favoritePinRecords.map((memory, index) => ({ memory, index, time: Date.parse(memory.createdAt || '') })).sort((a, b) => {
        const timeA = Number.isFinite(a.time) ? a.time : a.index;
        const timeB = Number.isFinite(b.time) ? b.time : b.index;
        return pinSort.value === 'oldest' ? timeA - timeB : timeB - timeA;
      });
      if (!sorted.length) {
        pinList.append(node('p', 'empty-note', 'No saved pins yet. Open a city, tap a pin and use the heart to keep that moment here.'));
        pinMore.hidden = true;
        return;
      }
      sorted.slice(0, pinsExpanded ? sorted.length : 4).forEach(({ memory }) => {
        const mood = emotionById(memory.mood);
        const item = link(cityUrl(memory.city, memory.id), 'favorite-pin-row', '');
        item.style.setProperty('--mood-color', mood.color);
        const cover = node('span', 'favorite-pin-cover', (memory.album || memory.song).slice(0, 1).toUpperCase());
        cover.style.setProperty('--cover-color', mood.color);
        cover.append(node('small', '', (memory.album || memory.song).toUpperCase()));
        const copy = node('span', 'favorite-pin-copy', '');
        copy.append(node('strong', '', memory.song), node('small', '', `${memory.artist} · ${memory.city}`), node('small', 'favorite-pin-place', `${memory.place} · ${mood.label.toLowerCase()}`));
        item.append(cover, copy, node('span', 'moment-arrow', '↗'));
        pinList.append(item);
      });
      pinMore.hidden = sorted.length <= 4;
      pinMore.textContent = pinsExpanded ? 'Show less' : 'Discover more';
      pinMore.setAttribute('aria-expanded', String(pinsExpanded));
    };
    pinSort.addEventListener('change', renderPins);
    pinMore.addEventListener('click', () => { pinsExpanded = !pinsExpanded; renderPins(); });
    pinsSection.append(pinControls, pinList, pinMore);
    renderPins();
    const savedPlaces = addSection(content, 'Places kept close', 'FAVOURITE CITIES');
    const placeGrid = node('div', 'city-grid city-grid-compact');
    const savedPlaceList = [...savedCities].reverse().map((name) => cities.find((city) => city.name === name)).filter(Boolean);
    const placeList = savedPlaceList.length ? savedPlaceList : ['Barcelona', 'Torino', 'Venezia', 'Paris'].map((name) => cities.find((city) => city.name === name)).filter(Boolean);
    const placeMore = node('button', 'profile-discover-more', 'Discover more');
    placeMore.type = 'button';
    let placesExpanded = false;
    const renderPlaces = () => {
      placeGrid.replaceChildren(...placeList.slice(0, placesExpanded ? placeList.length : 4).map((city) => drawMapCard(city, savedPlaceList.length > 0)));
      placeMore.hidden = placeList.length <= 4;
      placeMore.textContent = placesExpanded ? 'Show less' : 'Discover more';
      placeMore.setAttribute('aria-expanded', String(placesExpanded));
    };
    placeMore.addEventListener('click', () => { placesExpanded = !placesExpanded; renderPlaces(); });
    savedPlaces.append(placeGrid, placeMore);
    renderPlaces();
    const musicSection = addSection(content, 'Music on repeat', 'SAVED TRACKS & ARTISTS');
    const musicGrid = node('div', 'track-grid');
    const savedExamples = [...savedTracks].reverse().map((id) => musicExamples.find((item) => item.id === id)).filter(Boolean);
    const musicList = savedExamples.length ? savedExamples : musicExamples;
    const musicMore = node('button', 'profile-discover-more', 'Discover more');
    musicMore.type = 'button';
    let musicExpanded = false;
    const renderMusic = () => {
      musicGrid.replaceChildren(...musicList.slice(0, musicExpanded ? musicList.length : 4).map((item) => createTrackCard(item)));
      musicMore.hidden = musicList.length <= 4;
      musicMore.textContent = musicExpanded ? 'Show less' : 'Discover more';
      musicMore.setAttribute('aria-expanded', String(musicExpanded));
    };
    musicMore.addEventListener('click', () => { musicExpanded = !musicExpanded; renderMusic(); });
    musicSection.append(musicGrid, musicMore);
    renderMusic();
    const feelingSection = addSection(content, 'Feelings that recur', 'THE COLOUR OF YOUR MOMENTS');
    const counts = emotions.map((emotion) => ({ emotion, count: allMemories.filter((memory) => memory.mood === emotion.id).length })).sort((a, b) => b.count - a.count);
    const feelingGrid = node('div', 'feeling-rhythm');
    counts.forEach(({ emotion, count }) => {
      const item = link(`${window.EchoesPageUrl('emotion.html')}?mood=${emotion.id}`, 'feeling-count', '');
      item.style.setProperty('--mood-color', emotion.color);
      item.append(node('i'), node('strong', '', emotion.label), node('small', '', `${count} ${count === 1 ? 'moment' : 'moments'}`));
      feelingGrid.append(item);
    });
    feelingSection.append(feelingGrid);
  }

  function renderProfile() {
    addPageHeading('A PERSONAL ATLAS', 'Alice Liviero, 22.', 'Based in: Torino');
    const summary = node('div', 'profile-summary');
    const personalPlaces = new Set(['Barcelona', 'Torino', 'Paris', 'Venezia', 'Sassuolo']);
    const personalMemories = memories.filter((memory) => personalPlaces.has(memory.city));
    const personalAtlas = [...personalMemories, ...userMemories];
    const pinCount = personalMemories.length + userMemories.length;
    summary.append(node('div', 'profile-stat', ''), node('div', 'profile-stat', ''));
    summary.children[0].append(node('strong', '', String(pinCount)), node('span', '', 'pins in the atlas'));
    summary.children[1].append(node('strong', '', String(new Set([...personalMemories.map((memory) => memory.city), ...userMemories.map((memory) => memory.city)]).size)), node('span', '', 'places with memories'));
    content.append(summary);
    const memoryRank = (memory, index) => {
      const savedAt = Date.parse(memory.createdAt || '');
      return Number.isFinite(savedAt) ? savedAt : index;
    };
    const makeOrderControl = (ariaLabel) => {
      const label = node('label', 'profile-sort-control');
      label.append(node('span', '', 'ORDER'));
      const select = node('select');
      select.setAttribute('aria-label', ariaLabel);
      [['newest', 'Most recent'], ['oldest', 'Oldest first']].forEach(([value, title]) => {
        const option = node('option', '', title);
        option.value = value;
        select.append(option);
      });
      label.append(select);
      return { label, select };
    };
    const addSectionControls = (section, picker) => {
      const title = section.querySelector('h2');
      const controls = node('div', 'profile-section-controls');
      title.replaceWith(controls);
      controls.append(title, picker.label);
    };
    const sortByAge = (items, order) => items.slice().sort((a, b) => order === 'oldest'
      ? a.rank - b.rank || a.index - b.index
      : b.rank - a.rank || b.index - a.index);

    const placeSection = addSection(content, 'Places I have visited', 'A FEW MAPS FROM THE JOURNEY');
    const placePicker = makeOrderControl('Order places from newest to oldest or oldest to newest');
    addSectionControls(placeSection, placePicker);
    const placeGrid = node('div', 'city-grid city-grid-compact');
    placeGrid.id = 'profile-place-grid';
    const placeMore = node('button', 'profile-discover-more', 'Discover more');
    placeMore.type = 'button';
    placeMore.setAttribute('aria-controls', placeGrid.id);
    let placesExpanded = false;
    const personalPlaceKeys = new Set([...personalPlaces, ...userMemories.map((memory) => memory.city).filter(Boolean)].map(normalize));
    const placeRanks = new Map();
    personalAtlas.forEach((memory, index) => {
      const key = normalize(memory.city || '');
      if (!key || !personalPlaceKeys.has(key)) return;
      const rank = memoryRank(memory, index);
      const current = placeRanks.get(key);
      if (!current || rank > current.rank) placeRanks.set(key, { name: memory.city, rank, index });
    });
    const visited = [...placeRanks.values()].flatMap((record) => {
      const city = cities.find((item) => normalize(item.name) === normalize(record.name));
      return city ? [{ city, rank: record.rank, index: record.index }] : [];
    });
    const renderPlaces = () => {
      const ordered = sortByAge(visited, placePicker.select.value);
      placeGrid.replaceChildren(...ordered.slice(0, placesExpanded ? ordered.length : 4).map(({ city }) => drawMapCard(city)));
      placeMore.hidden = ordered.length <= 4;
      placeMore.textContent = placesExpanded ? 'Show less' : 'Discover more';
      placeMore.setAttribute('aria-expanded', String(placesExpanded));
    };
    placePicker.select.addEventListener('change', renderPlaces);
    placeMore.addEventListener('click', () => { placesExpanded = !placesExpanded; renderPlaces(); });
    placeSection.append(placeGrid, placeMore);
    renderPlaces();

    const musicSection = addSection(content, 'Songs left behind', 'MUSIC IN THE MOMENTS');
    const songPicker = makeOrderControl('Order songs from newest to oldest or oldest to newest');
    addSectionControls(musicSection, songPicker);
    const songGrid = node('div', 'profile-song-grid');
    songGrid.id = 'profile-song-grid';
    const songMore = node('button', 'profile-discover-more', 'Discover more');
    songMore.type = 'button';
    songMore.setAttribute('aria-controls', songGrid.id);
    let songsExpanded = false;
    const songsByKey = new Map();
    personalAtlas.forEach((memory, index) => {
      const key = `${normalize(memory.song || '')}::${normalize(memory.artist || '')}`;
      if (!memory.song || songsByKey.has(key) && songsByKey.get(key).rank >= memoryRank(memory, index)) return;
      songsByKey.set(key, { memory, rank: memoryRank(memory, index), index });
    });
    const songs = [...songsByKey.values()];
    const renderSongs = () => {
      const ordered = sortByAge(songs, songPicker.select.value);
      songGrid.replaceChildren();
      ordered.slice(0, songsExpanded ? ordered.length : 4).forEach(({ memory }) => {
      const song = node('a', 'profile-song', '');
      const mood = emotionById(memory.mood);
      const cover = node('span', 'profile-album-cover', memory.letter || memory.song.slice(0, 1).toUpperCase());
      cover.style.setProperty('--cover-color', mood.color);
      const copy = node('span', '', '');
      copy.append(node('strong', '', memory.song), node('small', '', `${memory.artist} · ${memory.city}`));
      song.href = `${window.EchoesPageUrl('search.html')}?q=${encodeURIComponent(memory.song)}`;
      song.append(cover, copy, node('i', '', '↗'));
      songGrid.append(song);
      });
      songMore.hidden = ordered.length <= 4;
      songMore.textContent = songsExpanded ? 'Show less' : 'Discover more';
      songMore.setAttribute('aria-expanded', String(songsExpanded));
    };
    songPicker.select.addEventListener('change', renderSongs);
    songMore.addEventListener('click', () => { songsExpanded = !songsExpanded; renderSongs(); });
    musicSection.append(songGrid, songMore);
    renderSongs();

    const photos = personalAtlas
      .filter((memory) => memory.city === 'Barcelona' && memory.photo)
      .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    const gallerySection = addSection(content, 'Photographs I carry', `${photos.length} MOMENTS / BARCELONA`);
    const galleryTitle = gallerySection.querySelector('h2');
    const galleryHeading = node('div', 'profile-photo-heading');
    galleryTitle.replaceWith(galleryHeading);
    galleryHeading.append(galleryTitle, node('span', 'profile-photo-hint', 'DRAG OR SCROLL SIDEWAYS'));
    const gallery = node('div', 'profile-photo-grid');
    photos.forEach((memory, index) => {
      const figure = node('figure', `profile-photo photo-${index + 1}`);
      const image = document.createElement('img');
      image.src = memory.photo.startsWith('data:') ? memory.photo : window.EchoesHomeUrl(`assets/gallery/${memory.photo}`);
      image.alt = `${memory.place}, Barcelona${memory.date ? `, ${memory.date}` : ''}`;
      image.loading = 'lazy';
      const caption = `${memory.place}${memory.date ? ` · ${memory.date}` : ''}`;
      figure.append(image, node('figcaption', '', caption));
      gallery.append(figure);
    });
    const galleryWindow = node('div', 'profile-photo-window');
    galleryWindow.tabIndex = 0;
    galleryWindow.setAttribute('aria-label', `Photo gallery with ${photos.length} Barcelona memories. Scroll horizontally to explore all photographs.`);
    galleryWindow.append(gallery);
    gallerySection.append(galleryWindow);
    galleryWindow.addEventListener('wheel', (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const next = galleryWindow.scrollLeft + event.deltaY;
      const max = galleryWindow.scrollWidth - galleryWindow.clientWidth;
      if (next >= 0 && next <= max) {
        event.preventDefault();
        galleryWindow.scrollLeft = next;
      }
    }, { passive: false });
    let dragStartX = 0;
    let dragScrollLeft = 0;
    let dragging = false;
    galleryWindow.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      dragging = true;
      dragStartX = event.clientX;
      dragScrollLeft = galleryWindow.scrollLeft;
      galleryWindow.classList.add('is-dragging');
      galleryWindow.setPointerCapture(event.pointerId);
    });
    galleryWindow.addEventListener('pointermove', (event) => {
      if (dragging) galleryWindow.scrollLeft = dragScrollLeft - (event.clientX - dragStartX);
    });
    const stopPhotoDrag = () => {
      dragging = false;
      galleryWindow.classList.remove('is-dragging');
    };
    galleryWindow.addEventListener('pointerup', stopPhotoDrag);
    galleryWindow.addEventListener('pointercancel', stopPhotoDrag);
  }

  const renderers = { map: renderMap, project: renderProject, emotions: renderEmotions, emotion: renderEmotion, search: renderSearch, favourites: renderFavourites, profile: renderProfile };
  (renderers[page] || renderProject)();
});
