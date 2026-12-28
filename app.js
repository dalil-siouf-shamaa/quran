'use strict';

/* ============================================================
   القرآن الكريم — تطبيق ويب (PWA)
   المصادر: نص المصحف (quran.com / مصحف المدينة)، التلاوات (everyayah.com)،
   المواقيت (aladhan.com)، الأذكار (حصن المسلم).
   ============================================================ */

const RECITERS = [
  { id: 'Alafasy_128kbps', name: 'مشاري العفاسي' },
  { id: 'Abdul_Basit_Murattal_192kbps', name: 'عبد الباسط عبد الصمد' },
  { id: 'Husary_128kbps', name: 'محمود خليل الحصري' },
  { id: 'Minshawy_Murattal_128kbps', name: 'محمد صديق المنشاوي' },
  { id: 'Abdurrahmaan_As-Sudais_192kbps', name: 'عبد الرحمن السديس' },
  { id: 'MaherAlMuaiqly128kbps', name: 'ماهر المعيقلي' },
  { id: 'Ghamadi_40kbps', name: 'سعد الغامدي' },
  { id: 'ahmed_ibn_ali_al_ajamy_128kbps', name: 'أحمد العجمي' },
];

const METHODS = [
  { id: 5, name: 'الهيئة المصرية العامة للمساحة' },
  { id: 4, name: 'أم القرى — مكة المكرمة' },
  { id: 3, name: 'رابطة العالم الإسلامي' },
  { id: 1, name: 'جامعة العلوم الإسلامية — كراتشي' },
  { id: 2, name: 'الجمعية الإسلامية لأمريكا الشمالية' },
  { id: 8, name: 'منطقة الخليج' },
  { id: 9, name: 'الكويت' },
  { id: 10, name: 'قطر' },
  { id: 16, name: 'دبي' },
  { id: 23, name: 'الأردن' },
  { id: 18, name: 'تونس' },
  { id: 19, name: 'الجزائر' },
  { id: 21, name: 'المغرب' },
  { id: 13, name: 'تركيا — ديانت' },
  { id: 17, name: 'ماليزيا — JAKIM' },
  { id: 20, name: 'إندونيسيا — KEMENAG' },
  { id: 11, name: 'سنغافورة' },
  { id: 12, name: 'فرنسا — UOIF' },
  { id: 14, name: 'روسيا' },
  { id: 22, name: 'البرتغال' },
];

const PRAYER_NAMES = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
const pad = (n) => (n < 10 ? '0' + n : '' + n);
const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

const store = {
  get(k, d) {
    try { const v = localStorage.getItem('qk:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
  },
  set(k, v) {
    try { localStorage.setItem('qk:' + k, JSON.stringify(v)); } catch (e) {}
  },
};

const settings = Object.assign(
  { font: 27, reciter: RECITERS[0].id, loc: null, method: null, tajweed: true, tarteel: false, mushaf: null },
  store.get('settings', {})
);
const saveSettings = () => store.set('settings', settings);

/* ---------- mushaf editions (all three render the same Uthmani text) ---------- */
const MUSHAF_EDITIONS = [
  { id: 'madinah', name: 'مصحف المدينة', short: 'المدينة', desc: 'النص العثماني كامل التشكيل بخط مصحف المدينة، نص متصل زي الصفحة' },
  { id: 'tajweed', name: 'التجويد الملوّن', short: 'التجويد', desc: 'نفس النص العثماني بألوان أحكام التجويد، ومعاه مفتاح للألوان' },
  { id: 'simple', name: 'مصحف بسيط', short: 'بسيط', desc: 'كل آية في بطاقة لوحدها بدون ألوان، أسهل للمتابعة والحفظ' },
];
function mushafEdition() {
  return MUSHAF_EDITIONS.some((e) => e.id === settings.mushaf) ? settings.mushaf : (settings.tajweed ? 'tajweed' : 'madinah');
}
function setMushafEdition(id) {
  settings.mushaf = id;
  settings.tajweed = id === 'tajweed';
  saveSettings();
  if (settings.tajweed) loadTajweed();
}

const state = { quran: null, adhkar: null, countries: null, normAyahs: null };

/* ---------- data ---------- */
async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url + ' ' + res.status);
  return res.json();
}

/* ---------- tajweed colouring (ready-made quran-tajweed encoding) ---------- */
let tajweedLoading = null;
function loadTajweed() {
  if (state.tajweed) return Promise.resolve(state.tajweed);
  if (tajweedLoading) return tajweedLoading;
  tajweedLoading = getJSON('tajweed.json')
    .then((d) => { state.tajweed = d; tajweedLoading = null; refreshReader(); return d; })
    .catch(() => { tajweedLoading = null; return null; });
  return tajweedLoading;
}

const TJ_RULES = [
  ['n', 'مدّ طبيعي', 'حركتان'],
  ['p', 'مدّ جائز', '٢ أو ٤ أو ٦'],
  ['o', 'مدّ واجب', '٤–٥ حركات'],
  ['m', 'مدّ لازم', '٦ حركات'],
  ['q', 'قلقلة', 'قُطْب جَدٍّ'],
  ['g', 'غنّة', 'حركتان'],
  ['f', 'إخفاء', 'بعد النون الساكنة والتنوين'],
  ['c', 'إخفاء شفوي', 'بعد الميم الساكنة'],
  ['i', 'إقلاب', 'نون ساكنة قبل الباء'],
  ['a', 'إدغام بغنّة', 'ينمو'],
  ['u', 'إدغام بغير غنّة', 'ل ر'],
  ['w', 'إدغام شفوي', 'ميم ساكنة قبل ميم'],
  ['d', 'إدغام متجانسين', ''],
  ['b', 'إدغام متقاربين', ''],
  ['h', 'همزة وصل', 'لا تُنطق'],
  ['l', 'لام شمسية', 'لا تُنطق'],
  ['s', 'حرف صامت', 'لا يُنطق'],
];

// Harakat, shadda, madda, tatweel and waqf marks must stay in the same text run as
// the letter they sit on, or the browser draws them detached (dotted-circle boxes).
const TJ_JOIN = /[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\uFEFF\u200c]/;

