// Travel diary: interactive map + per-day diary + photo placeholders.
// Photos are NOT bundled yet — see PHOTOS.md. Gallery slots render as
// "photo coming soon" placeholders until real, checked, EXIF-stripped
// photos are added to photos/<day>/ and listed in data/trip.json.
let TRIP = null;
let map = null;
let markers = [];
let currentLang = 'zh';

const I18N = {
  zh: {
    toggle: 'English', back: '← 回到个人网站',
    eyebrow: '18 天 · 澳大利亚 & 新西兰 · 2026-07-29 — 2026-08-15',
    subtitle: '一张地图，十八天。点一个图钉，走进那一天。 / One map, eighteen days. Tap a pin to step into that day.',
    mapHint: '点击地图上的数字图钉查看当天的日记和照片。 / Tap a numbered pin to open that day\'s diary and photos.',
    pickDay: '👆 先点一个图钉，或下面选一天。 / Pick a pin on the map, or a day below.',
    activities: '行程', tips: '当地小贴士', gallery: '照片',
    comingSoon: '照片待上传', comingSoonSub: 'Photo coming soon',
    footNote: '照片由作者拍摄，陆续上传中。 / Photos by the author, being uploaded.',
    day: '第', daySuffix: '天', high: '最高', low: '最低',
  },
  en: {
    toggle: '中文', back: '← Back to personal site',
    eyebrow: '18 days · Australia & New Zealand · 29 Jul – 15 Aug 2026',
    subtitle: 'One map, eighteen days. Tap a pin to step into that day.',
    mapHint: 'Tap a numbered pin on the map to open that day\'s diary and photos.',
    pickDay: '👆 Pick a pin on the map, or a day below.',
    activities: 'Itinerary', tips: 'Local tips', gallery: 'Photos',
    comingSoon: 'Photo coming soon', comingSoonSub: '照片待上传',
    footNote: 'Photos by the author, being uploaded.',
    day: 'Day ', daySuffix: '', high: 'High', low: 'Low',
  },
};

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function weatherLabel(w) {
  const icons = { sunny: '☀️', partlyCloudy: '⛅', cloudy: '☁️', rainy: '🌧️', snowy: '❄️' };
  return `${icons[w.icon] || ''} ${w.low}–${w.high}°C`;
}

function renderDay(day) {
  const t = I18N[currentLang];
  const panel = document.getElementById('dayPanel');
  const acts = day.activities.map((a) => {
    const bits = [a.time, a.duration, a.transport].filter(Boolean).join(' · ');
    return `<li><span class="t">${esc(bits)}</span><strong>${esc(a.name)}</strong>${a.note ? `<p class="note">${esc(a.note)}</p>` : ''}</li>`;
  }).join('');
  const tips = day.tips && day.tips.length
    ? `<div class="tips"><h3>💡 ${t.tips}</h3><ul>${day.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  const gallery = day.photos && day.photos.length
    ? `<div class="gallery-grid">${day.photos.map((p) => `<figure class="ph" style="border-style:solid"><img src="${esc(p.src)}" alt="${esc(p.caption || '')}" loading="lazy"><figcaption class="cap">${esc(p.caption || '')}</figcaption></figure>`).join('')}</div>`
    : `<div class="gallery-grid">${(day.shots || []).map((s) => `<div class="ph"><span class="big">📷</span><span>${t.comingSoon}</span><span class="cap">${esc(s)}</span></div>`).join('')}</div>`;
  panel.innerHTML = `
    <h2>${t.day}${day.day}${t.daySuffix} · ${esc(day.date)} ${esc(day.weekday)} — ${esc(day.theme)}</h2>
    <p class="day-meta">📍 ${esc(day.place_en)} · ${esc(day.place_zh)} <span class="weather">${weatherLabel(day.weather)} · ${t.high} ${day.weather.high}°C / ${t.low} ${day.weather.low}°C</span></p>
    <h3>${t.activities}</h3>
    <ul class="timeline">${acts}</ul>
    ${tips}
    <div class="gallery"><h3>📸 ${t.gallery}</h3>${gallery}</div>`;
  document.querySelectorAll('#dayChips .chip').forEach((c) => c.classList.toggle('active', Number(c.dataset.day) === day.day));
  markers.forEach((m, i) => {
    const el = m.getElement();
    if (el) el.classList.toggle('active', TRIP.days[i].day === day.day);
  });
}

function selectDay(dayNum, { pan = true } = {}) {
  const day = TRIP.days.find((d) => d.day === dayNum);
  if (!day) return;
  renderDay(day);
  if (pan) map.flyTo([day.lat, day.lng], Math.max(map.getZoom(), 6), { duration: 0.8 });
  document.getElementById('dayPanel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function applyLang() {
  const t = I18N[currentLang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (t[k]) el.textContent = t[k];
  });
  document.getElementById('langToggle').textContent = t.toggle;
  document.documentElement.lang = currentLang === 'zh' ? 'zh' : 'en';
}

async function init() {
  const res = await fetch('data/trip.json');
  TRIP = await res.json();

  map = L.map('map', { scrollWheelZoom: true }).setView([-38.5, 168.0], 5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  const latlngs = [];
  TRIP.days.forEach((day) => {
    latlngs.push([day.lat, day.lng]);
    const icon = L.divIcon({ className: '', html: `<div class="day-pin">${day.day}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] });
    const m = L.marker([day.lat, day.lng], { icon, title: `Day ${day.day} · ${day.place_en}` })
      .addTo(map)
      .bindTooltip(`Day ${day.day} · ${day.place_en} · ${day.date}`, { direction: 'top' })
      .on('click', () => selectDay(day.day, { pan: false }));
    markers.push(m);
  });
  L.polyline(latlngs, { color: '#0098c3', weight: 2, dashArray: '6 6', opacity: 0.7 }).addTo(map);
  map.fitBounds(L.latLngBounds(latlngs).pad(0.12));

  const chips = document.getElementById('dayChips');
  TRIP.days.forEach((day) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.day = day.day;
    b.textContent = `D${day.day} ${day.place_en}`;
    b.addEventListener('click', () => selectDay(day.day));
    chips.appendChild(b);
  });

  document.getElementById('langToggle').addEventListener('click', () => {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    applyLang();
    const active = document.querySelector('#dayChips .chip.active');
    if (active) renderDay(TRIP.days.find((d) => d.day === Number(active.dataset.day)));
  });

  applyLang();
  selectDay(1, { pan: false });
}

init().catch((err) => {
  document.getElementById('dayPanel').innerHTML = `<p>Failed to load trip data: ${esc(err.message)}</p>`;
});
