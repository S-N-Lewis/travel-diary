// 澳新十八天 · Eighteen Days — an editorial scroll-journal.
// Single flowing journal: full-screen dusk hero → typographic contents
// index → 18 chapters. No map: the route lives in the contents list and
// the hero route line. Each chapter opens with an art-directed gradient
// "plate" (place name in large serif over a palette evoking the location)
// until real photos arrive — see PHOTOS.md. Days 8 / 12 / 13 (glowworm,
// dark-sky, aurora) render as dark "night" chapters.
// Content comes only from data/trip.json. NEVER use anything from
// hidden_files/photo-picks/ (private apartment/device photos).
let TRIP = null;
let currentLang = 'zh';

const I18N = {
  zh: {
    toggle: 'English', navContents: '目录', navBack: '个人网站',
    heroEyebrow: 'A TRAVEL JOURNAL · 旅行日记 · 2026',
    heroMetaDays: '18 天 · 4 人朋友团',
    scrollCue: '向下翻阅',
    contentsKicker: 'CONTENTS · 目录', contentsTitle: '十八章，一条线',
    dayLabel: '第', daySuffix: '天', itinerary: '当日行程', notes: '手记 · 当地小贴士',
    gallery: '镜头清单', comingSoon: '照片待上传', photoSoon: 'Photo coming soon',
    prev: '上一章', next: '下一章', backToContents: '回到目录', backToTop: '回到开头',
    coloTitle: '澳新十八天',
    coloText: '照片由作者拍摄，陆续上传中。行程、价格与贴士以出发前整理为准，仅供参考。',
    coloBack: '← 回到个人网站', coloTop: '回到开头 ↑',
    loadFail: '行程数据加载失败',
  },
  en: {
    toggle: '中文', navContents: 'Contents', navBack: 'Personal site',
    heroEyebrow: 'A TRAVEL JOURNAL · 旅行日记 · 2026',
    heroMetaDays: '18 days · 4 friends',
    scrollCue: 'Scroll',
    contentsKicker: 'CONTENTS · 目录', contentsTitle: 'Eighteen chapters, one line',
    dayLabel: 'Day ', daySuffix: '', itinerary: 'Itinerary', notes: 'Field notes',
    gallery: 'Shot list', comingSoon: 'Photo coming soon', photoSoon: '照片待上传',
    prev: 'Previous', next: 'Next', backToContents: 'Contents', backToTop: 'Back to top',
    coloTitle: 'Eighteen Days',
    coloText: 'Photographs by the author, being uploaded. Itinerary, prices and tips as planned before departure.',
    coloBack: '← Back to personal site', coloTop: 'Back to top ↑',
    loadFail: 'Failed to load trip data',
  },
};

const WEEKDAY_EN = { '周一': 'Monday', '周二': 'Tuesday', '周三': 'Wednesday', '周四': 'Thursday', '周五': 'Friday', '周六': 'Saturday', '周日': 'Sunday' };
const WEATHER_EN = { sunny: 'Sunny', partlyCloudy: 'Partly cloudy', cloudy: 'Cloudy', rainy: 'Rainy', snowy: 'Snowy' };
const NIGHT_DAYS = new Set([8, 12, 13]); // glowworm cave, dark-sky reserve, aurora

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function stripEmoji(s) {
  return String(s ?? '').replace(/^\s*[\p{Extended_Pictographic}\uFE0F]+\s*/u, '').trim();
}
function pad(n) { return String(n).padStart(2, '0'); }

function weatherText(day) {
  const w = day.weather;
  const word = currentLang === 'en' ? (WEATHER_EN[w.icon] || '') : ({ sunny: '晴', partlyCloudy: '多云', cloudy: '阴', rainy: '雨', snowy: '雪' }[w.icon] || '');
  return `${w.low}–${w.high}°C · ${word}`;
}

function coverHTML(day) {
  const t = I18N[currentLang];
  const firstShot = (day.shots && day.shots[0]) || day.place_zh;
  const hasPhoto = day.photos && day.photos.length > 0;
  const img = hasPhoto
    ? `<img src="${esc(day.photos[0].src)}" alt="${esc(day.photos[0].caption || firstShot)}" loading="lazy" onerror="this.remove()">`
    : '';
  const caption = hasPhoto ? (day.photos[0].caption || firstShot) : firstShot;
  return `<figure class="cover reveal">
    <div class="cover-fallback ph-${day.day}">
      <span class="cover-ghost">${pad(day.day)}</span>
    </div>
    ${img}
    ${hasPhoto ? '' : `<span class="cover-soon">${t.comingSoon}</span>`}
    <figcaption class="cover-caption">
      <span class="cap-place">${esc(currentLang === 'en' ? day.place_en : day.place_zh)}</span>
      <span class="cap-shot">${esc(caption)}</span>
    </figcaption>
  </figure>`;
}

function galleryHTML(day) {
  const t = I18N[currentLang];
  const hasPhoto = day.photos && day.photos.length > 0;
  const items = hasPhoto
    ? day.photos.slice(1).map((p, i) => ({
        grad: `ph-${((day.day + i * 5 - 1) % 18) + 1}`,
        caption: p.caption || '', img: p.src, soon: false,
      }))
    : (day.shots || []).slice(1).map((s, i) => ({
        grad: `ph-${((day.day + i * 5 - 1) % 18) + 1}`,
        caption: s, img: null, soon: true,
      }));
  if (!items.length) return '';
  return `<div class="gallery reveal">
    <h3>${t.gallery}</h3>
    <div class="gallery-grid">${items.map((it) => `
      <div class="g-item">
        <div class="g-ph ${it.grad}"></div>
        ${it.img ? `<img src="${esc(it.img)}" alt="${esc(it.caption)}" loading="lazy" onerror="this.remove()">` : ''}
        ${it.soon ? `<span class="g-soon">${t.comingSoon}</span>` : ''}
        <div class="g-cap">${esc(it.caption)}</div>
      </div>`).join('')}</div>
  </div>`;
}