function tajweedHTML(markup) {
  // The tajweed edition uses two old orthographic forms (U+0672, U+066E) that the mushaf
  // font has no glyph for; the canonical Uthmani text writes them as U+0670 and beh.
  markup = markup.replace(/\u0672/g, '\u0670').replace(/\u066e/g, '\u0628');
  const chars = [];
  const stack = [];
  let i = 0;
  while (i < markup.length) {
    const c = markup[i];
    if (c === '[') {
      const m = /^\[([a-z]+)\[/.exec(markup.slice(i));
      if (!m) { chars.push({ c: c, rule: stack.length ? stack[stack.length - 1] : null }); i += 1; continue; }
      stack.push(m[1]);
      i += m[0].length;
    } else if (c === ']') {
      if (stack.length) stack.pop();
      i += 1;
    } else {
      chars.push({ c: c, rule: stack.length ? stack[stack.length - 1] : null });
      i += 1;
    }
  }
  for (let k = 1; k < chars.length; k++) {
    if (chars[k].rule && TJ_JOIN.test(chars[k].c) && chars[k].c !== ' ' && chars[k].rule !== chars[k - 1].rule) {
      // Pull the base letter (and its marks) into this run so the mark never sits alone.
      let j = k - 1;
      while (j >= 0 && TJ_JOIN.test(chars[j].c)) j--;
      if (j >= 0 && chars[j].c !== ' ') {
        for (let x = j; x <= k; x++) chars[x].rule = chars[k].rule;
      }
    }
  }
  // A coloured run that starts on a tatweel (kashida) or a lone superscript alef makes the
  // browser draw the madda on its own (a dotted circle). Leave those clusters plain instead.
  const plainCluster = (k) => {
    chars[k].rule = null;
    let j = k - 1;
    while (j >= 0 && TJ_JOIN.test(chars[j].c) && chars[j].c !== '\u0640') j -= 1;
    for (let x = Math.max(0, j); x <= k; x++) chars[x].rule = null;
  };
  for (let k = 0; k < chars.length; k++) {
    if (chars[k].c === '\u0640') {
      chars[k].rule = null;
      let x = k + 1;
      while (x < chars.length && TJ_JOIN.test(chars[x].c)) { chars[x].rule = null; x += 1; }
    } else if (chars[k].c === '\u0670' || chars[k].c === '\u0672' || chars[k].c === '\u066e') {
      plainCluster(k);
    }
  }
  let html = '';
  let run = null;
  let buf = '';
  const flush = () => {
    if (!buf) return;
    html += run ? '<span class="tj tj-' + run + '">' + buf + '</span>' : buf;
    buf = '';
  };
  for (let k = 0; k < chars.length; k++) {
    if (chars[k].rule !== run) { flush(); run = chars[k].rule; }
    buf += esc(chars[k].c);
  }
  flush();
  return html;
}

function lastSpaceOutsideTags(html) {
  let inTag = false;
  let last = -1;
  for (let i = 0; i < html.length; i++) {
    const c = html[i];
    if (c === '<') inTag = true;
    else if (c === '>') inTag = false;
    else if (c === ' ' && !inTag) last = i;
  }
  return last;
}

function ayahInner(n, i) {
  const plain = state.quran.surahs[n - 1].ayahs[i];
  const arr = settings.tajweed && state.tajweed && state.tajweed[String(n)];
  const body = arr ? tajweedHTML(arr[i]) : esc(plain);
  const num = '<span class="num">' + ar(i + 1) + '</span>';
  const k = lastSpaceOutsideTags(body);
  if (k < 0) return '<span class="tail">' + body + num + '</span>';
  return body.slice(0, k + 1) + '<span class="tail">' + body.slice(k + 1) + num + '</span>';
}

function ayahHTML(n, i) {
  return '<span class="ayah" data-a="' + (i + 1) + '">' + ayahInner(n, i) + '</span> ';
}

function refreshReader() {
  const m = /^#\/surah\/(\d+)/.exec(location.hash);
  if (!m || !state.quran) return;
  const n = +m[1];
  $$('.ayah').forEach((el) => { el.innerHTML = ayahInner(n, +el.dataset.a - 1); });
}

function legendHTML() {
  return '<div class="tj-legend-head">مفتاح ألوان التجويد</div>' +
    '<div class="tj-legend-grid">' +
    TJ_RULES.map(([code, name, note]) => '<div class="tj-legend-item"><span class="tj-dot tj-' + code + '"></span><span class="tj-name">' + name + '</span>' + (note ? '<span class="tj-note">' + note + '</span>' : '') + '</div>').join('') +
    '</div>' +
    '<div class="muted small" style="margin-top:8px">الترميز جاهز من نسخة quran-tajweed على AlQuran Cloud، والنص العثماني من Quran.com. قد تختلف بعض علامات الرسم اختلافًا طفيفًا بين النسختين.</div>';
}

async function boot() {
  try {
    const [quran, adhkar, countries] = await Promise.all([
      getJSON('quran.json'), getJSON('adhkar.json'), getJSON('countries.json'),
    ]);
    state.quran = quran; state.adhkar = adhkar; state.countries = countries;
    settings.mushaf = mushafEdition();
    settings.tajweed = settings.mushaf === 'tajweed';
    saveSettings();
    router();
    if (settings.tajweed) loadTajweed();
  } catch (e) {
    $('#app').innerHTML = '<div class="card"><h3>تعذر تحميل بيانات التطبيق</h3><p class="muted">اتأكد من الاتصال بالإنترنت وجرب تحديث الصفحة.</p></div>';
  }
}

/* ---------- audio player ---------- */
const audio = new Audio();
audio.preload = 'none';
const player = { surah: null, ayah: null, playing: false };

function audioURL(s, a) {
  return 'https://everyayah.com/data/' + settings.reciter + '/' + String(s).padStart(3, '0') + String(a).padStart(3, '0') + '.mp3';
}

function reciterName(id) {
  const r = RECITERS.find((x) => x.id === id);
  return r ? r.name : id;
}

function highlightAyah(a) {
  $$('.ayah.playing').forEach((el) => el.classList.remove('playing'));
  if (a == null) return;
  const el = $('.ayah[data-a="' + a + '"]');
  if (el) {
    el.classList.add('playing');
    const r = el.getBoundingClientRect();
    if (r.top < 70 || r.bottom > window.innerHeight - 120) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
}

function showPlayer(show) {
  const p = $('#player');
  p.hidden = !show;
  document.body.classList.toggle('has-player', !!show);
}

function updatePlayerBar() {
  const surah = state.quran ? state.quran.surahs[player.surah - 1] : null;
  $('#p-title').textContent = surah ? 'سورة ' + surah.name : '—';
  const tart = settings.tarteel ? ' • ترتيل ×' + ar(player.repeatLeft || 3) : '';
  $('#p-sub').textContent = (player.ayah ? 'الآية ' + player.ayah + ' • ' + reciterName(settings.reciter) : reciterName(settings.reciter)) + tart;
  $('#p-play').textContent = player.playing ? '❚❚' : '▶';
}

function playAyah(s, a, repeatLeft) {
  if (typeof radioPlaying !== 'undefined' && radioPlaying) stopRadio();
  player.surah = s; player.ayah = a;
  player.repeatLeft = repeatLeft == null ? (settings.tarteel ? 3 : 1) : repeatLeft;
  audio.src = audioURL(s, a);
  audio.playbackRate = settings.tarteel ? 0.75 : 1;
  audio.play().then(() => {
    player.playing = true;
    updatePlayerBar();
    showPlayer(true);
    highlightAyah(a);
  }).catch(() => {
    player.playing = false;
    updatePlayerBar();
    showPlayer(true);
    $('#p-sub').textContent = 'تعذر التشغيل — اتأكد من الاتصال';
  });
}

function stopAudio() {
  audio.pause();
  player.playing = false;
  updatePlayerBar();
  highlightAyah(null);
}

audio.addEventListener('ended', () => {
  if (settings.tarteel && player.repeatLeft > 1) {
    player.repeatLeft -= 1;
    audio.currentTime = 0;
    audio.play().catch(() => {});
    updatePlayerBar();
    return;
  }
  const surah = state.quran.surahs[player.surah - 1];
  if (player.ayah < surah.ayahs.length) {
    playAyah(player.surah, player.ayah + 1);
  } else if (player.surah < 114 && store.get('continuous', true)) {
    // continuous mode: carry on into the next surah
    playAyah(player.surah + 1, 1);
    if (location.hash.indexOf('#/surah/') === 0) location.hash = '#/surah/' + (player.surah) ;
  } else {
    player.playing = false;
    updatePlayerBar();
    highlightAyah(null);
  }
});

function initPlayerControls() {
  const tartBtn = $('#p-tarteel');
  const syncTarteel = () => { if (tartBtn) tartBtn.classList.toggle('on', !!settings.tarteel); };
  syncTarteel();
  if (tartBtn) tartBtn.addEventListener('click', () => {
    settings.tarteel = !settings.tarteel;
    saveSettings();
    syncTarteel();
    player.repeatLeft = settings.tarteel ? 3 : 1;
    audio.playbackRate = settings.tarteel ? 0.75 : 1;
    updatePlayerBar();
  });
  $('#p-play').addEventListener('click', () => {
    if (radioPlaying) { stopRadio(); showPlayer(false); return; }
    if (player.playing) { stopAudio(); return; }
    if (player.surah && player.ayah) playAyah(player.surah, player.ayah);
  });
  $('#p-prev').addEventListener('click', () => {
    if (player.surah && player.ayah > 1) playAyah(player.surah, player.ayah - 1);
  });
  $('#p-next').addEventListener('click', () => {
    const surah = state.quran.surahs[player.surah - 1];
    if (surah && player.ayah < surah.ayahs.length) playAyah(player.surah, player.ayah + 1);
  });
  $('#p-close').addEventListener('click', () => {
    stopAudio();
    if (radioPlaying) stopRadio();
    showPlayer(false);
  });
}

/* ---------- top bar / tabs ---------- */
const TITLES = {
  home: 'بيان', surah: 'المصحف', listen: 'التلاوات', prayer: 'المواقيت',
  qibla: 'القبلة', adhkar: 'الأذكار', tasbih: 'المسبحة', radio: 'الإذاعة', calendar: 'التقويم', teach: 'التعليم', hajj: 'الحج والعمرة', about: 'عن التطبيق',
};

function setChrome(route, title, showBack, actionsHTML) {
  document.documentElement.dataset.section = route;
  const bar = $('#topbar');
  bar.hidden = false;
  $('#title').textContent = title || TITLES[route] || 'القرآن الكريم';
  $('#back').hidden = !showBack;
  $('#topactions').innerHTML = (actionsHTML || '') + '<button class="icon-btn theme-btn" id="theme-toggle" aria-label="الثيم">☾</button>';
  const tb = $('#theme-toggle');
  if (tb) { tb.textContent = resolvedTheme() === 'dark' ? '☀' : '☾'; tb.addEventListener('click', cycleTheme); }
  $$('#tabbar a').forEach((a) => {
    const t = a.dataset.tab;
    a.classList.toggle('active', (route === 'home' || route === 'surah' || route === 'mushaf') ? t === 'read' : t === route);
  });
}

/* ---------- router ---------- */
let ticker = null;
let compassStop = null;

function router() {
  if (ticker) { clearInterval(ticker); ticker = null; }
  if (compassStop) { compassStop(); compassStop = null; }
  if (!state.quran) return;
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const q = new URLSearchParams(queryPart || '');
  const parts = pathPart.split('/').filter(Boolean);
  const route = parts[0] || 'home';
  const staleBar = document.querySelector('.ayah-actions');
  if (staleBar) staleBar.remove();
  const staleToast = document.querySelector('.flash');
  if (staleToast) staleToast.remove();
  window.scrollTo(0, 0);
  const hidePlayer = !$('#player').hidden && route !== 'surah' && route !== 'listen';
  if (hidePlayer) { stopAudio(); showPlayer(false); }

  if (route === 'mushaf') return viewMushaf();
  if (route === 'surah') return viewSurah(parseInt(parts[1], 10), q);
  if (route === 'listen') return viewListen();
  if (route === 'prayer') return viewPrayer();
  if (route === 'qibla') return viewQibla();
  if (route === 'adhkar') return parts[1] != null ? viewAdhkarCat(parseInt(parts[1], 10)) : viewAdhkarList();
  if (route === 'tasbih') return viewTasbih();
  if (route === 'radio') return viewRadio();
  if (route === 'calendar') return viewCalendar();
  if (route === 'teach') return parts[1] ? viewTeach(parts[1]) : viewTeachList();
  if (route === 'hajj') return viewHajj(parts[1]);
  if (route === 'ruqya') return viewRuqya();
  if (route === 'hadith') return parts[1] ? viewHadithChapter(parts[1]) : viewHadithList();
  if (route === 'about') return viewAbout();
  return viewHome();
}

window.addEventListener('hashchange', router);

/* ============================================================
   HOME
   ============================================================ */
function viewHome() {
  setChrome('home', 'بيان', false, '');
  const last = store.get('lastRead', null);
  const surahs = state.quran.surahs;
  const hj = hijriOf(new Date());
  const hijri = hj ? ar(hj.d) + ' ' + HIJRI_MONTHS[hj.m - 1] + ' ' + ar(hj.y) + ' هـ' : '';

  const greet = '<section class="hero">' +
    '<svg class="hero-orn" viewBox="0 0 320 210" aria-hidden="true" preserveAspectRatio="none">' +
      '<path d="M8 205V96C8 46 76 10 160 10s152 36 152 86v109" fill="none" stroke="url(#hg)" stroke-width="1.6"/>' +
      '<path d="M24 205V100C24 58 86 26 160 26s136 32 136 74v105" fill="none" stroke="url(#hg)" stroke-width=".9" opacity=".65"/>' +
      '<defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#F4E2B6"/><stop offset=".5" stop-color="#E3C287"/><stop offset="1" stop-color="#B08A45"/>' +
      '</linearGradient></defs>' +
      '<g stroke="url(#hg)" stroke-width="1.2" opacity=".55" stroke-linecap="round">' +
        '<path d="M160 34v-14"/><path d="M120 42l-6-12"/><path d="M200 42l6-12"/>' +
      '</g>' +
    '</svg>' +
    '<div class="hero-glow" aria-hidden="true"></div>' +
    '<div class="hero-name">بِيَان</div>' +
    '<div class="hero-tag">بِلِسَانٍ عَرَبِيٍّ مُبِينٍ</div>' +
    '<div class="hero-rule"><span></span><i>❖</i><span></span></div>' +
    '<div class="hero-meta"><span class="hero-salam">السلام عليكم</span><span class="hero-dot">•</span><span>' + hijri + '</span></div>' +
  '</section>';

  const hero = '<section class="hp-card">' +
    '<div class="hp-head"><span class="hp-label">الصلاة القادمة</span><span id="hp-loc">—</span></div>' +
    '<div class="hp-body">' +
      '<svg class="hp-arc" viewBox="0 0 120 120" aria-hidden="true">' +
        '<circle class="arc-track" cx="60" cy="60" r="52"></circle>' +
        '<circle class="arc-fill" id="arc-fill" cx="60" cy="60" r="52"></circle>' +
      '</svg>' +
      '<div class="hp-center">' +
        '<div class="hp-name" id="hp-name">—</div>' +
        '<div class="hp-count" id="hp-count">—</div>' +
        '<div class="hp-at" id="hp-at"></div>' +
      '</div>' +
    '</div>' +
    '<a class="hp-foot" href="#/prayer"><span>كل المواقيت</span><span>›</span></a>' +
  '</section>';

  let cont;
  if (last) {
    const s0 = surahs[last.s - 1];
    cont = '<a class="cont-card" href="#/surah/' + last.s + '?a=' + last.a + '">' +
      '<span class="cont-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15"/></svg></span>' +
      '<span class="cont-body"><span class="cont-k">متابعة القراءة</span><span class="cont-t">سورة ' + esc(s0.name) + ' • آية ' + ar(last.a) + '</span></span>' +
      '<span class="cont-go">›</span></a>';
  } else {
    cont = '<a class="cont-card" href="#/surah/1">' +
      '<span class="cont-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15"/></svg></span>' +
      '<span class="cont-body"><span class="cont-k">ابدأ القراءة</span><span class="cont-t">سورة الفاتحة</span></span>' +
      '<span class="cont-go">›</span></a>';
  }

  const tile = (cls, href, icon, title, desc) =>
    '<a class="tile ' + cls + '" href="' + href + '"><span class="ic">' + icon + '</span>' +
    '<span><span class="t">' + title + '</span><br><span class="d">' + desc + '</span></span></a>';

  const icListen = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5l4.5 4V5.5l-4.5 4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
  const icPrayer = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const icQibla = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
  const icAdhkar = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.8"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>';
  const icTasbih = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="10.5" r="6.6" stroke-dasharray="0.1 3.3" stroke-width="2.6" stroke-linecap="round"/><path d="M12 17.4v3.4"/><path d="M10.6 20.8h2.8"/></svg>';
  const icCalendar = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="6" width="16" height="14" rx="3"/><path d="M8 3.5v4M16 3.5v4M4 11h16"/></svg>';
  const icTeach = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H19v16H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M8 9h7M8 13h5"/></svg>';
  const icHajj = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 4.5v9L12 21l-7-4.5v-9z"/><path d="M12 12l7-4.5M12 12v9M12 12L5 7.5"/></svg>';
  const icRadio = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.2"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 15.8a5.4 5.4 0 0 0 0-7.6M5.4 5.4a9.4 9.4 0 0 0 0 13.2M18.6 18.6a9.4 9.4 0 0 0 0-13.2"/></svg>';

  const icHadith = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h9.5A2.5 2.5 0 0 1 17 7v13H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M17 7h2v13h-2"/><path d="M8.5 8.5h5M8.5 12h5M8.5 15.5h3"/></svg>';
  const icRuqya = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M13.2 9.4a2.7 2.7 0 1 0 0 5.2 3.3 3.3 0 1 1 0-5.2z"/></svg>';
  const icMushaf = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10.2 5 7.6 4.3 4.5 4.5v13c3.1-.2 5.7.5 7.5 2 1.8-1.5 4.4-2.2 7.5-2v-13c-3.1-.2-5.7.5-7.5 2z"/><path d="M12 6.5v13"/></svg>';

  const gtile = (href, icon, title, desc) =>
    '<a class="gtile" href="' + href + '"><span class="gt-ic">' + icon + '</span>' +
    '<span class="gt-t">' + title + '</span><span class="gt-d">' + desc + '</span></a>';

  const tiles = '<div class="gt-head"><span class="gt-line"></span><span class="gt-k">الأقسام</span><span class="gt-line"></span></div>' +
    '<div class="gtiles">' +
    gtile('#/mushaf', icMushaf, 'المصحف', '١١٤ سورة • ٣ نسخ') +
    gtile('#/listen', icListen, 'التلاوات', '٨ شيوخ • آية بآية') +
    gtile('#/prayer', icPrayer, 'مواقيت الصلاة', 'لأي دولة') +
    gtile('#/qibla', icQibla, 'القبلة', 'اتجاه الكعبة') +
    gtile('#/adhkar', icAdhkar, 'الأذكار', 'صباح ومساء') +
    gtile('#/tasbih', icTasbih, 'المسبحة', 'عدّاد بلمسة') +
    gtile('#/radio', icRadio, 'بث قرآني', 'محطات مباشرة') +
    gtile('#/hadith', icHadith, 'الأحاديث', 'مرتبة بالباب') +
    gtile('#/ruqya', icRuqya, 'الرقية الشرعية', 'آيات الشفاء') +
    gtile('#/calendar', icCalendar, 'التقويم', 'هجري وميلادي') +
    gtile('#/teach', icTeach, 'التعليم', 'وضوء وصلاة') +
    gtile('#/hajj', icHajj, 'الحج والعمرة', 'خطوات وأدعية') +
    '</div>';

  $('#app').innerHTML = greet + hero + cont + tiles +
    '<p class="muted small" style="text-align:center;margin:18px 0"><a href="#/about">عن التطبيق والمصادر</a></p>';

  fillNextPrayer();
}

/* ============================================================
   MUSHAF HUB — edition picker + surah index (home stays a grid)
   ============================================================ */
function surahListHTML() {
  return state.quran.surahs.map((s) => (
    '<a href="#/surah/' + s.n + '">' +
      '<span class="num-badge">' + ar(s.n) + '</span>' +
      '<span style="flex:1"><span class="name">' + esc(s.name) + '</span><span class="meta">' + (s.type === 'm' ? 'مكية' : 'مدنية') + ' • ' + ar(s.ayahs.length) + ' آية</span></span>' +
      '<span class="muted">›</span>' +
    '</a>'
  )).join('');
}

function viewMushaf() {
  const icHome = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><path d="M4 11.2 12 4.5l8 6.7V20h-5.5v-5.5h-5V20H4z"/></svg>';
  setChrome('mushaf', 'المصحف', false, '<a class="icon-btn" id="home-btn" href="#/home" aria-label="الرئيسية">' + icHome + '</a>');
  document.title = 'المصحف — بيان';
  const last = store.get('lastRead', null);

  const cont = last
    ? '<a class="cont-card" href="#/surah/' + last.s + '?a=' + last.a + '">' +
        '<span class="cont-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15"/></svg></span>' +
        '<span class="cont-body"><span class="cont-k">متابعة القراءة</span><span class="cont-t">سورة ' + esc(state.quran.surahs[last.s - 1].name) + ' • آية ' + ar(last.a) + '</span></span>' +
        '<span class="cont-go">›</span></a>'
    : '';

  const hero = '<section class="mf-hero">' +
    '<div class="mf-k">المصحف الشريف</div>' +
    '<div class="mf-orn"><span></span><i>❖</i><span></span></div>' +
    '<div class="mf-s">١١٤ سورة كاملة • ٣ نسخ للعرض من نفس النص العثماني</div>' +
  '</section>';

  const meds = '<div class="meds">' + MUSHAF_EDITIONS.map((e) => (
    '<button class="med' + (mushafEdition() === e.id ? ' on' : '') + '" data-ed="' + e.id + '">' +
      '<span class="med-t">' + e.name + '</span><span class="med-d">' + e.desc + '</span></button>'
  )).join('') + '</div>';

  const search = '<div class="searchbar"><input type="search" id="qsearch" placeholder="ابحث في أسماء السور أو في الآيات" aria-label="بحث"></div>';

  $('#app').innerHTML = hero + cont +
    '<div class="section-title">نسخة المصحف</div>' + meds + search +
    '<div class="section-title">فهرس السور</div><div class="list" id="surah-list">' + surahListHTML() + '</div>';

  $$('.med').forEach((b) => b.addEventListener('click', () => {
    setMushafEdition(b.dataset.ed);
    $$('.med').forEach((x) => x.classList.toggle('on', x === b));
    flash('نسخة المصحف: ' + (MUSHAF_EDITIONS.find((e) => e.id === mushafEdition()) || {}).name);
  }));

  const input = $('#qsearch');
  let t = null;
  input.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => runSearch(input.value.trim()), 180);
  });
}

