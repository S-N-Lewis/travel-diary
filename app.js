// Travel diary — magazine blog layout.
// Blog-first: all 18 days render as magazine article cards in one scrollable
// feed. Each day has a LARGE hero cover (first photo in trip.json, or an
// elegant placeholder until photos arrive) plus a small gallery grid.
// The map is a slim (~220px) collapsible route strip at the top only.
// Photos are NOT bundled yet — see PHOTOS.md. Gallery slots render as
// placeholders until real, checked, EXIF-stripped photos are added to
// photos/<day>/ and listed in data/trip.json. NEVER use anything from
// hidden_files/photo-picks/ (private apartment/device photos).
let TRIP = null;
let map = null;
let markers = [];
let currentLang = 'zh';

const I18N = {
  zh: {
    toggle: 'English', back: '← 回到个人网站',
    eyebrow: '18 天 · 澳大利亚 & 新西兰 · 2026-07-29 — 2026-08-15',
    routeTitle: '🗺️ 行程路线 · 18 天',
    mapCollapse: '收起地图 ↑', mapExpand: '展开地图 ↓',
    mapHint: '点地图上的数字，跳到那一天的日记。 / Tap a number on the map to jump to that day.',
    activities: '行程', tips: '当地小贴士', gallery: '照片',
    comingSoon: '照片待上传', comingSoonSub: 'Photo coming soon',
    footNote: '照片由作者拍摄，陆续上传中。 / Photos by the author, being uploaded.',
    day: '第', daySuffix: '天', high: '最高', low: '最低', cover: '封面',
  },
  en: {
    toggle: '中文', back: '← Back to personal site',
    eyebrow: '18 days · Australia & New Zealand · 29 Jul – 15 Aug 2026',
    routeTitle: '🗺️ Route · 18 days',
    mapCollapse: 'Collapse map ↑', mapExpand: 'Expand map ↓',
    mapHint: 'Tap a number on the map to jump to that day.',
    activities: 'Itinerary', tips: 'Local tips', gallery: 'Photos',
    comingSoon: 'Photo coming soon', comingSoonSub: '照片待上传',
    footNote: 'Photos by the author, being uploaded.',
    day: 'Day ', daySuffix: '', high: 'High', low: 'Low', cover: 'Cover',
  },
};

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function weatherLabel(w) {
  const icons = { sunny: '☀️', partlyCloudy: '⛅', cloudy: '☁️', rainy: '🌧️', snowy: '❄️' };
  return `${icons[w.icon] || ''} ${w.low}–${w.high}°C`;
}

// Hero cover: first real photo if one exists, else an elegant placeholder
// built from the day's first planned shot. The placeholder sits behind the
// <img>, so if a photo file is missing/broken the placeholder shows instead.
function heroHTML(day) {
  const t = I18N[currentLang];
  const firstShot = (day.shots && day.shots[0]) || day.place_zh;
  const grad = `hero-g${(day.day - 1) % 4}`;
  const img = day.photos && day.photos.length
    ? `<img src="${esc(day.photos[0].src)}" alt="${esc(day.photos[0].caption || firstShot)}" loading="lazy" onerror="this.remove()">`
    : '';
  const caption = day.photos && day.photos.length ? (day.photos[0].caption || firstShot) : firstShot;
  return `<figure class="hero">
    <div class="hero-ph ${grad}">
      <span class="hero-num">${String(day.day).padStart(2, '0')}</span>
      <span class="cam">📷</span>
      <span class="hero-shot">${esc(firstShot)}</span>
      ${day.photos && day.photos.length ? '' : `<span class="hero-soon">${t.comingSoon} · ${t.comingSoonSub}</span>`}
    </div>
    ${img}
    <figcaption class="hero-cap"><span class="cap-label">${t.cover} · ${esc(day.place_en)}</span>${esc(caption)}</figcaption>
  </figure>`;
}

function galleryHTML(day) {
  const t = I18N[currentLang];
  const grad = (i) => `hero-g${(day.day + i) % 4}`;
  if (day.photos && day.photos.length > 1) {
    return `<div class="gallery-grid">${day.photos.slice(1).map((p, i) => `
      <div class="g-item">
        <div class="g-ph ${grad(i)}"><span class="cam">📷</span><span class="cap">${esc(p.caption || '')}</span></div>
        <img src="${esc(p.src)}" alt="${esc(p.caption || '')}" loading="lazy" onerror="this.remove()">
        ${p.caption ? `<div class="g-cap">${esc(p.caption)}</div>` : ''}
      </div>`).join('')}</div>`;
  }
  const shots = (day.shots || []).slice(day.photos && day.photos.length ? 0 : 1);
  if (!shots.length) return '';
  return `<div class="gallery-grid">${shots.map((s, i) => `
    <div class="g-item">
      <div class="g-ph ${grad(i)}"><span class="cam">📷</span><span class="cap">${esc(s)}</span><span class="soon">${t.comingSoon}</span></div>
    </div>`).join('')}</div>`;
}