function chapterHTML(day, idx) {
  const t = I18N[currentLang];
  const weekday = currentLang === 'en' ? (WEEKDAY_EN[day.weekday] || day.weekday) : day.weekday;
  const place = currentLang === 'en' ? day.place_en : day.place_zh;
  const placeAlt = currentLang === 'en' ? day.place_zh : day.place_en;
  const night = NIGHT_DAYS.has(day.day) ? ' night' : '';
  const acts = day.activities.map((a) => {
    const bits = [a.time, a.duration, a.transport].filter(Boolean).join(' · ');
    return `<li><span class="t">${esc(bits)}</span><strong>${esc(a.name)}</strong>${a.note ? `<p class="note">${esc(a.note)}</p>` : ''}</li>`;
  }).join('');
  const notes = day.tips && day.tips.length
    ? `<aside class="fieldnotes reveal"><h3>${t.notes}</h3><ul>${day.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></aside>` : '';
  const prev = idx > 0
    ? `<a href="#day-${TRIP.days[idx - 1].day}">← ${t.prev} · ${esc(currentLang === 'en' ? TRIP.days[idx - 1].place_en : TRIP.days[idx - 1].place_zh)}</a>`
    : `<a href="#contents">← ${t.backToContents}</a>`;
  const next = idx < TRIP.days.length - 1
    ? `<a class="next" href="#day-${TRIP.days[idx + 1].day}">${t.next} · ${esc(currentLang === 'en' ? TRIP.days[idx + 1].place_en : TRIP.days[idx + 1].place_zh)} →</a>`
    : `<a class="next" href="#top">${t.backToTop} ↑</a>`;
  return `<article class="chapter${night}" id="day-${day.day}">
    <div class="chapter-inner">
      <header class="chapter-head reveal">
        <span class="ghost-num">${pad(day.day)}</span>
        <p class="chapter-kicker">${t.dayLabel}${day.day}${t.daySuffix} · ${esc(day.date)} · ${esc(weekday)}</p>
        <h2 class="chapter-place">${esc(place)}</h2>
        <span class="chapter-place-zh">${esc(placeAlt)}</span>
        <p class="chapter-theme">${esc(stripEmoji(day.theme))}</p>
        <p class="chapter-weather"><span>${weatherText(day)}</span><span>${esc(day.dateLabel)}</span></p>
      </header>
      ${coverHTML(day)}
      <div class="chapter-body">
        <h3 class="reveal">${t.itinerary}</h3>
        <ul class="timeline reveal">${acts}</ul>
        ${notes}
        ${galleryHTML(day)}
        <nav class="chapter-nav reveal">${prev}${next}</nav>
      </div>
    </div>
  </article>`;
}

function contentsHTML() {
  const t = I18N[currentLang];
  return TRIP.days.map((day) => {
    const place = currentLang === 'en' ? day.place_en : day.place_zh;
    const weekday = currentLang === 'en' ? (WEEKDAY_EN[day.weekday] || day.weekday) : day.weekday;
    return `<li><a href="#day-${day.day}" data-day="${day.day}">
      <span class="c-num">${pad(day.day)}</span>
      <span class="c-date">${esc(day.dateLabel)} · ${esc(weekday)}</span>
      <span class="c-place">${esc(place)}</span>
      <span class="c-theme">${esc(stripEmoji(day.theme))}</span>
    </a></li>`;
  }).join('');
}

let revealObserver = null;
let chapterObserver = null;

function observeAll() {
  if (revealObserver) revealObserver.disconnect();
  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  if (chapterObserver) chapterObserver.disconnect();
  chapterObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const n = Number(e.target.id.replace('day-', ''));
      document.querySelectorAll('#contentsList a').forEach((a) => {
        a.classList.toggle('active', Number(a.dataset.day) === n);
      });
    });
  }, { rootMargin: '-40% 0px -50% 0px' });
  document.querySelectorAll('.chapter').forEach((el) => chapterObserver.observe(el));
}

function render() {
  document.getElementById('contentsList').innerHTML = contentsHTML();
  document.getElementById('journal').innerHTML = TRIP.days.map(chapterHTML).join('');
  observeAll();
}

function applyLang() {
  const t = I18N[currentLang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (t[k] !== undefined) el.textContent = t[k];
  });
  document.getElementById('langToggle').textContent = t.toggle;
  document.documentElement.lang = currentLang === 'zh' ? 'zh' : 'en';
}

async function init() {
  const res = await fetch('data/trip.json');
  TRIP = await res.json();

  document.getElementById('langToggle').addEventListener('click', () => {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    applyLang();
    render();
  });

  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    document.getElementById('progress').style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  }, { passive: true });

  applyLang();
  render();
}

init().catch((err) => {
  document.getElementById('journal').innerHTML = `<p style="text-align:center;padding:80px 20px">${esc(I18N[currentLang].loadFail)}: ${esc(err.message)}</p>`;
});