function runSearch(q) {
  const box = $('#surah-list');
  if (!box) return;
  if (!q) { box.innerHTML = surahListHTML(); return; }
  const nq = normalize(q);
  const surahs = state.quran.surahs;
  const byName = surahs.filter((s) => normalize(s.name).includes(nq) || s.en.toLowerCase().includes(q.toLowerCase()));
  let html = byName.map((s) => (
    '<a href="#/surah/' + s.n + '"><span class="num-badge">' + ar(s.n) + '</span>' +
    '<span style="flex:1"><span class="name">' + esc(s.name) + '</span><span class="meta">' + ar(s.ayahs.length) + ' آية</span></span></a>'
  )).join('');

  if (q.length >= 2) {
    const hits = searchAyahs(nq, 40);
    if (hits.length) {
      html += '<div class="item" style="background:var(--green-soft)"><b>نتائج في الآيات (' + ar(hits.length) + ')</b></div>';
      html += hits.map((h) => {
        const s = surahs[h.s - 1];
        return '<a href="#/surah/' + h.s + '?a=' + h.a + '"><span class="num-badge">' + ar(h.s) + ':' + ar(h.a) + '</span>' +
          '<span style="flex:1"><span class="small">' + esc(h.text.length > 110 ? h.text.slice(0, 110) + '…' : h.text) + '</span>' +
          '<br><span class="meta">سورة ' + esc(s.name) + '</span></span></a>';
      }).join('');
    }
  }
  box.innerHTML = html || '<div class="item muted">مفيش نتائج</div>';
}

function normalize(s) {
  return s
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u06DF-\u06E8\u06EA-\u06ED]/g, '')
    .replace(/[\u0671\u0622\u0623\u0625]/g, 'ا')
    .replace(/\u0649/g, 'ي')
    .replace(/\u0629/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

function searchAyahs(nq, limit) {
  if (!state.normAyahs) {
    const out = [];
    state.quran.surahs.forEach((s) => {
      s.ayahs.forEach((t, i) => out.push({ s: s.n, a: i + 1, n: normalize(t), text: t }));
    });
    state.normAyahs = out;
  }
  const hits = [];
  for (const v of state.normAyahs) {
    if (v.n.includes(nq)) {
      hits.push(v);
      if (hits.length >= limit) break;
    }
  }
  return hits;
}

/* ============================================================
   SURAH READER
   ============================================================ */

function flash(msg) {
  const old = $('#flash'); if (old) old.remove();
  const d = document.createElement('div');
  d.id = 'flash'; d.className = 'flash'; d.textContent = msg;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 2200);
}

async function downloadSurah(n) {
  const btn = $('#dl-btn');
  if (!btn) return;
  if (!('caches' in window)) { btn.textContent = 'التحميل غير مدعوم هنا'; return; }
  const total = state.quran.surahs[n - 1].ayahs.length;
  let cache;
  try { cache = await caches.open('quran-audio'); } catch (e) { btn.textContent = 'تعذر التحميل'; return; }
  let done = 0, ok = 0;
  btn.classList.add('on');
  for (let a = 1; a <= total; a++) {
    const url = audioURL(n, a);
    try {
      const hit = await cache.match(url);
      if (!hit) {
        const res = await fetch(url, { mode: 'cors' });
        if (res && res.ok) { await cache.put(url, res.clone()); ok++; }
      } else ok++;
    } catch (e) {}
    done++;
    if (done === 1 || done % 3 === 0 || done === total) btn.textContent = 'تحميل ' + ar(done) + '/' + ar(total);
  }
  btn.textContent = 'محملة ✓';
  flash('اتحملت ' + ar(ok) + ' آية — تقدر تسمع السورة من غير نت');
  setTimeout(() => { btn.textContent = 'تحميل السورة'; btn.classList.remove('on'); }, 2600);
}

const RUQYA = [
  { t: 'الفاتحة', s: 1, from: 1, to: 7 },
  { t: 'آية الكرسي', s: 2, from: 255, to: 255 },
  { t: 'خواتيم سورة البقرة', s: 2, from: 285, to: 286 },
  { t: 'سورة الأعراف — الآية ٥٤', s: 7, from: 54, to: 54 },
  { t: 'سورة المؤمنون — ١١٥ إلى ١١٨', s: 23, from: 115, to: 118 },
  { t: 'سورة الجن — الآية ٣', s: 72, from: 3, to: 3 },
  { t: 'سورة الإخلاص', s: 112, from: 1, to: 4 },
  { t: 'سورة الفلق', s: 113, from: 1, to: 5 },
  { t: 'سورة الناس', s: 114, from: 1, to: 6 },
];

/* ============================================================
   HADITH LIBRARY (chapter-based)
   ============================================================ */
async function loadHadith() {
  if (state.hadith) return state.hadith;
  try {
    const r = await fetch('hadith.json');
    state.hadith = await r.json();
  } catch (e) {
    state.hadith = { chapters: [] };
  }
  return state.hadith;
}

function hadithCard(ch, it) {
  return '<div class="card hcard">' +
    '<div class="htext">' + esc(it.t).replace(/\uFDFA/g, 'صلى الله عليه وسلم').replace(/[\u0610-\u061A\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED\u200E\u200F]/g, '') + '</div>' +
    '<div class="hfoot"><span class="href">' + esc(ch.src) + ' • ' + ar(it.n) + '</span>' +
    '<button class="btn small ghost" data-copy="' + esc(ch.src + ' — ' + it.n) + '">نسخ</button></div>' +
    '</div>';
}

function wireHadithCards() {
  $$('.hcard [data-copy]').forEach((b) => {
    b.onclick = () => {
      const card = b.closest('.hcard');
      const text = (card.querySelector('.htext').textContent || '') + '\n' + b.dataset.copy;
      if (navigator.clipboard) navigator.clipboard.writeText(text);
      b.textContent = 'تم النسخ';
      setTimeout(() => { b.textContent = 'نسخ'; }, 900);
    };
  });
}