function articleHTML(day) {
  const t = I18N[currentLang];
  const acts = day.activities.map((a) => {
    const bits = [a.time, a.duration, a.transport].filter(Boolean).join(' · ');
    return `<li><span class="t">${esc(bits)}</span><strong>${esc(a.name)}</strong>${a.note ? `<p class="note">${esc(a.note)}</p>` : ''}</li>`;
  }).join('');
  const tips = day.tips && day.tips.length
    ? `<div class="tips"><h3>💡 ${t.tips}</h3><ul>${day.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const gal = galleryHTML(day);
  return `<article class="article" id="day-${day.day}">
    ${heroHTML(day)}
    <div class="article-body">
      <p class="kicker">${t.day}${day.day}${t.daySuffix} · ${esc(day.date)} ${esc(day.weekday)} · ${esc(day.place_en)}</p>
      <h2>${esc(day.theme)}</h2>
      <p class="day-meta">📍 ${esc(day.place_zh)} · ${esc(day.place_en)} <span class="weather">${weatherLabel(day.weather)} · ${t.high} ${day.weather.high}°C / ${t.low} ${day.weather.low}°C</span></p>
      <h3>${t.activities}</h3>
      <ul class="timeline">${acts}</ul>
      ${tips}
      <div class="gallery"><h3>📸 ${t.gallery}</h3>${gal}</div>
    </div>
  </article>`;
}

function renderFeed() {
  document.getElementById('feed').innerHTML = TRIP.days.map(articleHTML).join('');
  observeArticles();
}

function jumpToDay(dayNum) {
  const el = document.getElementById(`day-${dayNum}`);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 1200);
  document.querySelectorAll('#dayChips .chip').forEach((c) => c.classList.toggle('active', Number(c.dataset.day) === dayNum));
  markers.forEach((m, i) => {
    const mel = m.getElement();
    if (mel) mel.classList.toggle('active', TRIP.days[i].day === dayNum);
  });
}

// Highlight the day chip of the article currently in view.
let observer = null;
function observeArticles() {
  if (observer) observer.disconnect();
  observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const dayNum = Number(e.target.id.replace('day-', ''));
      document.querySelectorAll('#dayChips .chip').forEach((c) => c.classList.toggle('active', Number(c.dataset.day) === dayNum));
      markers.forEach((m, i) => {
        const mel = m.getElement();
        if (mel) mel.classList.toggle('active', TRIP.days[i].day === dayNum);
      });
    });
  }, { rootMargin: '-30% 0px -55% 0px' });
  document.querySelectorAll('.article').forEach((a) => observer.observe(a));
}

function applyLang() {
  const t = I18N[currentLang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (t[k]) el.textContent = t[k];
  });
  document.getElementById('langToggle').textContent = t.toggle;
  document.documentElement.lang = currentLang === 'zh' ? 'zh' : 'en';
  const route = document.getElementById('routeSection');
  const btn = document.getElementById('mapToggle');
  btn.textContent = route.classList.contains('collapsed') ? t.mapExpand : t.mapCollapse;
}

async function init() {
  const res = await fetch('data/trip.json');
  TRIP = await res.json();

  // Slim route strip: small height, no scroll-wheel hijack.
  map = L.map('map', { scrollWheelZoom: false, zoomControl: false, attributionControl: true }).setView([-38.5, 168.0], 5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  const latlngs = [];
  TRIP.days.forEach((day) => {
    latlngs.push([day.lat, day.lng]);
    const icon = L.divIcon({ className: '', html: `<div class="day-pin">${day.day}</div>`, iconSize: [28, 28], iconAnchor: [14, 14] });
    const m = L.marker([day.lat, day.lng], { icon, title: `Day ${day.day} · ${day.place_en}` })
      .addTo(map)
      .bindTooltip(`Day ${day.day} · ${day.place_en} · ${day.date}`, { direction: 'top' })
      .on('click', () => jumpToDay(day.day));
    markers.push(m);
  });
  L.polyline(latlngs, { color: '#a34d2a', weight: 2, dashArray: '6 6', opacity: 0.75 }).addTo(map);
  map.fitBounds(L.latLngBounds(latlngs).pad(0.12));

  // Collapse / expand the route strip.
  const route = document.getElementById('routeSection');
  const mapBtn = document.getElementById('mapToggle');
  mapBtn.addEventListener('click', () => {
    route.classList.toggle('collapsed');
    const collapsed = route.classList.contains('collapsed');
    mapBtn.textContent = collapsed ? I18N[currentLang].mapExpand : I18N[currentLang].mapCollapse;
    mapBtn.setAttribute('aria-expanded', String(!collapsed));
    if (!collapsed) setTimeout(() => map.invalidateSize(), 50);
  });

  const chips = document.getElementById('dayChips');
  TRIP.days.forEach((day) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.day = day.day;
    b.textContent = `D${day.day} ${day.place_en}`;
    b.addEventListener('click', () => jumpToDay(day.day));
    chips.appendChild(b);
  });

  document.getElementById('langToggle').addEventListener('click', () => {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    applyLang();
    renderFeed();
  });

  applyLang();
  renderFeed();
}

init().catch((err) => {
  document.getElementById('feed').innerHTML = `<p>Failed to load trip data: ${esc(err.message)}</p>`;
});