async function viewHadithList() {
  setChrome('hadith', 'مكتبة الأحاديث', false, '');
  document.title = 'مكتبة الأحاديث';
  $('#app').innerHTML = '<p class="muted small" style="text-align:center;margin:24px 0">جاري التحميل…</p>';
  const data = await loadHadith();
  if (!data.chapters.length) { $('#app').innerHTML = '<div class="card"><p style="margin:0">تعذر تحميل الأحاديث. اتأكد من الاتصال وجرب تاني.</p></div>'; return; }
  const rows = data.chapters.map((c) => (
    '<a href="#/hadith/' + c.id + '"><span class="num-badge">' + ar(c.items.length) + '</span>' +
    '<span style="flex:1"><span class="name">' + esc(c.title) + '</span>' +
    '<span class="meta">' + esc(c.src) + ' • كتاب ' + ar(c.book) + '</span></span>' +
    '<span class="muted">›</span></a>'
  )).join('');
  $('#app').innerHTML =
    '<div class="searchbar"><input type="search" id="hsearch" placeholder="ابحث في الأحاديث" aria-label="بحث في الأحاديث"></div>' +
    '<div class="list" id="hlist">' + rows + '</div>' +
    '<p class="muted small" style="text-align:center;margin:16px 0">النصوص من صحيح البخاري وصحيح مسلم بأرقام الأحاديث، مرتبة بالباب.</p>';

  const input = $('#hsearch');
  input.addEventListener('input', () => {
    const nq = normalize(input.value.trim());
    if (!nq) { $('#hlist').innerHTML = rows; return; }
    const hits = [];
    data.chapters.forEach((c) => c.items.forEach((it) => {
      if (normalize(it.t).includes(nq)) hits.push({ c, it });
    }));
    $('#hlist').innerHTML = hits.length
      ? hits.slice(0, 40).map((h) => '<div class="item hitem"><div class="hmini">' + esc(h.c.title) + '</div>' + hadithCard(h.c, h.it) + '</div>').join('')
      : '<div class="item muted">مفيش نتائج</div>';
    wireHadithCards();
  });
}

async function viewHadithChapter(id) {
  const data = await loadHadith();
  const ch = data.chapters.find((c) => c.id === id);
  if (!ch) { location.hash = '#/hadith'; return; }
  setChrome('hadith', ch.title, true, '');
  document.title = ch.title;
  $('#back').onclick = () => { location.hash = '#/hadith'; };
  $('#app').innerHTML =
    '<div class="reader-head"><div class="sname">' + esc(ch.title) + '</div>' +
    '<div class="smeta">' + esc(ch.src) + ' • كتاب ' + ar(ch.book) + ' • ' + ar(ch.items.length) + ' حديثًا</div></div>' +
    ch.items.map((it) => hadithCard(ch, it)).join('') +
    '<p class="muted small" style="text-align:center;margin:18px 0">المصدر: ' + esc(ch.src) + ' — الأرقام كما في النسخة المطبوعة.</p>';
  wireHadithCards();
}

function viewRuqya() {
  setChrome('ruqya', 'الرقية الشرعية', true, '');
  document.title = 'الرقية الشرعية';
  $('#back').onclick = () => { if (history.length > 1) history.back(); else location.hash = '#/'; };
  const parts = RUQYA.map((r) => {
    const su = state.quran.surahs[r.s - 1];
    if (!su) return '';
    let txt = '';
    for (let a = r.from; a <= r.to; a++) {
      const t = su.ayahs[a - 1];
      if (!t) continue;
      txt += '<span class="ayah" data-a="' + a + '">' + esc(t) + ' <span class="num">' + ar(a) + '</span></span> ';
    }
    return '<div class="card ruqya-card"><div class="ruqya-t">' + esc(r.t) + '</div>' +
      '<div class="quran ruqya-text" style="border:0;box-shadow:none;background:transparent;padding:0">' + txt + '</div>' +
      '<div class="row" style="gap:8px;margin-top:10px">' +
      '<a class="btn small ghost" href="#/surah/' + r.s + '?a=' + r.from + '">افتح في المصحف</a>' +
      '<button class="btn small" data-play="' + r.s + ':' + r.from + '">استمع</button></div></div>';
  }).join('');
  $('#app').innerHTML =
    '<div class="reader-head"><div class="sname">الرقية الشرعية</div>' +
    '<div class="smeta">من القرآن الكريم — تُقرأ على المريض أو على نفسه</div></div>' +
    '<div class="card" style="padding:14px"><p style="margin:0;color:var(--muted);font-size:14px">' +
    'اقرأ الآيات بنيّة الشفاء، وامسح بها موضع الألم، وكرّر ما تيسّر. المحتوى هنا آيات قرآنية بنص المصحف فقط.</p></div>' +
    parts;
  $$('[data-play]').forEach((b) => {
    b.onclick = () => { const [s, a] = b.dataset.play.split(':').map(Number); playAyah(s, a); };
  });
}

function viewSurah(n, q) {
  const surah = state.quran.surahs[n - 1];
  if (!surah) { location.hash = '#/'; return; }
  const fontBtn = '<button class="icon-btn" id="font-down" dir="ltr" aria-label="تصغير الخط">A−</button>' +
    '<button class="icon-btn" id="font-up" dir="ltr" aria-label="تكبير الخط">A+</button>' +
    '<button class="icon-btn" id="play-surah" aria-label="تشغيل">▶</button>';
  setChrome('surah', 'سورة ' + surah.name, true, fontBtn);
  document.title = 'سورة ' + surah.name;

  const ayahsHTML = surah.ayahs.map((t, i) => ayahHTML(n, i)).join('');

  const prev = surah.n > 1 ? '<a class="btn ghost small" href="#/surah/' + (surah.n - 1) + '">‹ السابقة</a>' : '<span></span>';
  const next = surah.n < 114 ? '<a class="btn small" href="#/surah/' + (surah.n + 1) + '">التالية ›</a>' : '<span></span>';

  $('#app').innerHTML =
    '<div class="reader-head"><div class="sname">سورة ' + esc(surah.name) + '</div>' +
    '<div class="smeta">' + (surah.type === 'm' ? 'مكية' : 'مدنية') + ' • ' + ar(surah.ayahs.length) + ' آية</div></div>' +
    (surah.n !== 1 && surah.n !== 9 ? '<div class="basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : '') +
    '<div class="ed-row">' + MUSHAF_EDITIONS.map((e) => (
      '<button class="chip ed-chip' + (mushafEdition() === e.id ? ' on' : '') + '" data-ed="' + e.id + '">' + e.short + '</button>'
    )).join('') + '</div>' +
    '<div class="reader-tools">' +
    '<button class="chip" id="tj-legend-btn"' + (mushafEdition() === 'tajweed' ? '' : ' hidden style="display:none"') + '>مفتاح الألوان</button>' +
    '<button class="chip" id="hifz-btn">وضع الحفظ</button>' +
    '<button class="chip" id="dl-btn">تحميل السورة</button>' +
    '<a class="chip" id="idx-btn" href="#/mushaf">فهرس السور</a></div>' +
    '<div class="tj-legend" id="tj-legend" hidden>' + legendHTML() + '</div>' +
    '<div class="quran ed-' + mushafEdition() + '" id="quran">' + ayahsHTML + '</div>' +
    '<div class="row" style="justify-content:space-between;margin:18px 0">' + prev + next + '</div>';

  document.documentElement.style.setProperty('--font-quran', settings.font + 'px');
  store.set('lastRead', { s: surah.n, a: q.get('a') ? parseInt(q.get('a'), 10) : 1 });

  $('#back').onclick = () => { if (history.length > 1) history.back(); else location.hash = '#/'; };
  $('#font-up').onclick = () => { settings.font = Math.min(46, settings.font + 2); saveSettings(); document.documentElement.style.setProperty('--font-quran', settings.font + 'px'); };
  $('#font-down').onclick = () => { settings.font = Math.max(20, settings.font - 2); saveSettings(); document.documentElement.style.setProperty('--font-quran', settings.font + 'px'); };
  $('#play-surah').onclick = () => playAyah(surah.n, 1);
  $$('.ed-chip').forEach((c) => c.addEventListener('click', () => {
    setMushafEdition(c.dataset.ed);
    $$('.ed-chip').forEach((x) => x.classList.toggle('on', x === c));
    const box = $('#quran');
    const wasHifz = box.classList.contains('hifz');
    box.className = 'quran ed-' + mushafEdition() + (wasHifz ? ' hifz' : '');
    const lb = $('#tj-legend-btn');
    if (lb) { const on = mushafEdition() === 'tajweed'; lb.hidden = !on; lb.style.display = on ? '' : 'none'; }
    refreshReader();
    flash('نسخة المصحف: ' + (MUSHAF_EDITIONS.find((e) => e.id === mushafEdition()) || {}).name);
  }));
  const legendBtn = $('#tj-legend-btn');
  if (legendBtn) legendBtn.onclick = () => { const l = $('#tj-legend'); l.hidden = !l.hidden; };
  $('#hifz-btn').onclick = () => {
    const box = $('#quran');
    const on = box.classList.toggle('hifz');
    $('#hifz-btn').classList.toggle('on', on);
    $$('.ayah.shown').forEach((x) => x.classList.remove('shown'));
    if (on) flash('وضع الحفظ: اضغط على أي آية تكشفها');
  };
  $('#dl-btn').onclick = () => downloadSurah(surah.n);

  $$('.ayah').forEach((el) => {
    el.addEventListener('click', (ev) => {
      if (el.closest('#quran.hifz') && !el.classList.contains('shown')) {
        ev.stopPropagation(); el.classList.add('shown'); return;
      }
      const a = +el.dataset.a;
      $$('.ayah.sel').forEach((x) => x.classList.remove('sel'));
      el.classList.add('sel');
      store.set('lastRead', { s: surah.n, a });
      showAyahActions(surah, a);
    });
  });

  const startAt = q.get('a');
  if (startAt) {
    const el = $('.ayah[data-a="' + startAt + '"]');
    if (el) setTimeout(() => el.scrollIntoView({ block: 'center' }), 60);
  }
  if (q.get('play')) setTimeout(() => playAyah(surah.n, startAt ? parseInt(startAt, 10) : 1), 250);
}

function showAyahActions(surah, a) {
  const old = $('.ayah-actions');
  if (old) old.remove();
  const text = surah.ayahs[a - 1];
  const bar = document.createElement('div');
  bar.className = 'ayah-actions';
  bar.innerHTML =
    '<button data-x="play">تشغيل من هنا</button>' +
    '<button data-x="copy">نسخ</button>' +
    '<button data-x="share">مشاركة</button>' +
    '<button data-x="close">إغلاق</button>';
  document.body.appendChild(bar);
  const ref = 'سورة ' + surah.name + ' — الآية ' + a;
  const payload = text + '\n' + ref;
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const x = b.dataset.x;
    if (x === 'play') { playAyah(surah.n, a); bar.remove(); }
    if (x === 'copy') { navigator.clipboard && navigator.clipboard.writeText(payload); b.textContent = 'تم النسخ'; setTimeout(() => bar.remove(), 700); }
    if (x === 'share') {
      if (navigator.share) navigator.share({ text: payload }).catch(() => {});
      else if (navigator.clipboard) { navigator.clipboard.writeText(payload); b.textContent = 'تم النسخ'; }
    }
    if (x === 'close') bar.remove();
  });
}

/* ============================================================
   LISTEN
   ============================================================ */
function viewListen() {
  setChrome('listen', 'التلاوات', false, '');
  const chips = RECITERS.map((r) => (
    '<button class="chip' + (r.id === settings.reciter ? ' on' : '') + '" data-r="' + r.id + '">' + esc(r.name) + '</button>'
  )).join('');
  const list = state.quran.surahs.map((s) => (
    '<a href="#/surah/' + s.n + '?play=1">' +
      '<span class="num-badge">' + ar(s.n) + '</span>' +
      '<span style="flex:1"><span class="name">' + esc(s.name) + '</span><span class="meta">' + ar(s.ayahs.length) + ' آية</span></span>' +
      '<span class="muted">▶</span></a>'
  )).join('');
  $('#app').innerHTML =
    '<div class="card"><div class="section-title" style="margin-top:0">اختر القارئ</div><div class="chips">' + chips + '</div>' +
    '<p class="muted small" style="margin-bottom:0">التلاوة آية بآية، وتكمل تلقائيًا لآخر السورة.</p></div>' +
    '<div class="section-title">اختر السورة</div><div class="list">' + list + '</div>';

  $$('.chip').forEach((c) => c.addEventListener('click', () => {
    settings.reciter = c.dataset.r; saveSettings();
    $$('.chip').forEach((x) => x.classList.toggle('on', x === c));
    if (player.surah) { $('#p-sub').textContent = reciterName(settings.reciter); }
  }));
}

/* ============================================================
   PRAYER TIMES
   ============================================================ */
async function getTimings(loc) {
  const d = new Date();
  const key = 'pt:' + loc.lat.toFixed(3) + ':' + loc.lng.toFixed(3) + ':' + loc.method + ':' + todayKey();
  const cached = store.get(key, null);
  if (cached) return cached;
  const url = 'https://api.aladhan.com/v1/timings/' + pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear() +
    '?latitude=' + loc.lat + '&longitude=' + loc.lng + '&method=' + loc.method;
  const res = await fetch(url);
  if (!res.ok) throw new Error('bad status ' + res.status);
  const j = await res.json();
  const t = j.data.timings;
  const clean = (v) => String(v).split(' ')[0];
  const out = {
    times: {
      fajr: clean(t.Fajr), sunrise: clean(t.Sunrise), dhuhr: clean(t.Dhuhr),
      asr: clean(t.Asr), maghrib: clean(t.Maghrib), isha: clean(t.Isha),
    },
    hijri: j.data.date.hijri,
    tz: j.data.meta.timezone,
    greg: gregText(),
  };
  store.set(key, out);
  return out;
}

function nowMinutes(tz) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const h = +parts.find((p) => p.type === 'hour').value;
    const m = +parts.find((p) => p.type === 'minute').value;
    return h * 60 + m;
  } catch (e) {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }
}

function toMin(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function nextPrayer(times, tz) {
  const order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const now = nowMinutes(tz);
  for (const k of order) {
    const m = toMin(times[k]);
    if (m > now) return { key: k, at: m, now, diff: m - now };
  }
  return { key: 'fajr', at: toMin(times.fajr), now, diff: 24 * 60 - now + toMin(times.fajr), tomorrow: true };
}

function fmtDiff(min) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h <= 0) return ar(m) + ' دقيقة';
  if (m === 0) return ar(h) + ' ساعة';
  return ar(h) + ' ساعة و' + ar(m) + ' دقيقة';
}

const AR_MONTHS_G = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function gregText(d) {
  const t = d || new Date();
  return ar(t.getDate()) + ' ' + AR_MONTHS_G[t.getMonth()] + ' ' + ar(t.getFullYear());
}

function hijriText(h) {
  if (!h) return '';
  const month = (h.month && h.month.ar) ? h.month.ar : '';
  return ar(h.day) + ' ' + month + ' ' + ar(h.year) + ' هـ';
}

async function viewPrayer() {
  setChrome('prayer', 'المواقيت', false, '');
  const loc = settings.loc;
  const locCard = locationEditorHTML(loc);

  if (!loc) {
    $('#app').innerHTML = '<div class="notice" style="margin-top:14px">حدّد مكانك الأول عشان نحسب المواقيت واتجاه القبلة.</div>' + locCard;
    bindLocationEditor();
    return;
  }

  $('#app').innerHTML = '<div class="card" id="pt-card"><div class="loading" style="padding:24px 0">جاري حساب المواقيت…</div></div>' + locCard;
  bindLocationEditor();

  try {
    const data = await getTimings(loc);
    renderPrayerCard(data);
    if (ticker) clearInterval(ticker);
    ticker = setInterval(() => {
      const np = nextPrayer(data.times, data.tz);
      const el = $('#countdown');
      if (el) el.textContent = 'باقي ' + fmtDiff(np.diff) + ' على ' + PRAYER_NAMES[np.key] + (np.tomorrow ? ' (غدًا)' : '');
    }, 30000);
  } catch (e) {
    $('#pt-card').innerHTML = '<div class="notice">تعذر جلب المواقيت من الخدمة. اتأكد من الاتصال وجرب تاني.</div>';
  }
}

function renderPrayerCard(data) {
  const np = nextPrayer(data.times, data.tz);
  const rows = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k) => {
    const isNext = k === np.key;
    const isSunrise = k === 'sunrise';
    return '<div class="prow' + (isNext ? ' next' : '') + '">' +
      '<span class="pname">' + PRAYER_NAMES[k] + (isSunrise ? '' : '') + '</span>' +
      (isNext ? '<span class="tag">القادمة</span>' : '') +
      '<span class="ptime">' + esc(data.times[k]) + '</span></div>';
  }).join('');

  const hijri = hijriText(data.hijri);
  $('#pt-card').innerHTML =
    '<div class="row" style="justify-content:space-between"><div>' +
      '<div style="font-weight:700">' + esc(settings.loc.label) + '</div>' +
      '<div class="muted small">' + esc(hijri) + (data.greg ? ' • ' + esc(data.greg) : '') + '</div>' +
    '</div><div class="big-time">' + esc(data.times[np.key]) + '</div></div>' +
    '<div class="countdown" id="countdown">باقي ' + fmtDiff(np.diff) + ' على ' + PRAYER_NAMES[np.key] + (np.tomorrow ? ' (غدًا)' : '') + '</div>' +
    '<div class="ptable">' + rows + '</div>' +
    '<p class="muted small" style="margin:12px 0 0">التوقيت في المكان المختار: ' + esc(data.tz) + ' • طريقة الحساب: ' + esc(methodName(settings.loc.method)) + '</p>';
}

function methodName(id) {
  const m = METHODS.find((x) => x.id === id);
  return m ? m.name : 'رابطة العالم الإسلامي';
}

function locationEditorHTML(loc) {
  const opts = state.countries.c.map((c) => (
    '<option value="' + c.k + '"' + (loc && loc.code === c.k ? ' selected' : '') + '>' + esc(c.n) + '</option>'
  )).join('');
  const mopts = METHODS.map((m) => (
    '<option value="' + m.id + '"' + (loc && loc.method === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>'
  )).join('');
  return '<div class="card">' +
    '<div class="section-title" style="margin-top:0">المكان</div>' +
    '<div class="row" style="margin-bottom:10px"><button class="btn small" id="use-geo">استخدم موقعي الحالي</button>' +
    (loc ? '<span class="muted small">' + esc(loc.label) + '</span>' : '') + '</div>' +
    '<label class="small muted">الدولة (نستخدم إحداثيات العاصمة، أو موقعك الحالي لدقة أعلى)</label>' +
    '<select id="country-select"><option value="">— اختر الدولة —</option>' + opts + '</select>' +
    '<label class="small muted" style="display:block;margin-top:12px">طريقة حساب المواقيت</label>' +
    '<select id="method-select">' + mopts + '</select>' +
    '<p class="muted small" style="margin:10px 0 0">لو اخترت دولة بنحسب بمواقيت عاصمتها. استخدم «موقعي الحالي» لدقة أعلى.</p>' +
    '</div>';
}

function bindLocationEditor() {
  const geo = $('#use-geo');
  if (geo) geo.addEventListener('click', () => {
    if (!navigator.geolocation) { alert('جهازك مش بيدعم تحديد الموقع'); return; }
    geo.textContent = 'جاري التحديد…';
    navigator.geolocation.getCurrentPosition((pos) => {
      const method = settings.loc ? settings.loc.method : 5;
      settings.loc = {
        lat: +pos.coords.latitude.toFixed(4),
        lng: +pos.coords.longitude.toFixed(4),
        label: 'موقعي الحالي',
        method,
      };
      saveSettings();
      router();
    }, () => {
      geo.textContent = 'استخدم موقعي الحالي';
      alert('مقدرتش أحدد موقعك. اسمح بالوصول للموقع من إعدادات المتصفح، أو اختار الدولة من القايمة.');
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 600000 });
  });

  const cs = $('#country-select');
  if (cs) cs.addEventListener('change', () => {
    const c = state.countries.c.find((x) => x.k === cs.value);
    if (!c) return;
    settings.loc = { lat: c.lat, lng: c.lng, label: c.n, method: c.m, code: c.k };
    saveSettings();
    router();
  });

  const ms = $('#method-select');
  if (ms) ms.addEventListener('change', () => {
    if (!settings.loc) return;
    settings.loc = Object.assign({}, settings.loc, { method: +ms.value });
    saveSettings();
    router();
  });
}

async function fillNextPrayer() {
  const nameEl = $('#hp-name');
  if (!nameEl) return;
  const loc = settings.loc;
  if (!loc) {
    nameEl.textContent = 'حدّد مكانك';
    $('#hp-count').textContent = '—';
    $('#hp-at').textContent = 'اضغط لاختيار المدينة';
    $('#hp-loc').textContent = '';
    const card = $('.hp-card');
    if (card) card.addEventListener('click', () => { location.hash = '#/prayer'; });
    return;
  }
  $('#hp-loc').textContent = loc.name || loc.city || 'موقعي';
  try {
    const data = await getTimings(loc);
    const order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const paint = () => {
      const el = $('#hp-name');
      if (!el) return;
      const np = nextPrayer(data.times, data.tz);
      const hh = Math.floor(np.diff / 60);
      const mm = np.diff % 60;
      el.textContent = PRAYER_NAMES[np.key] + (np.tomorrow ? ' غدًا' : '');
      $('#hp-count').textContent = hh > 0 ? ar(hh) + ':' + ar(pad(mm)) : ar(mm) + ' دقيقة';
      $('#hp-at').textContent = 'في ' + ar(data.times[np.key]);
      const idx = order.indexOf(np.key);
      const prevKey = idx > 0 ? order[idx - 1] : 'isha';
      let prevMin = toMin(data.times[prevKey]);
      if (prevMin >= np.at) prevMin -= 24 * 60;
      const span = Math.max(1, np.at - prevMin);
      const frac = Math.min(1, Math.max(0, 1 - np.diff / span));
      const arc = $('#arc-fill');
      if (arc) arc.style.strokeDashoffset = String(Math.round(327 * (1 - frac)));
    };
    paint();
    if (ticker) clearInterval(ticker);
    ticker = setInterval(paint, 30000);
  } catch (e) {
    nameEl.textContent = 'تعذر جلب المواقيت';
    $('#hp-count').textContent = '—';
  }
}

const KAABA = { lat: 21.4224779, lng: 39.8251832 };

function qiblaBearing(lat, lng) {
  const toRad = (d) => (d * Math.PI) / 180;
  const p1 = toRad(lat), p2 = toRad(KAABA.lat), dl = toRad(KAABA.lng - lng);
  const y = Math.sin(dl);
  const x = Math.cos(p1) * Math.tan(p2) - Math.sin(p1) * Math.cos(dl);
  let b = (Math.atan2(y, x) * 180) / Math.PI;
  return (b + 360) % 360;
}

function viewQibla() {
  setChrome('qibla', 'القبلة', false, '');
  const loc = settings.loc;
  if (!loc) {
    $('#app').innerHTML = '<div class="notice" style="margin-top:14px">محتاجين مكانك عشان نحسب اتجاه القبلة.</div>' + locationEditorHTML(null);
    bindLocationEditor();
    return;
  }
  const bearing = qiblaBearing(loc.lat, loc.lng);
  $('#app').innerHTML =
    '<div class="card" style="text-align:center">' +
      '<div class="muted small">' + esc(loc.label) + ' • ' + loc.lat.toFixed(3) + '° , ' + loc.lng.toFixed(3) + '°</div>' +
      '<div class="compass-wrap"><div class="compass"><div class="needle" id="needle"><div class="arrow"></div></div>' +
      '<div class="deg" id="deg" dir="ltr">' + ar(Math.round(bearing)) + '°</div></div></div>' +
      '<p class="small">اتجاه القبلة <b>' + ar(Math.round(bearing)) + '°</b> من الشمال (باتجاه عقارب الساعة).</p>' +
      '<p class="muted small" id="compass-note">لو البوصلة مش بتتحرك، وجّه الموبايل بحيث أعلى الشاشة يبقى الشمال، والقبلة تبقى على الزاوية اللي فوق.</p>' +
      '<button class="btn small ghost" id="ask-compass" hidden>شغّل البوصلة</button>' +
    '</div>' + locationEditorHTML(loc);
  bindLocationEditor();

  const needle = $('#needle');
  needle.style.transform = 'rotate(' + bearing + 'deg)'; // no device heading yet: phone held with its top to the north
  let last = null;
  const apply = (heading) => {
    last = heading;
    needle.style.transform = 'rotate(' + (bearing - heading) + 'deg)';
    $('#deg').textContent = ar(Math.round(bearing)) + '°';
    $('#deg').dir = 'ltr';
    $('#compass-note').textContent = 'بوصلة الجهاز شغالة — لف الموبايل لحد ما السهم يبقى لفوق.';
  };

  const attach = () => {
    const handler = (e) => {
      let heading = null;
      if (typeof e.webkitCompassHeading === 'number') heading = e.webkitCompassHeading;
      else if (e.alpha != null && (e.absolute || e.type === 'deviceorientationabsolute')) heading = (360 - e.alpha) % 360;
      else if (e.alpha != null && last === null) heading = (360 - e.alpha) % 360;
      if (heading != null) apply(heading);
    };
    window.addEventListener('deviceorientationabsolute', handler, true);
    window.addEventListener('deviceorientation', handler, true);
    compassStop = () => {
      window.removeEventListener('deviceorientationabsolute', handler, true);
      window.removeEventListener('deviceorientation', handler, true);
    };
  };

  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    const btn = $('#ask-compass');
    btn.hidden = false;
    btn.addEventListener('click', () => {
      DeviceOrientationEvent.requestPermission().then((r) => {
        if (r === 'granted') { btn.hidden = true; attach(); }
      }).catch(() => {});
    });
  } else if (typeof DeviceOrientationEvent !== 'undefined') {
    attach();
  }
}

/* ============================================================
   ADHKAR
   ============================================================ */
function adhkarProgress() {
  const p = store.get('adhkar', null);
  if (!p || p.date !== todayKey()) {
    const fresh = { date: todayKey(), left: {} };
    store.set('adhkar', fresh);
    return fresh;
  }
  return p;
}

function viewAdhkarList() {
  setChrome('adhkar', 'الأذكار', false, '');
  const cats = state.adhkar.cats;
  const list = cats.map((c) => (
    '<a href="#/adhkar/' + c.id + '">' +
      '<span class="num-badge">' + ar(c.items.length) + '</span>' +
      '<span style="flex:1"><span class="name">' + esc(c.k) + '</span></span><span class="muted">›</span></a>'
  )).join('');
  $('#app').innerHTML =
    '<div class="searchbar"><input type="search" id="asearch" placeholder="ابحث في أبواب الأذكار" aria-label="بحث"></div>' +
    '<div class="list" id="adhkar-list">' + list + '</div>' +
    '<p class="muted small" style="text-align:center;margin:16px 0">النصوص والأسانيد من كتاب «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني.</p>';
  const input = $('#asearch');
  input.addEventListener('input', () => {
    const nq = normalize(input.value.trim());
    const filtered = cats.filter((c) => normalize(c.k).includes(nq));
    $('#adhkar-list').innerHTML = filtered.length ? filtered.map((c) => (
      '<a href="#/adhkar/' + c.id + '"><span class="num-badge">' + ar(c.items.length) + '</span>' +
      '<span style="flex:1"><span class="name">' + esc(c.k) + '</span></span><span class="muted">›</span></a>'
    )).join('') : '<div class="item muted">مفيش نتائج</div>';
  });
}

function viewAdhkarCat(id) {
  const cat = state.adhkar.cats[id];
  if (!cat) { location.hash = '#/adhkar'; return; }
  setChrome('adhkar', cat.k, true, '<button class="icon-btn" id="reset-cat" aria-label="إعادة العد">↺</button>');
  $('#back').onclick = () => { location.hash = '#/adhkar'; };
  const prog = adhkarProgress();

  const cards = cat.items.map((it, i) => {
    const key = id + ':' + i;
    const left = prog.left[key] != null ? prog.left[key] : it.c;
    const done = left <= 0;
    return '<div class="card dhikr' + (done ? ' done' : '') + '" data-key="' + key + '" data-total="' + it.c + '">' +
      '<div class="text">' + esc(it.x) + '</div>' +
      (it.f ? '<div class="fadl">' + esc(it.f) + '</div>' : '') +
      (it.r ? '<div class="ref">' + esc(it.r) + '</div>' : '') +
      '<div class="dhikr-foot"><button class="count-btn" data-k="' + key + '">' + (done ? 'تم ✓' : ar(left)) + '</button>' +
      '<span class="muted small">' + (it.c > 1 ? 'التكرار: ' + ar(it.c) : 'مرة واحدة') + '</span></div>' +
    '</div>';
  }).join('');

  $('#app').innerHTML = cards +
    '<p class="muted small" style="text-align:center;margin:16px 0">اضغط على العداد بعد كل ذكر، والعداد بيترجع تاني بكرة.</p>';

  $('#reset-cat').onclick = () => {
    const p = adhkarProgress();
    cat.items.forEach((it, i) => { delete p.left[id + ':' + i]; });
    store.set('adhkar', p);
    viewAdhkarCat(id);
  };

  $$('.count-btn').forEach((btn) => btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const key = btn.dataset.k;
    const card = btn.closest('.dhikr');
    const total = +card.dataset.total;
    const p = adhkarProgress();
    let left = p.left[key] != null ? p.left[key] : total;
    left = Math.max(0, left - 1);
    p.left[key] = left;
    store.set('adhkar', p);
    if (left <= 0) { card.classList.add('done'); btn.textContent = 'تم ✓'; }
    else btn.textContent = ar(left);
  }));
}

/* ============================================================
   TASBIH
   ============================================================ */
const TASBIH_DHIKR = [
  { t: 'سُبْحَانَ اللَّه', n: 'سبحان الله' },
  { t: 'الْحَمْدُ لِلَّه', n: 'الحمد لله' },
  { t: 'اللَّهُ أَكْبَر', n: 'الله أكبر' },
  { t: 'لَا إِلَهَ إِلَّا اللَّه', n: 'لا إله إلا الله' },
  { t: 'أَسْتَغْفِرُ اللَّه', n: 'أستغفر الله' },
];

function tasbihState() {
  const s = store.get('tasbih', null);
  const today = todayKey();
  const base = s && typeof s.count === 'number' ? s : { d: 0, target: 33, count: 0, total: 0, day: today };
  if (base.day !== today) { base.total = 0; base.day = today; }
  if (typeof base.d !== 'number' || !TASBIH_DHIKR[base.d]) base.d = 0;
  if (base.target !== 33 && base.target !== 100) base.target = 33;
  return base;
}

function buzz(ms) {
  if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} }
}

function paintBeads(count) {
  const pos = ((count % 33) + 33) % 33;
  $$('.misbaha .bead').forEach((b, i) => {
    b.classList.toggle('past', i < pos);
    b.classList.toggle('now', i === pos);
  });
}

function viewTasbih() {
  setChrome('tasbih', 'المسبحة', false, '');
  const st = tasbihState();
  const chips = TASBIH_DHIKR.map((d, i) => (
    '<button class="chip' + (i === st.d ? ' on' : '') + '" data-d="' + i + '">' + esc(d.n) + '</button>'
  )).join('');

  let beads = '';
  for (let i = 0; i < 33; i++) beads += '<span class="bead" style="--i:' + i + '"></span>';

  $('#app').innerHTML =
    '<div class="chips tasbih-chips" style="justify-content:center;margin:14px 0 6px">' + chips + '</div>' +
    '<div class="misbaha" id="misbaha">' +
      '<div class="beads">' + beads + '</div>' +
      '<button id="tasbih-btn" class="misbaha-core" aria-label="عدّاد التسبيح">' +
        '<span class="tb-dhikr">' + esc(TASBIH_DHIKR[st.d].t) + '</span>' +
        '<span class="tb-count" id="tb-count">' + ar(st.count) + '</span>' +
        '<span class="tb-target" id="tb-target">من ' + ar(st.target) + '</span>' +
      '</button>' +
    '</div>' +
    '<div class="tasbih-targets">' +
      '<button class="chip' + (st.target === 33 ? ' on' : '') + '" data-t="33">٣٣</button>' +
      '<button class="chip' + (st.target === 100 ? ' on' : '') + '" data-t="100">١٠٠</button>' +
      '<button class="chip" id="tb-reset">تصفير</button>' +
    '</div>' +
    '<p class="muted small" style="text-align:center;margin:10px 0 0">العدد بيتحفظ لوحده لو قفلت التطبيق • إجمالي النهارده: <b id="tb-total" class="tb-total">' + (st.total ? ar(st.total) + ' تسبيحة' : 'لسه ما بدأتش') + '</b></p>';

  paintBeads(st.count);
  const btn = $('#tasbih-btn');
  btn.addEventListener('click', () => {
    const s = tasbihState();
    s.count += 1;
    if (s.count >= s.target) {
      s.total += s.target;
      s.count = 0;
      buzz([30, 40, 60]);
      btn.classList.add('done');
      setTimeout(() => btn.classList.remove('done'), 450);
      $('#tb-total').textContent = ar(s.total) + ' تسبيحة';
    } else {
      buzz(12);
    }
    store.set('tasbih', s);
    $('#tb-count').textContent = ar(s.count);
    paintBeads(s.count);
  });

  $$('.tasbih-chips .chip').forEach((c) => c.addEventListener('click', () => {
    const s = tasbihState();
    s.d = +c.dataset.d;
    store.set('tasbih', s);
    $$('.tasbih-chips .chip').forEach((x) => x.classList.toggle('on', x === c));
    $('.tb-dhikr').textContent = TASBIH_DHIKR[s.d].t;
  }));

  $$('.tasbih-targets .chip[data-t]').forEach((c) => c.addEventListener('click', () => {
    const s = tasbihState();
    s.target = +c.dataset.t;
    s.count = 0;
    store.set('tasbih', s);
    $$('.tasbih-targets .chip[data-t]').forEach((x) => x.classList.toggle('on', x === c));
    $('#tb-count').textContent = ar(0);
    $('#tb-target').textContent = 'من ' + ar(s.target);
  }));

  $('#tb-reset').addEventListener('click', () => {
    const s = tasbihState();
    s.count = 0;
    store.set('tasbih', s);
    $('#tb-count').textContent = ar(0);
    paintBeads(0);
  });
}

/* ============================================================
   RADIO
   ============================================================ */
const RADIO = [
  { id: 'tarateel', name: 'إذاعة القرآن الكريم — ترتيل متواصل', url: 'https://qurango.net/radio/tarateel', d: 'قرآن كريم على مدار اليوم' },
  { id: 'basit', name: 'عبد الباسط عبد الصمد', url: 'https://qurango.net/radio/abdulbasit_abdulsamad', d: 'تلاوات متواصلة' },
  { id: 'husary', name: 'محمود خليل الحصري', url: 'https://qurango.net/radio/mahmoud_khalil_alhussary', d: 'تلاوات متواصلة' },
  { id: 'ismail', name: 'مصطفى إسماعيل', url: 'https://qurango.net/radio/mustafa_ismail', d: 'تلاوات متواصلة' },
  { id: 'ajamy', name: 'أحمد بن علي العجمي', url: 'https://qurango.net/radio/ahmad_alajmy', d: 'تلاوات متواصلة' },
  { id: 'afasy', name: 'مشاري العفاسي', url: 'https://qurango.net/radio/mishary_alafasi', d: 'تلاوات متواصلة' },
  { id: 'dosari', name: 'ياسر الدوسري', url: 'https://qurango.net/radio/yasser_aldosari', d: 'تلاوات متواصلة' },
  { id: 'shuraim', name: 'سعود الشريم', url: 'https://qurango.net/radio/saud_alshuraim', d: 'تلاوات متواصلة' },
  { id: 'jaber', name: 'علي جابر', url: 'https://qurango.net/radio/ali_jaber', d: 'تلاوات متواصلة' },
];
const radioAudio = new Audio();
radioAudio.preload = 'none';
let radioPlaying = null;

function stopRadio() {
  try { radioAudio.pause(); radioAudio.removeAttribute('src'); } catch (e) {}
  radioPlaying = null;
}

let radioQueue = [];
let radioSwitching = false;

function playStation(st) {
  stopAudio();
  radioSwitching = false;
  radioQueue = [st].concat(RADIO.filter((x) => x.id !== st.id));
  tryNextStation();
}

function tryNextStation() {
  const st = radioQueue.shift();
  showPlayer(true);
  if (!st) {
    radioPlaying = null;
    $('#p-title').textContent = 'إذاعة القرآن الكريم';
    $('#p-sub').textContent = 'تعذر فتح البث — جرب تاني';
    return;
  }
  radioPlaying = st;
  $('#p-title').textContent = st.name;
  $('#p-sub').textContent = 'جاري الاتصال…';
  radioAudio.src = st.url;
  const p = radioAudio.play();
  if (p && p.then) {
    p.then(() => {
      $('#p-sub').textContent = 'بث مباشر';
      $('#p-play').textContent = '❚❚';
    }).catch(() => { if (!radioSwitching) tryNextStation(); });
  }
}

radioAudio.addEventListener('error', () => {
  if (radioPlaying && !radioSwitching) tryNextStation();
});

function viewRadio() {
  setChrome('radio', 'بث مباشر متنوع', false, '');
  const list = RADIO.map((s) => (
    '<a href="#" data-st="' + s.id + '">' +
      '<span class="num-badge"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="2.2"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 15.8a5.4 5.4 0 0 0 0-7.6M5.4 5.4a9.4 9.4 0 0 0 0 13.2M18.6 18.6a9.4 9.4 0 0 0 0-13.2"/></svg></span>' +
      '<span style="flex:1"><span class="name">' + esc(s.name) + '</span><span class="meta">' + esc(s.d) + '</span></span>' +
      '<span class="muted">▶</span></a>'
  )).join('');

  const reciters = RECITERS.map((r) => '<button class="chip" data-r="' + r.id + '">' + esc(r.name) + '</button>').join('');

  $('#app').innerHTML =
    '<div class="card radio-hero">' +
      '<div class="radio-hero-t">بث مباشر متنوع</div>' +
      '<div class="radio-hero-s">قرآن كريم وقرّاء — محتاج إنترنت، ولو مصدر تعطّل بنجرب اللي بعده لوحدنا</div>' +
    '</div>' +
    '<div class="list">' + list + '</div>' +
    '<a class="card official" href="https://www.maspero.eg/stream/7" target="_blank" rel="noopener">' +
      '<div class="official-t">إذاعة القرآن الكريم من القاهرة — البث الرسمي</div>' +
      '<div class="official-s">بيفتح مشغّل الهيئة الوطنية للإعلام في تاب جديد · بثها المباشر بيشتغل على http بس، فالموبايل بيمنعه جوه التطبيق</div>' +
    '</a>' +
    '<div class="section-title">تشغيل متواصل لقارئ</div>' +
    '<div class="card"><div class="chips">' + reciters + '</div>' +
      '<p class="muted small" style="margin:10px 0 0">اختار القارئ، والمشغّل هيكمّل السورة اللي بعدها لوحده لآخر المصحف. تقدر توقف من الشريط اللي تحت.</p>' +
      '<button class="btn" id="start-cont" style="margin-top:10px;width:100%">ابدأ من سورة الفاتحة</button></div>';

  $$('[data-st]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const st = RADIO.find((x) => x.id === a.dataset.st);
    if (st) playStation(st);
  }));
  $$('[data-r]').forEach((c) => c.addEventListener('click', () => {
    settings.reciter = c.dataset.r; saveSettings();
    $$('[data-r]').forEach((x) => x.classList.toggle('on', x === c));
  }));
  $('#start-cont').addEventListener('click', () => { stopRadio(); location.hash = '#/surah/1?play=1'; });
}

/* ============================================================
   CALENDAR
   ============================================================ */
const OCCASIONS = [
  { m: 1, d: 1, t: 'رأس السنة الهجرية' },
  { m: 1, d: 10, t: 'يوم عاشوراء (يُصام مع التاسع)' },
  { m: 3, d: 12, t: 'المولد النبوي الشريف' },
  { m: 7, d: 27, t: 'الإسراء والمعراج' },
  { m: 9, d: 1, t: 'أول رمضان' },
  { m: 9, d: 27, t: 'ليلة القدر (تُتحرّى في العشر الأواخر)' },
  { m: 10, d: 1, t: 'عيد الفطر المبارك' },
  { m: 12, d: 9, t: 'يوم عرفة' },
  { m: 12, d: 10, t: 'عيد الأضحى المبارك' },
];

function hijriOf(date) {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Africa/Cairo',
    }).formatToParts(date);
    const g = (t) => +(parts.find((p) => p.type === t) || {}).value;
    return { d: g('day'), m: g('month'), y: g('year') };
  } catch (e) { return null; }
}

const HIJRI_MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const GREG_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function viewCalendar() {
  setChrome('calendar', 'التقويم', true, '');
  $('#back').onclick = () => { if (history.length > 1) history.back(); else location.hash = '#/'; };
  const now = new Date();
  const h = hijriOf(now);

  // upcoming occasions within the next 400 days
  const upcoming = [];
  for (let i = 0; i < 400 && upcoming.length < 8; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    const hd = hijriOf(d);
    if (!hd) break;
    const occ = OCCASIONS.find((o) => o.m === hd.m && o.d === hd.d);
    if (occ) upcoming.push({ in: i, t: occ.t, g: d, h: hd });
  }

  const list = upcoming.map((u) => (
    '<div class="item"><span class="num-badge">' + (u.in === 0 ? 'اليوم' : ar(u.in) + 'ي') + '</span>' +
    '<span style="flex:1"><span class="name">' + esc(u.t) + '</span>' +
    '<span class="meta">' + ar(u.g.getDate()) + ' ' + GREG_MONTHS[u.g.getMonth()] + ' ' + u.g.getFullYear() +
    ' • ' + ar(u.h.d) + ' ' + HIJRI_MONTHS[u.h.m - 1] + ' ' + ar(u.h.y) + ' هـ</span></span></div>'
  )).join('');

  $('#app').innerHTML =
    '<div class="card" style="text-align:center">' +
      '<div class="muted small">' + WEEKDAYS[now.getDay()] + '</div>' +
      '<div style="font-size:22px;font-weight:700;margin-top:2px">' + ar(now.getDate()) + ' ' + GREG_MONTHS[now.getMonth()] + ' ' + now.getFullYear() + '</div>' +
      (h ? '<div style="color:var(--accent);font-weight:700;margin-top:4px">' + ar(h.d) + ' ' + HIJRI_MONTHS[h.m - 1] + ' ' + ar(h.y) + ' هـ</div>' : '') +
    '</div>' +
    '<div class="section-title">المناسبات الجاية</div>' +
    '<div class="list">' + (list || '<div class="item muted">لا توجد مناسبات في السنة القادمة</div>') + '</div>' +
    '<p class="muted small" style="text-align:center;margin:14px 0">التاريخ الهجري محسوب بتقويم أم القرى، وقد يختلف يومًا عن الرؤية الشرعية في بلدك.</p>';
}

/* ============================================================
   TEACHING (prayer / wudu / ghusl)
   ============================================================ */
const TEACH = {
  wudu: {
    t: 'الوضوء',
    d: 'خطوات الوضوء الصحيح',
    steps: [
      ['النية والتسمية', 'انوِ الوضوء بقلبك، وقل: «بسم الله».'],
      ['غسل الكفين', 'اغسل كفيك ثلاث مرات قبل أن تدخلهما في الماء.'],
      ['المضمضة', 'خذ ماءً في فمك وحرّكه ثم أخرجه، ثلاث مرات.'],
      ['الاستنشاق', 'اسحب الماء إلى أنفك واستنثره (أخرجه)، ثلاث مرات.'],
      ['غسل الوجه', 'من أعلى الجبهة إلى أسفل الذقن، ومن الأذن إلى الأذن، ثلاث مرات.'],
      ['غسل اليدين مع المرفقين', 'ابدأ باليمنى ثم اليسرى، من أطراف الأصابع إلى ما فوق المرفق، ثلاث مرات.'],
      ['مسح الرأس', 'امسح رأسك بيديك مرة واحدة، من مقدمة الرأس إلى القفا ثم ترجع.'],
      ['مسح الأذنين', 'امسح أذنيك مرة واحدة بسبابتك، وداخل الأذن بإبهامك.'],
      ['غسل الرجلين مع الكعبين', 'ابدأ باليمنى ثم اليسرى، من الأصابع إلى ما فوق الكعب، ثلاث مرات.'],
      ['دعاء بعد الوضوء', '«أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله، اللهم اجعلني من التوابين واجعلني من المتطهرين».'],
    ],
  },
  ghusl: {
    t: 'الغسل',
    d: 'خطوات الغسل من الجنابة',
    steps: [
      ['النية', 'انوِ الغسل بقلبك وقل: «بسم الله».'],
      ['غسل اليدين', 'اغسل يديك ثلاث مرات.'],
      ['غسل الفرج وما حوله', 'اغسل موضع الأذى ثم أزل ما على يدك.'],
      ['الوضوء', 'توضأ وضوءًا كاملًا كالوضوء للصلاة (ويجوز تأخير غسل القدمين).'],
      ['غسل الرأس', 'صب الماء على رأسك ثلاث مرات، وخلّل أصول الشعر حتى يصل الماء إلى البشرة.'],
      ['تعميم الجسم', 'عمّم جسمك كله بالماء، وابدأ بالشق الأيمن ثم الأيسر، مع دلك الجسم.'],
      ['غسل القدمين', 'اغسل قدميك إن لم تكن غسلتهما في الوضوء.'],
    ],
  },
  prayer: {
    t: 'الصلاة',
    d: 'خطوات الصلاة خطوة بخطوة',
    steps: [
      ['الاستعداد', 'تطهّر بالوضوء، واستقبل القبلة، واستحضر النية بقلبك.'],
      ['تكبيرة الإحرام', 'قل: «الله أكبر» وارفع يديك إلى منكبيك أو أذنيك.'],
      ['القيام والقراءة', 'ضع يدك اليمنى على اليسرى على صدرك، واقرأ دعاء الاستفتاح ثم الفاتحة وما تيسر من القرآن.'],
      ['الركوع', 'اركع حتى يكون ظهرك مستويًا، وقل: «سبحان ربي العظيم» ثلاث مرات.'],
      ['الرفع من الركوع', 'ارفع وقل: «سمع الله لمن حمده»، ثم «ربنا ولك الحمد».'],
      ['السجود', 'اسجد على سبعة أعضاء (الجبين والأنف والكفين والركبتين وأطراف القدمين)، وقل: «سبحان ربي الأعلى» ثلاث مرات.'],
      ['الجلوس بين السجدتين', 'اجلس وقل: «رب اغفر لي».'],
      ['السجدة الثانية', 'اسجد مرة أخرى مثل السجدة الأولى.'],
      ['الركعة الثانية', 'قم وكرّر ما فعلت في الركعة الأولى.'],
      ['التشهد', 'اجلس بعد الركعة الثانية واقرأ التشهد، وفي الأخيرة أضف الصلاة على النبي ﷺ.'],
      ['التسليم', 'قل: «السلام عليكم ورحمة الله» عن يمينك ثم عن يسارك.'],
    ],
  },
};

function viewTeachList() {
  setChrome('teach', 'التعليم', true, '');
  $('#back').onclick = () => { if (history.length > 1) history.back(); else location.hash = '#/'; };
  const items = Object.keys(TEACH).map((k) => (
    '<a href="#/teach/' + k + '"><span class="num-badge">' + ar(TEACH[k].steps.length) + '</span>' +
    '<span style="flex:1"><span class="name">' + esc(TEACH[k].t) + '</span><span class="meta">' + esc(TEACH[k].d) + '</span></span>' +
    '<span class="muted">›</span></a>'
  )).join('');
  $('#app').innerHTML = '<div class="list">' + items + '</div>' +
    '<p class="muted small" style="text-align:center;margin:14px 0">الخطوات على المذهب المشهور عند جمهور أهل العلم، ولو فيه تفصيل في مذهبك اسأل شيخك.</p>';
}

function viewTeach(key) {
  const t = TEACH[key];
  if (!t) { location.hash = '#/teach'; return; }
  setChrome('teach', t.t, true, '');
  $('#back').onclick = () => { location.hash = '#/teach'; };
  const steps = t.steps.map((s, i) => (
    '<div class="card teach-step"><div class="step-num">' + ar(i + 1) + '</div>' +
    '<div><div class="step-t">' + esc(s[0]) + '</div><div class="step-d">' + esc(s[1]) + '</div></div></div>'
  )).join('');
  $('#app').innerHTML = '<div class="card"><b>' + esc(t.d) + '</b><div class="muted small">اتبع الخطوات بالترتيب</div></div>' + steps;
}

/* ============================================================
   THEME (auto by device time, or manual)
   ============================================================ */
const themeState = { mode: store.get('theme', 'auto') };
const darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function resolvedTheme() {
  if (themeState.mode === 'light' || themeState.mode === 'dark') return themeState.mode;
  return darkQuery && darkQuery.matches ? 'dark' : 'light';
}
const THEME_ICON = { auto: '◐', light: '☀', dark: '☾' };
const THEME_NAME = { auto: 'تلقائي حسب الجهاز', light: 'نهاري', dark: 'ليلي' };

function applyTheme() {
  const t = resolvedTheme();
  document.documentElement.dataset.theme = t;
  const btn = $('#theme-toggle');
  if (btn) {
    btn.textContent = THEME_ICON[themeState.mode] || '◐';
    btn.setAttribute('aria-label', 'الثيم: ' + (THEME_NAME[themeState.mode] || 'تلقائي'));
    btn.setAttribute('title', 'الثيم: ' + (THEME_NAME[themeState.mode] || 'تلقائي'));
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'dark' ? '#0A1024' : '#F6F1E6');
}
function cycleTheme() {
  themeState.mode = themeState.mode === 'auto' ? 'light' : themeState.mode === 'light' ? 'dark' : 'auto';
  store.set('theme', themeState.mode);
  applyTheme();
  const names = { auto: 'تلقائي حسب الجهاز', light: 'نهاري', dark: 'ليلي' };
  const t = document.createElement('div');
  t.className = 'notice';
  t.style.cssText = 'position:fixed;inset-inline:14px;bottom:calc(var(--tabbar-h) + 80px);z-index:60;text-align:center;max-width:520px;margin:0 auto';
  t.textContent = 'الثيم: ' + names[themeState.mode];
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1400);
}
if (darkQuery) {
  const onChange = () => { if (themeState.mode === 'auto') applyTheme(); };
  if (darkQuery.addEventListener) darkQuery.addEventListener('change', onChange);
  else if (darkQuery.addListener) darkQuery.addListener(onChange);
}
applyTheme();

/* ============================================================
   HAJJ & UMRAH
   ============================================================ */
const HAJJ = {
  umrah: {
    t: 'خطوات العمرة',
    steps: [
      ['الإحرام والتلبية', 'اغتسل وتطيّب، والبس لباس الإحرام عند الميقات، وانْوِ العمرة وقل: «لبيك اللهم لبيك، لبيك لا شريك لك لبيك، إن الحمد والنعمة لك والملك، لا شريك لك».'],
      ['الطواف', 'سبعة أشواط حول الكعبة، تبدأ من الحجر الأسود وتنتهي عنده، والبيت على يسارك.'],
      ['صلاة ركعتين', 'صلِّ ركعتين خلف مقام إبراهيم إن تيسّر، أو في أي مكان بالمسجد الحرام.'],
      ['السعي', 'سبعة أشواط بين الصفا والمروة، تبدأ بالصفا وتنتهي بالمروة.'],
      ['الحلق أو التقصير', 'احلق شعرك أو قصّر منه، وبكده تمّت العمرة وحلّ لك ما كان محرّمًا بالإحرام.'],
    ],
  },
  hajj: {
    t: 'الحج يوم بيوم',
    steps: [
      ['٨ ذو الحجة — يوم التروية', 'أحرم بالحج من مكانك، وتوجّه إلى منى، وصلِّ بها الظهر والعصر والمغرب والعشاء والفجر قصرًا بلا جمع، وبِتْ بمنى.'],
      ['٩ ذو الحجة — يوم عرفة', 'قف بعرفة من زوال الشمس إلى الغروب، وادعُ واذكر الله كثيرًا. بعد الغروب ادفع إلى مزدلفة وبِتْ بها، وصلِّ المغرب والعشاء جمعًا.'],
      ['١٠ ذو الحجة — يوم النحر', 'ارمِ جمرة العقبة بسبع حصيات، ثم اذبح الهدي إن كنت متمتعًا، ثم احلق أو قصّر، ثم طُف طواف الإفاضة واسعَ إن كان عليك سعي، وبِتْ بمنى.'],
      ['١١ و١٢ ذو الحجة — أيام التشريق', 'ارمِ الجمرات الثلاث (الصغرى ثم الوسطى ثم الكبرى) بعد الزوال، كل جمرة بسبع حصيات، وبِتْ بمنى.'],
      ['١٣ ذو الحجة', 'لمن تأخّر عن النفرة: ارمِ الجمرات الثلاث بعد الزوال ثم انفر إلى مكة.'],
      ['طواف الوداع', 'آخر ما تفعله بمكة: طواف الوداع حول الكعبة سبعة أشواط، ثم تنفر إلى بلدك.'],
    ],
  },
  mistakes: {
    t: 'أخطاء شائعة',
    steps: [
      ['التلبية الجماعية بصوت واحد', 'السنة أن يلبّي كل شخص بنفسه، لا أن يتبع الناس صوت واحد.'],
      ['الطواف بالبيت للتبرك أو لمسه', 'الطواف عبادة، ولا يُتمسّح بالكعبة ولا تُقبَّل إلا الحجر الأسود والركن اليماني إن تيسّر دون تزاحم.'],
      ['رمي الجمرات بالأحذية أو الحجارة الكبيرة', 'الرمي بحصى صغيرة مثل حبة الفول.'],
      ['ترك المبيت بمنى أو مزدلفة', 'المبيت من واجبات الحج، وتركه يحتاج فدية.'],
      ['الاعتقاد بوجوب طواف الوداع للمعتمر', 'طواف الوداع للحاج، وهو سنة عند بعض أهل العلم للمعتمر.'],
      ['التزاحم لتقبيل الحجر الأسود', 'الإشارة إليه باليد كافية، والتزاحم وإيذاء الناس أولى بالترك.'],
    ],
  },
};

function viewHajj(part) {
  const keys = ['umrah', 'hajj', 'mistakes'];
  setChrome('hajj', part ? HAJJ[part].t : 'الحج والعمرة', true, '');
  $('#back').onclick = () => { if (part) location.hash = '#/hajj'; else if (history.length > 1) history.back(); else location.hash = '#/'; };
  if (!part) {
    $('#app').innerHTML = '<div class="list">' + keys.map((k) => (
      '<a href="#/hajj/' + k + '"><span class="num-badge">' + ar(HAJJ[k].steps.length) + '</span>' +
      '<span style="flex:1"><span class="name">' + esc(HAJJ[k].t) + '</span></span><span class="muted">›</span></a>'
    )).join('') + '</div>' +
      '<p class="muted small" style="text-align:center;margin:14px 0">الخطوات مختصرة على المذهب المشهور، ولو فيه تفصيل في مذهبك اسأل أهل العلم.</p>';
    return;
  }
  const p = HAJJ[part];
  $('#app').innerHTML = p.steps.map((s, i) => (
    '<div class="card teach-step"><div class="step-num">' + ar(i + 1) + '</div>' +
    '<div><div class="step-t">' + esc(s[0]) + '</div><div class="step-d">' + esc(s[1]) + '</div></div></div>'
  )).join('');
}

/* ============================================================
   ABOUT
   ============================================================ */
function viewAbout() {
  setChrome('about', 'عن التطبيق', true, '');
  $('#back').onclick = () => { if (history.length > 1) history.back(); else location.hash = '#/'; };
  $('#app').innerHTML =
    '<div class="card"><h2 style="margin-top:0">بيان</h2>' +
    '<p>تطبيق مجاني بالكامل، بدون إعلانات وبدون تتبع وبدون تسجيل. يشتغل على الموبايل ويمكن تثبيته على الشاشة الرئيسية من قايمة المتصفح («إضافة إلى الشاشة الرئيسية»).</p>' +
    '<p class="muted small">الإصدار الأول: المصحف كامل، تلاوات لثمانية شيوخ، مواقيت الصلاة والقبلة، وأذكار الصباح والمساء مع بقية أبواب حصن المسلم.</p></div>' +

    '<div class="card"><div class="section-title" style="margin-top:0">المصادر</div>' +
    '<p><b>نص المصحف:</b> النص العثماني لمصحف المدينة (مجمع الملك فهد لطباعة المصحف الشريف) كما تنشره منصة Quran.com، ١١٤ سورة و٦٢٣٦ آية.</p>' +
    '<p><b>التلاوات:</b> ملفات صوتية لكل آية من موقع EveryAyah.com، بقراءة الشيوخ: العفاسي، عبد الباسط، الحصري، المنشاوي، السديس، المعيقلي، الغامدي، العجمي.</p>' +
    '<p><b>مواقيت الصلاة:</b> خدمة AlAdhan.com، وطرق الحساب متاحة للاختيار (المصرية، أم القرى، رابطة العالم الإسلامي، وغيرها).</p>' +
    '<p><b>القبلة:</b> تُحسب داخل جهازك رياضيًا من إحداثياتك إلى إحداثيات الكعبة (٢١٫٤٢٢٥° شمالًا، ٣٩٫٨٢٥٢° شرقًا).</p>' +
    '<p><b>التجويد الملوّن:</b> ترميز أحكام التجويد جاهز من نسخة <b>quran-tajweed</b> المنشورة على AlQuran Cloud (وهي مبنية على مصحف المدينة)، مع مفتاح ألوان لكل حكم. وضع الترتيل البطيء يعيد الآية ثلاث مرات بسرعة أهدأ.</p>' +
    '<p><b>نسخ المصحف:</b> فيه ثلاث نسخ للعرض من نفس النص العثماني: «مصحف المدينة» بخط مصحف المدينة، و«التجويد الملوّن» بألوان الأحكام، و«مصحف بسيط» كل آية في بطاقة لوحدها. تختار النسخة من شاشة المصحف، واختيارك بيفضل محفوظ.</p>' +
    '<p><b>الخط:</b> خط «مصحف المدينة» (KFGQPC Uthmanic Hafs) لكتابة المصحف، ومعه خط «أميري قرآن» كبديل.</p>' +
    '<p><b>الأذكار:</b> من كتاب «حصن المسلم من أذكار الكتاب والسنة» للشيخ سعيد بن علي بن وهف القحطاني، مع ذكر المصدر والحديث لكل ذكر. أذكار الصباح والمساء بنص مشكول كامل من قاعدة بيانات مفتوحة مبنية على نفس الكتاب.</p>' +
    '<p class="muted small">لو لاحظت خطأ في نص آية أو ذكر، بلّغ عنه، والنص القرآني يُراجع دائمًا على المصحف المطبوع.</p></div>' +

    '<div class="card"><div class="section-title" style="margin-top:0">اللي جاي</div>' +
    '<p class="muted">النسخة الجاية: الأحاديث، الفقه، قصص الأنبياء والصحابة، التفسير الميسر، وترجمة معاني القرآن.</p></div>';
}

/* ---------- init ---------- */
document.documentElement.style.setProperty('--font-quran', settings.font + 'px');
initPlayerControls();
boot();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
