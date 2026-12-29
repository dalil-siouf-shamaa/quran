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
const arN = (n) => ar(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','));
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
  { font: 27, pfs: 32, reciter: RECITERS[0].id, loc: null, method: null, tajweed: true, tarteel: false, mushaf: null, station: 'tarateel', adhan: 'a1', adhanOn: {} },
  store.get('settings', {})
);
const saveSettings = () => store.set('settings', settings);

/* ---------- mushaf editions (all three render the same Uthmani text) ---------- */
const MUSHAF_EDITIONS = [
  { id: 'madinah', name: 'مصحف المدينة', short: 'المدينة', desc: 'صفحة مصحف حقيقية بإطار ذهبي، سور متصلة وأرقام آيات مزخرفة' },
  { id: 'tajweed', name: 'التجويد الملوّن', short: 'التجويد', desc: 'نفس الصفحة بألوان أحكام التجويد، ومعاها مفتاح للألوان' },
  { id: 'simple', name: 'قراءة مبسّطة', short: 'مبسّطة', desc: 'السورة كاملة في شاشة واحدة ببطاقات، أسهل للمتابعة والحفظ' },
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

const PAGES_META = {"p":[[1,1],[2,1],[2,6],[2,17],[2,25],[2,30],[2,38],[2,49],[2,58],[2,62],[2,70],[2,77],[2,84],[2,89],[2,94],[2,102],[2,106],[2,113],[2,120],[2,127],[2,135],[2,142],[2,146],[2,154],[2,164],[2,170],[2,177],[2,182],[2,187],[2,191],[2,197],[2,203],[2,211],[2,216],[2,220],[2,225],[2,231],[2,234],[2,238],[2,246],[2,249],[2,253],[2,257],[2,260],[2,265],[2,270],[2,275],[2,282],[2,283],[3,1],[3,10],[3,16],[3,23],[3,30],[3,38],[3,46],[3,53],[3,62],[3,71],[3,78],[3,84],[3,92],[3,101],[3,109],[3,116],[3,122],[3,133],[3,141],[3,149],[3,154],[3,158],[3,166],[3,174],[3,181],[3,187],[3,195],[4,1],[4,7],[4,12],[4,15],[4,20],[4,24],[4,27],[4,34],[4,38],[4,45],[4,52],[4,60],[4,66],[4,75],[4,80],[4,87],[4,92],[4,95],[4,102],[4,106],[4,114],[4,122],[4,128],[4,135],[4,141],[4,148],[4,155],[4,163],[4,171],[4,176],[5,3],[5,6],[5,10],[5,14],[5,18],[5,24],[5,32],[5,37],[5,42],[5,46],[5,51],[5,58],[5,65],[5,71],[5,77],[5,83],[5,90],[5,96],[5,104],[5,109],[5,114],[6,1],[6,9],[6,19],[6,28],[6,36],[6,45],[6,53],[6,60],[6,69],[6,74],[6,82],[6,91],[6,95],[6,102],[6,111],[6,119],[6,125],[6,132],[6,138],[6,143],[6,147],[6,152],[6,158],[7,1],[7,12],[7,23],[7,31],[7,38],[7,44],[7,52],[7,58],[7,68],[7,74],[7,82],[7,88],[7,96],[7,105],[7,121],[7,131],[7,138],[7,144],[7,150],[7,156],[7,160],[7,164],[7,171],[7,179],[7,188],[7,196],[8,1],[8,9],[8,17],[8,26],[8,34],[8,41],[8,46],[8,53],[8,62],[8,70],[9,1],[9,7],[9,14],[9,21],[9,27],[9,32],[9,37],[9,41],[9,48],[9,55],[9,62],[9,69],[9,73],[9,80],[9,87],[9,94],[9,100],[9,107],[9,112],[9,118],[9,123],[10,1],[10,7],[10,15],[10,21],[10,26],[10,34],[10,43],[10,54],[10,62],[10,71],[10,79],[10,89],[10,98],[10,107],[11,6],[11,13],[11,20],[11,29],[11,38],[11,46],[11,54],[11,63],[11,72],[11,82],[11,89],[11,98],[11,109],[11,118],[12,5],[12,15],[12,23],[12,31],[12,38],[12,44],[12,53],[12,64],[12,70],[12,79],[12,87],[12,96],[12,104],[13,1],[13,6],[13,14],[13,19],[13,29],[13,35],[13,43],[14,6],[14,11],[14,19],[14,25],[14,34],[14,43],[15,1],[15,16],[15,32],[15,52],[15,71],[15,91],[16,7],[16,15],[16,27],[16,35],[16,43],[16,55],[16,65],[16,73],[16,80],[16,88],[16,94],[16,103],[16,111],[16,119],[17,1],[17,8],[17,18],[17,28],[17,39],[17,50],[17,59],[17,67],[17,76],[17,87],[17,97],[17,105],[18,5],[18,16],[18,21],[18,28],[18,35],[18,46],[18,54],[18,62],[18,75],[18,84],[18,98],[19,1],[19,12],[19,26],[19,39],[19,52],[19,65],[19,77],[19,96],[20,13],[20,38],[20,52],[20,65],[20,77],[20,88],[20,99],[20,114],[20,126],[21,1],[21,11],[21,25],[21,36],[21,45],[21,58],[21,73],[21,82],[21,91],[21,102],[22,1],[22,6],[22,16],[22,24],[22,31],[22,39],[22,47],[22,56],[22,65],[22,73],[23,1],[23,18],[23,28],[23,43],[23,60],[23,75],[23,90],[23,105],[24,1],[24,11],[24,21],[24,28],[24,32],[24,37],[24,44],[24,54],[24,59],[24,62],[25,3],[25,12],[25,21],[25,33],[25,44],[25,56],[25,68],[26,1],[26,20],[26,40],[26,61],[26,84],[26,112],[26,137],[26,160],[26,184],[26,207],[27,1],[27,14],[27,23],[27,36],[27,45],[27,56],[27,64],[27,77],[27,89],[28,6],[28,14],[28,22],[28,29],[28,36],[28,44],[28,51],[28,60],[28,71],[28,78],[28,85],[29,7],[29,15],[29,24],[29,31],[29,39],[29,46],[29,53],[29,64],[30,6],[30,16],[30,25],[30,33],[30,42],[30,51],[31,1],[31,12],[31,20],[31,29],[32,1],[32,12],[32,21],[33,1],[33,7],[33,16],[33,23],[33,31],[33,36],[33,44],[33,51],[33,55],[33,63],[34,1],[34,8],[34,15],[34,23],[34,32],[34,40],[34,49],[35,4],[35,12],[35,19],[35,31],[35,39],[35,45],[36,13],[36,28],[36,41],[36,55],[36,71],[37,1],[37,25],[37,52],[37,77],[37,103],[37,127],[37,154],[38,1],[38,17],[38,27],[38,43],[38,62],[38,84],[39,6],[39,11],[39,22],[39,32],[39,41],[39,48],[39,57],[39,68],[39,75],[40,8],[40,17],[40,26],[40,34],[40,41],[40,50],[40,59],[40,67],[40,78],[41,1],[41,12],[41,21],[41,30],[41,39],[41,47],[42,1],[42,11],[42,16],[42,23],[42,32],[42,45],[42,52],[43,11],[43,23],[43,34],[43,48],[43,61],[43,74],[44,1],[44,19],[44,40],[45,1],[45,14],[45,23],[45,33],[46,6],[46,15],[46,21],[46,29],[47,1],[47,12],[47,20],[47,30],[48,1],[48,10],[48,16],[48,24],[48,29],[49,5],[49,12],[50,1],[50,16],[50,36],[51,7],[51,31],[51,52],[52,15],[52,32],[53,1],[53,27],[53,45],[54,7],[54,28],[54,50],[55,17],[55,41],[55,68],[56,17],[56,51],[56,77],[57,4],[57,12],[57,19],[57,25],[58,1],[58,7],[58,12],[58,22],[59,4],[59,10],[59,17],[60,1],[60,6],[60,12],[61,6],[62,1],[62,9],[63,5],[64,1],[64,10],[65,1],[65,6],[66,1],[66,8],[67,1],[67,13],[67,27],[68,16],[68,43],[69,9],[69,35],[70,11],[70,40],[71,11],[72,1],[72,14],[73,1],[73,20],[74,18],[74,48],[75,20],[76,6],[76,26],[77,20],[78,1],[78,31],[79,16],[80,1],[81,1],[82,1],[83,7],[83,35],[85,1],[86,1],[87,16],[89,1],[89,24],[91,1],[92,15],[95,1],[97,1],[98,8],[100,10],[103,1],[106,1],[109,1],[112,1]],"j":[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]],"h":[[1,1],[2,26],[2,44],[2,60],[2,75],[2,92],[2,106],[2,124],[2,142],[2,158],[2,177],[2,189],[2,203],[2,219],[2,233],[2,243],[2,253],[2,263],[2,272],[2,283],[3,15],[3,33],[3,52],[3,75],[3,93],[3,113],[3,133],[3,153],[3,171],[3,186],[4,1],[4,12],[4,24],[4,36],[4,58],[4,74],[4,88],[4,100],[4,114],[4,135],[4,148],[4,163],[5,1],[5,12],[5,27],[5,41],[5,51],[5,67],[5,82],[5,97],[5,109],[6,13],[6,36],[6,59],[6,74],[6,95],[6,111],[6,127],[6,141],[6,151],[7,1],[7,31],[7,47],[7,65],[7,88],[7,117],[7,142],[7,156],[7,171],[7,189],[8,1],[8,22],[8,41],[8,61],[9,1],[9,19],[9,34],[9,46],[9,60],[9,75],[9,93],[9,111],[9,122],[10,11],[10,26],[10,53],[10,71],[10,90],[11,6],[11,24],[11,41],[11,61],[11,84],[11,108],[12,7],[12,30],[12,53],[12,77],[12,101],[13,5],[13,19],[13,35],[14,10],[14,28],[15,1],[15,50],[16,1],[16,30],[16,51],[16,75],[16,90],[16,111],[17,1],[17,23],[17,50],[17,70],[17,99],[18,17],[18,32],[18,51],[18,75],[18,99],[19,22],[19,59],[20,1],[20,55],[20,83],[20,111],[21,1],[21,29],[21,51],[21,83],[22,1],[22,19],[22,38],[22,60],[23,1],[23,36],[23,75],[24,1],[24,21],[24,35],[24,53],[25,1],[25,21],[25,53],[26,1],[26,52],[26,111],[26,181],[27,1],[27,27],[27,56],[27,82],[28,12],[28,29],[28,51],[28,76],[29,1],[29,26],[29,46],[30,1],[30,31],[30,54],[31,22],[32,11],[33,1],[33,18],[33,31],[33,51],[33,60],[34,10],[34,24],[34,46],[35,15],[35,41],[36,28],[36,60],[37,22],[37,83],[37,145],[38,21],[38,52],[39,8],[39,32],[39,53],[40,1],[40,21],[40,41],[40,66],[41,9],[41,25],[41,47],[42,13],[42,27],[42,51],[43,24],[43,57],[44,17],[45,12],[46,1],[46,21],[47,10],[47,33],[48,18],[49,1],[49,14],[50,27],[51,31],[52,24],[53,26],[54,9],[55,1],[56,1],[56,75],[57,16],[58,1],[58,14],[59,11],[60,7],[62,1],[63,4],[65,1],[66,1],[67,1],[68,1],[69,1],[70,19],[72,1],[73,20],[75,1],[76,19],[78,1],[80,1],[82,1],[84,1],[87,1],[90,1],[94,1],[100,9]]};
const state = { quran: null, adhkar: null, countries: null, normAyahs: null, pages: null, offs: null, total: 0, stories: null, videos: null };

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
    const [quran, adhkar, countries, stories] = await Promise.all([
      getJSON('quran.json'), getJSON('adhkar.json'), getJSON('countries.json'), getJSON('stories.json').catch(() => null),
    ]);
    state.videos = await getJSON('videos.json').catch(() => null);
    state.quran = quran; state.adhkar = adhkar; state.countries = countries; state.pages = PAGES_META;
    state.stories = stories;
    buildIndex();
    settings.mushaf = mushafEdition();
    settings.tajweed = settings.mushaf === 'tajweed';
    saveSettings();
    router();
    if (settings.tajweed) loadTajweed();
    setInterval(adhanTick, 25000);
    setTimeout(adhanTick, 4000);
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
  const ttl = route === 'home' ? '' : (title || TITLES[route] || 'القرآن الكريم');
  $('#title').textContent = ttl;
  $('#title').hidden = !ttl;
  $('#back').hidden = !showBack;
  $('#topactions').innerHTML = (actionsHTML || '') + '<button class="icon-btn theme-btn" id="theme-toggle" aria-label="الثيم">☾</button>';
  const tb = $('#theme-toggle');
  if (tb) { tb.textContent = resolvedTheme() === 'dark' ? '☀' : '☾'; tb.addEventListener('click', cycleTheme); }
  const tabMap = {
    home: 'prayer', prayer: 'prayer', qibla: 'prayer',
    mushaf: 'quran', surah: 'quran', page: 'quran', listen: 'quran', radio: 'quran',
    library: 'library', worship: 'worship', settings: 'settings',
    adhkar: 'worship', tasbih: 'worship', calendar: 'worship', hadith: 'library',
    ruqya: 'library', teach: 'library', hajj: 'library', about: 'settings',
    stories: 'library', story: 'library', videos: 'library', video: 'library',
  };
  $$('#tabbar a').forEach((a) => {
    a.classList.toggle('active', a.dataset.tab === (tabMap[route] || route));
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

  if (route === 'videos') return viewVideos(parts[1]);
  if (route === 'video') return viewVideo(parts[1]);
  if (route === 'stories') return viewStories(parts[1]);
  if (route === 'story') return viewStory(parts[1], parts[2]);
  if (route === 'library') return viewLibrary();
  if (route === 'worship') return viewWorship();
  if (route === 'settings') return viewSettings();
  document.body.classList.toggle('mp-full', route === 'page');
  if (route === 'page') return viewPage(parseInt(parts[1], 10) || 1);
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
   v7 — نقاط وبستان، حسابات المواقيت، هندسة صفحات المصحف
   ============================================================ */
const GOAL = 100;
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

function statsAll() { return store.get('stats', {}) || {}; }
function todayStat() { return statsAll()[todayKey()] || {}; }
function pointsOf(d) { return (d.tasbih || 0) + (d.dhikr || 0) * 25 + (d.prayer || 0) * 10; }
function addStat(kind, n) {
  const s = statsAll(); const k = todayKey();
  const d = s[k] || (s[k] = { tasbih: 0, dhikr: 0, prayer: 0 });
  d[kind] = Math.max(0, (d[kind] || 0) + (n || 1));
  s[k] = d; store.set('stats', s);
}
function totalPoints() { const s = statsAll(); return Object.keys(s).reduce((a, k) => a + pointsOf(s[k]), 0); }
function dayStreak() {
  const s = statsAll(); const d = new Date();
  if (!pointsOf(s[todayKey()] || {})) d.setDate(d.getDate() - 1);
  let n = 0;
  for (let i = 0; i < 500; i++) {
    const k = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    if (!pointsOf(s[k] || {})) break;
    n++; d.setDate(d.getDate() - 1);
  }
  return n;
}
function prayedSet() { return store.get('prayed:' + todayKey(), {}) || {}; }
function togglePrayed(k) {
  const p = prayedSet();
  if (p[k]) { delete p[k]; addStat('prayer', -1); } else { p[k] = 1; addStat('prayer', 1); }
  store.set('prayed:' + todayKey(), p);
  return !!p[k];
}
function gardenOf(pts) { return { roses: Math.floor(pts / 100), trees: Math.floor(pts / 1000) }; }

let _ram = null;
function daysToRamadan() {
  if (_ram !== null) return _ram;
  const h = hijriOf(new Date());
  if (!h) { _ram = undefined; return undefined; }
  if (h.m === 9) { _ram = 0; return 0; }
  const d = new Date();
  for (let i = 1; i <= 400; i++) {
    d.setDate(d.getDate() + 1);
    const hh = hijriOf(d);
    if (hh && hh.m === 9 && hh.d === 1) { _ram = i; return i; }
  }
  _ram = undefined; return undefined;
}

function nowSec(tz) {
  try {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date());
    const g = (t) => +p.find((x) => x.type === t).value;
    return g('hour') * 3600 + g('minute') * 60 + g('second');
  } catch (e) { const d = new Date(); return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(); }
}
function nextPrayerFull(times, tz) {
  const order = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const n = nowSec(tz);
  for (let i = 0; i < order.length; i++) {
    const k = order[i]; const at = toMin(times[k]) * 60;
    if (at > n) {
      const prev = i > 0 ? toMin(times[order[i - 1]]) * 60 : toMin(times.isha) * 60 - 86400;
      return { key: k, remain: at - n, span: Math.max(120, at - prev), tomorrow: false };
    }
  }
  const at = toMin(times.fajr) * 60 + 86400;
  return { key: 'fajr', remain: at - n, span: Math.max(120, at - toMin(times.isha) * 60), tomorrow: true };
}
function hms(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s2 = Math.floor(sec % 60);
  return ar(pad(h) + ':' + pad(m) + ':' + pad(s2));
}

/* هندسة المصحف: فهرس عام للآيات + صفحة/جزء/حزب */
function buildIndex() {
  let t = 0;
  state.offs = state.quran.surahs.map((x) => { const o = t; t += x.ayahs.length; return o; });
  state.total = t;
}
function gIndex(su, a) { return state.offs[su - 1] + (a - 1); }
function locate(g) {
  let lo = 0, hi = state.offs.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (state.offs[m] <= g) lo = m; else hi = m - 1; }
  return { s: lo + 1, a: g - state.offs[lo] + 1 };
}
function pStart(p) { const r = state.pages.p[p - 1]; return gIndex(r[0], r[1]); }
function pageOf(g) {
  const arr = state.pages.p; let lo = 0, hi = arr.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (pStart(m + 1) <= g) lo = m; else hi = m - 1; }
  return lo + 1;
}
function refOf(g, key) {
  const arr = state.pages[key]; let lo = 0, hi = arr.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (gIndex(arr[m][0], arr[m][1]) <= g) lo = m; else hi = m - 1; }
  return key === 'h' ? Math.ceil((lo + 1) / 4) : lo + 1;
}
function dhikrCat(word) {
  const cats = (state.adhkar && state.adhkar.cats) || {};
  const key = Object.keys(cats).find((k) => String(cats[k].k || '').includes(word));
  return key != null ? key : '';
}
const IC_LEAF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-7.5 5-12 14-13 0 9-4.5 14-12 14H5z"/><path d="M9 15c1.8-3 4-5.2 7-6.6"/></svg>';
function goalHTML() {
  const t = (todayStat().tasbih || 0);
  const pct = Math.min(100, Math.round(100 * t / GOAL));
  return '<div class="goal-h"><span class="g-t">هدف اليوم (تسبيح)</span><span class="g-s">' + ar(dayStreak()) + ' يوم متتابع</span></div>' +
    '<div class="goal-bar"><i style="width:' + pct + '%"></i></div>' +
    '<div class="goal-n"><span><b>' + ar(t) + '</b> من ' + ar(GOAL) + '</span><span>' +
    (t >= GOAL ? 'تم الهدف ✓' : 'كمّل ' + ar(GOAL - t) + ' تسبيحة') + '</span></div>';
}
function paintGoal() { const el = $('#dash-goal'); if (el) el.innerHTML = goalHTML(); }

/* ============================================================
   HOME
   ============================================================ */
function viewHome() {
  setChrome('home', 'بيان', false, '');
  const hj = hijriOf(new Date());
  const hijri = hj ? ar(hj.d) + ' ' + HIJRI_MONTHS[hj.m - 1] + ' ' + ar(hj.y) + ' هـ' : '';
  const nowD = new Date();
  const hr = nowD.getHours();
  const hi = hr < 5 ? 'قيام مبارك' : hr < 12 ? 'صباح الخير' : hr < 17 ? 'نهارك طيب' : hr < 21 ? 'مساء الخير' : 'مساء الورد';
  const greg = WEEKDAYS[nowD.getDay()] + ' ' + ar(nowD.getDate()) + ' ' + GREG_MONTHS[nowD.getMonth()];

  const hero = '<section class="hero">' +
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
    '<div class="hero-name">بيان</div>' +
    '<div class="hero-tag">بِلِسَانٍ عَرَبِيٍّ مُبِينٍ</div>' +
    '<div class="hero-rule"><span></span><i>❖</i><span></span></div>' +
    '<div class="hero-meta"><span class="hero-salam">السلام عليكم</span><span class="hero-dot">•</span><span>' + hijri + '</span></div>' +
  '</section>';

  const sky = '<section class="dash-sky" id="dash-sky">' +
    '<div class="ds-top"><span class="ds-chip">' + greg + '</span><span>' + hi + '</span></div>' +
    '<div class="ds-city" id="ds-city">' + (settings.loc ? esc(settings.loc.label || settings.loc.name || 'موقعي') : 'اختَر مكانك لمواقيت دقيقة') + '</div>' +
    '<div class="ds-cd" id="ds-cd">—:—:—</div>' +
    '<div class="ds-next" id="ds-next">جاري حساب المواقيت…</div>' +
    '<div class="ds-bar"><i id="ds-bar"></i></div>' +
    '<div class="ds-ram"><span>المتبقي حتى شهر رمضان</span><b id="ds-ram">—</b></div>' +
  '</section>';

  const times = '<div class="times" id="dash-times">' +
    ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((k) =>
      '<div class="tcell" data-k="' + k + '"><span class="tk">' + PRAYER_NAMES[k] + '</span><span class="tv">—</span></div>'
    ).join('') + '</div>' +
    '<p class="times-hint">اضغط على الوقت بعد ما تصلي لتسجيلها في بستانك</p>';

  const goal = '<section class="card goal" id="dash-goal">' + goalHTML() + '</section>';

  const icSun = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>';
  const icMoon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z"/></svg>';
  const icMushaf = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10.2 5 7.6 4.3 4.5 4.5v13c3.1-.2 5.7.5 7.5 2 1.8-1.5 4.4-2.2 7.5-2v-13c-3.1-.2-5.7.5-7.5 2z"/><path d="M12 6.5v13"/></svg>';
  const icBead = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="10.5" r="6.6" stroke-dasharray="0.1 3.3" stroke-width="2.6" stroke-linecap="round"/><path d="M12 17.4v3.4"/><path d="M10.6 20.8h2.8"/></svg>';

  const dcard = (href, ic, t, d) => '<a class="dcard" href="' + href + '"><span class="d-ic">' + ic + '</span>' +
    '<span class="d-t">' + t + '</span><span class="d-d">' + d + '</span></a>';

  const duo = '<div class="sect"><span class="sect-dash"></span><span class="sect-t">أذكار سريعة</span><span class="sect-line"></span></div>' +
    '<div class="duo">' +
    dcard('#/adhkar/' + dhikrCat('صباح'), icSun, 'أذكار الصباح', 'حصّن يومك') +
    dcard('#/adhkar/' + dhikrCat('مساء'), icMoon, 'أذكار المساء', 'قبل ما تنام') +
    dcard('#/mushaf', icMushaf, 'المصحف', 'صفحات مصحف المدينة') +
    dcard('#/tasbih', icBead, 'المسبحة', 'اجمع نقاط بستانك') +
    '</div>';

  const last = store.get('lastRead', null);
  let cont = '';
  if (last) {
    const su = state.quran.surahs[last.s - 1];
    const pg = pageOf(gIndex(last.s, last.a));
    cont = '<a class="cont-big" href="#/page/' + pg + '">' +
      '<span class="cb-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10.2 5 7.6 4.3 4.5 4.5v13c3.1-.2 5.7.5 7.5 2 1.8-1.5 4.4-2.2 7.5-2v-13c-3.1-.2-5.7.5-7.5 2z"/><path d="M12 6.5v13"/></svg></span>' +
      '<span class="cb-b"><span class="cb-k">متابعة القراءة</span><span class="cb-t">سورة ' + esc(su.name) + ' • آية ' + ar(last.a) + '</span>' +
      '<span class="cb-p">صفحة ' + ar(pg) + ' من ' + ar(state.pages ? state.pages.p.length : 604) + '</span></span>' +
      '<span class="cb-pct">' + ar(Math.round(100 * last.a / su.ayahs.length)) + '%</span></a>';
  }

  $('#app').innerHTML = hero + installBarHTML() + sky + times + goal + cont + duo +
    '<p class="note" style="text-align:center;margin:16px 0"><a href="#/library">كل الأقسام في المكتبة ›</a> &nbsp;•&nbsp; <a href="#/about">عن التطبيق والمصادر</a></p>';

  fillDash();
  bindInstallBar();
  paintInstallUI();
}

async function fillDash() {
  const ramEl = $('#ds-ram');
  if (ramEl) {
    const d = daysToRamadan();
    ramEl.textContent = d === 0 ? 'رمضان كريم 🌙' : (d == null ? '—' : ar(d) + ' يومًا');
  }
  if (!$('#dash-sky')) return;
  const loc = settings.loc;
  if (!loc) {
    const c = $('#ds-cd'); if (c) c.textContent = '—';
    const n = $('#ds-next'); if (n) n.textContent = 'اضغط هنا لاختيار مدينتك';
    const city = $('#ds-city');
    if (city) city.innerHTML = '<a href="#/prayer" style="color:#fff;text-decoration:underline">اختَر مكانك</a>';
    $('#dash-sky').addEventListener('click', () => { location.hash = '#/prayer'; });
    return;
  }
  let data;
  try { data = await getTimings(loc); } catch (e) {
    const c = $('#ds-cd'); if (c) c.textContent = '—';
    const n = $('#ds-next'); if (n) n.textContent = 'تعذر جلب المواقيت — اضغط لفتح صفحة المواقيت';
    const sky = $('#dash-sky');
    if (sky) sky.addEventListener('click', () => { location.hash = '#/prayer'; });
    return;
  }
  const paintTimes = () => {
    const np = nextPrayerFull(data.times, data.tz);
    const pr = prayedSet();
    $$('#dash-times .tcell').forEach((c) => {
      const k = c.dataset.k;
      const v = c.querySelector('.tv');
      if (v) v.textContent = ar(data.times[k] || '—');
      c.classList.toggle('next', k === np.key);
      c.classList.toggle('done', !!pr[k] && k !== 'sunrise');
    });
    return np;
  };
  const tick = () => {
    if (!$('#dash-cd') && !$('#ds-cd')) return;
    const np = paintTimes();
    const cd = $('#ds-cd');
    if (cd) cd.textContent = hms(np.remain);
    const nx = $('#ds-next');
    if (nx) nx.textContent = 'المتبقي على ' + PRAYER_NAMES[np.key] + (np.tomorrow ? ' (غدًا)' : '') + ' • ' + ar(data.times[np.key]);
    const bar = $('#ds-bar');
    if (bar) bar.style.width = Math.round(100 * Math.max(0, Math.min(1, 1 - np.remain / np.span))) + '%';
  };
  tick();
  if (ticker) clearInterval(ticker);
  ticker = setInterval(tick, 1000);
  $$('#dash-times .tcell').forEach((c) => c.addEventListener('click', () => {
    const k = c.dataset.k;
    if (k === 'sunrise') return;
    const on = togglePrayed(k);
    paintTimes(); paintGoal();
    flash(on ? 'تسجّلت ' + PRAYER_NAMES[k] + ' في بستانك ✓' : 'شيلنا تسجيل ' + PRAYER_NAMES[k]);
  }));
}

/* ============================================================
   VIDEOS — فيديوهات بيان (ملفات ثابتة في مجلد videos/)
   ============================================================ */
function videoCat(id) {
  if (!state.videos) return null;
  return (state.videos.cats || []).find((c) => c.id === id) || null;
}
function videoItems(catId) {
  const all = (state.videos && state.videos.items) || [];
  return catId ? all.filter((v) => v.c === catId) : all;
}
function videoDur(v) {
  return v.dur && v.dur !== '٠٠:٠٠' ? v.dur : '';
}
function videoCard(v) {
  const soon = v.soon || !v.src;
  const poster = v.poster ? '<img src="' + v.poster + '" alt="" loading="lazy" decoding="async">' : '';
  const badge = videoDur(v) ? '<span class="vd-dur">' + esc(videoDur(v)) + '</span>' : '';
  const inner = '<span class="vd-thumb">' + poster + badge +
      '<span class="vd-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></span>' +
      (soon ? '<span class="vd-soon">قريبًا</span>' : '') + '</span>' +
    '<span class="vd-t">' + esc(v.t) + '</span>' +
    '<span class="vd-d">' + esc(v.d || '') + '</span>';
  return soon ? '<div class="vd-card soon">' + inner + '</div>'
              : '<a class="vd-card" href="#/video/' + v.id + '">' + inner + '</a>';
}

function viewVideos(catId) {
  setChrome('videos', 'فيديوهات', true, '');
  $('#back').onclick = () => { if (history.length > 1) history.back(); else location.hash = '#/library'; };
  const cats = (state.videos && state.videos.cats) || [];
  if (!cats.length) {
    $('#app').innerHTML = '<div class="card surf-pad">قسم الفيديوهات مش محمّل — اتأكد من الاتصال وجرّب تحديث الصفحة.</div>';
    return;
  }
  const cat = catId ? videoCat(catId) : null;
  if (catId && !cat) { location.hash = '#/videos'; return; }
  const tabs = '<div class="vd-tabs">' +
    '<a href="#/videos" class="' + (!cat ? 'on' : '') + '">الكل</a>' +
    cats.map((c) => '<a href="#/videos/' + c.id + '" class="' + (cat && cat.id === c.id ? 'on' : '') + '">' + esc(c.k) + '</a>').join('') +
  '</div>';
  const items = videoItems(cat ? cat.id : null);
  if (cat) document.title = cat.k + ' — فيديوهات بيان';
  $('#app').innerHTML = tabs +
    (items.length
      ? '<div class="vd-grid">' + items.map(videoCard).join('') + '</div>'
      : '<div class="card surf-pad" style="text-align:center">مفيش فيديوهات في القسم ده لحد الآن.</div>') +
    '<p class="note" style="margin-top:14px">الفيديوهات ملفات ثابتة جوه التطبيق، ومش بتتحمّل غير لما تفتح الفيديو نفسه — عشان التطبيق يفتح بسرعة. أول فيديو من عندنا هيظهر هنا أول ما يخلص.</p>';
}

function viewVideo(id) {
  const all = videoItems(null);
  const v = all.find((x) => x.id === id);
  if (!v || v.soon || !v.src) { location.hash = '#/videos'; return; }
  const cat = videoCat(v.c);
  setChrome('video', v.t, true, '<button class="icon-btn" id="vd-fs" aria-label="ملء الشاشة">⛶</button>');
  document.title = v.t + ' — بيان';
  $('#back').onclick = () => { location.hash = cat ? '#/videos/' + cat.id : '#/videos'; };
  const portrait = v.h && v.w && v.h > v.w;
  const b64 = /\.b64$/i.test(v.src);
  $('#app').innerHTML =
    '<div class="vplayer' + (portrait ? ' portrait' : '') + '">' +
      '<video id="vplayer"' + (b64 ? '' : ' src="' + esc(v.src) + '"') + ' poster="' + esc(v.poster || '') + '" controls playsinline preload="' + (b64 ? 'none' : 'metadata') + '" controlslist="nodownload"></video>' +
      (b64 ? '<div class="vload" id="vload">بنجهّز الفيديو…</div>' : '') +
    '</div>' +
    '<div class="vmeta"><div class="vmeta-k">' + esc(cat ? cat.k : '') + '</div>' +
      '<h1 class="vmeta-t">' + esc(v.t) + '</h1>' +
      (v.d ? '<p class="vmeta-d">' + esc(v.d) + '</p>' : '') +
      '<div class="vmeta-row"><button class="btn ghost small" id="vd-fs2">ملء الشاشة</button>' +
      (v.dur && v.dur !== '٠٠:٠٠' ? '<span class="vmeta-dur">' + esc(v.dur) + '</span>' : '') + '</div></div>';
  const fs = () => {
    const el = $('#vplayer');
    if (!el) return;
    try {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      if (el.webkitEnterFullscreen) { el.webkitEnterFullscreen(); return; }
      el.requestFullscreen && el.requestFullscreen();
    } catch (e) { flash('الشاشة الكاملة مش مدعومة على المتصفح ده'); }
  };
  const b1 = $('#vd-fs'); if (b1) b1.onclick = fs;
  const b2 = $('#vd-fs2'); if (b2) b2.onclick = fs;
  if (b64) {
    // ملف الفيديو محفوظ كنص base64 (طريقة مؤقتة لحد ما نرفع mp4 مباشر)
    (async () => {
      const el = $('#vplayer');
      const note = $('#vload');
      try {
        const res = await fetch(v.src);
        if (!res.ok) throw new Error('bad');
        const txt = (await res.text()).replace(/\s+/g, '');
        const bin = atob(txt);
        const buf = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([buf], { type: 'video/mp4' }));
        el.src = url;
        el.preload = 'auto';
        if (note) note.remove();
      } catch (e) {
        if (note) note.textContent = 'مش قادرين نحمّل الفيديو — اتأكد من الاتصال وجرّب تاني';
      }
    })();
  }
}

/* ============================================================
   STORIES — قصص الأنبياء والصحابة والصالحين
   ============================================================ */
function storyCat(id) {
  if (!state.stories) return null;
  return state.stories.cats.find((c) => c.id === id) || null;
}

function viewStories(catId) {
  setChrome('stories', 'القصص', true, '');
  $('#back').onclick = () => { if (history.length > 1) history.back(); else location.hash = '#/library'; };
  const cats = (state.stories && state.stories.cats) || [];
  if (!cats.length) {
    $('#app').innerHTML = '<div class="card surf-pad">القصص مش محمّلة — اتأكد من الاتصال وجرّب تحديث الصفحة.</div>';
    return;
  }
  if (!catId) {
    $('#app').innerHTML = '<div class="sect"><span class="sect-dash"></span><span class="sect-t">أقسام القصص</span><span class="sect-line"></span></div>' +
      '<div class="lib-grid">' + cats.map((c) => libCard('#/stories/' + c.id, c.ic, c.k, c.d + ' • ' + ar(c.items.length) + ' قصة')).join('') + '</div>' +
      '<p class="note" style="margin-top:14px">قصص مكتوبة من مصادر تراثية معروفة (القرآن الكريم، قصص الأنبياء لابن كثير، سير أعلام النبلاء، صفة الصفوة)، بصياغة مختصرة للقراءة. المحتوى محفوظ مع التطبيق ويشتغل بدون نت.</p>';
    return;
  }
  const cat = storyCat(catId);
  if (!cat) { location.hash = '#/stories'; return; }
  document.title = cat.k + ' — بيان';
  $('#app').innerHTML =
    '<div class="st-hero"><div class="st-hero-k">' + esc(cat.k) + '</div>' +
    '<div class="st-hero-d">' + esc(cat.d) + ' • ' + ar(cat.items.length) + ' قصة</div></div>' +
    '<div class="st-list">' + cat.items.map((it) => (
      '<a class="st-item" href="#/story/' + cat.id + '/' + it.id + '">' +
        '<span class="st-item-n">' + esc(it.t) + '</span>' +
        '<span class="st-item-s">' + esc(it.s) + '</span>' +
        '<span class="st-item-m">' + it.g.map((g) => '<span class="st-tag">' + esc(g) + '</span>').join('') + '</span>' +
      '</a>'
    )).join('') + '</div>';
}

function viewStory(catId, id) {
  const cat = storyCat(catId);
  if (!cat) { location.hash = '#/stories'; return; }
  const idx = cat.items.findIndex((x) => x.id === id);
  if (idx < 0) { location.hash = '#/stories/' + catId; return; }
  const it = cat.items[idx];
  setChrome('story', 'قصة', true, '<button class="icon-btn" id="st-share" aria-label="مشاركة">↗</button>');
  document.title = it.t + ' — بيان';
  $('#back').onclick = () => { location.hash = '#/stories/' + catId; };

  const prev = idx > 0 ? '<a href="#/story/' + catId + '/' + cat.items[idx - 1].id + '">‹ ' + esc(cat.items[idx - 1].t) + '</a>' : '<span></span>';
  const next = idx < cat.items.length - 1 ? '<a href="#/story/' + catId + '/' + cat.items[idx + 1].id + '">' + esc(cat.items[idx + 1].t) + ' ›</a>' : '<span></span>';

  $('#app').innerHTML =
    '<article class="story">' +
      '<div class="story-k">' + esc(cat.k) + '</div>' +
      '<h1 class="story-t">' + esc(it.t) + '</h1>' +
      '<div class="story-s">' + esc(it.s) + '</div>' +
      '<div class="story-rule"><span></span><i>❖</i><span></span></div>' +
      it.p.map((p) => '<p class="story-p">' + esc(p) + '</p>').join('') +
      (it.l ? '<div class="story-l"><span class="story-l-k">الخلاصة</span><span class="story-l-t">' + esc(it.l) + '</span></div>' : '') +
    '</article>' +
    '<div class="story-nav">' + prev + next + '</div>' +
    '<p class="note" style="text-align:center;margin:14px 0"><a href="#/stories/' + catId + '">كل قصص ' + esc(cat.k) + ' ›</a></p>';

  const share = $('#st-share');
  if (share) share.onclick = async () => {
    const url = location.href;
    const text = it.t + ' — ' + it.s;
    if (navigator.share) {
      try { await navigator.share({ title: it.t, text: text, url: url }); } catch (e) {}
      return;
    }
    try {
      await navigator.clipboard.writeText(text + '\n' + url);
      flash('اتنسخ لينك القصة ✓');
    } catch (e) { flash('مشاركة: ' + url); }
  };
}

/* ============================================================
   LIBRARY — مكتبة المحتوى (أونلاين / بدون نت / صوتيات)
   ============================================================ */
let libTab = 'online';
function viewLibrary() {
  setChrome('library', 'المكتبة', false, '');
  const tabs = [['online', 'مكتبة أونلاين'], ['offline', 'بدون نت'], ['audio', 'الصوتيات']];
  const segs = '<div class="segs" id="lib-segs">' + tabs.map(([k, n]) =>
    '<button data-t="' + k + '" class="' + (libTab === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>';

  $('#app').innerHTML = segs + '<div id="lib-body"></div>';
  $$('#lib-segs button').forEach((b) => b.addEventListener('click', () => {
    libTab = b.dataset.t;
    $$('#lib-segs button').forEach((x) => x.classList.toggle('on', x === b));
    paintLibrary();
  }));
  paintLibrary();
}

function libIcon(kind) {
  const ic = {
    adhkar: '<circle cx="12" cy="12" r="3.8"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
    hadith: '<path d="M5 4.5h9.5A2.5 2.5 0 0 1 17 7v13H7.5A2.5 2.5 0 0 1 5 17.5z"/><path d="M17 7h2v13h-2"/><path d="M8.5 8.5h5M8.5 12h5"/>',
    ruqya: '<path d="M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z"/><path d="M13.2 9.4a2.7 2.7 0 1 0 0 5.2 3.3 3.3 0 1 1 0-5.2z"/>',
    teach: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H19v16H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M8 9h7M8 13h5"/>',
    hajj: '<path d="M12 3l7 4.5v9L12 21l-7-4.5v-9z"/><path d="M12 12l7-4.5M12 12v9M12 12L5 7.5"/>',
    calendar: '<rect x="4" y="6" width="16" height="14" rx="3"/><path d="M8 3.5v4M16 3.5v4M4 11h16"/>',
    mushaf: '<path d="M12 6.5C10.2 5 7.6 4.3 4.5 4.5v13c3.1-.2 5.7.5 7.5 2 1.8-1.5 4.4-2.2 7.5-2v-13c-3.1-.2-5.7.5-7.5 2z"/><path d="M12 6.5v13"/>',
    listen: '<path d="M4 9.5v5h3.5l4.5 4V5.5l-4.5 4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>',
    video: '<rect x="3.5" y="6" width="12" height="12" rx="3"/><path d="M15.5 10.5l5-2.5v8l-5-2.5z"/>',
    radio: '<circle cx="12" cy="12" r="2.2"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 15.8a5.4 5.4 0 0 0 0-7.6M5.4 5.4a9.4 9.4 0 0 0 0 13.2M18.6 18.6a9.4 9.4 0 0 0 0-13.2"/>',
    qibla: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    tasbih: '<circle cx="12" cy="10.5" r="6.6" stroke-dasharray="0.1 3.3" stroke-width="2.6" stroke-linecap="round"/><path d="M12 17.4v3.4"/>',
    nur: '<path d="M12 3v3M12 18v3M4.5 12h3M16.5 12h3M6.7 6.7l2.1 2.1M15.2 15.2l2.1 2.1M17.3 6.7l-2.1 2.1M8.8 15.2l-2.1 2.1"/><circle cx="12" cy="12" r="3.4"/>',
    sword: '<path d="M14.5 3.5L20 3l-.5 5.5-9 9-2-2z"/><path d="M7.5 14.5L4 18l2 2 3.5-3.5"/>',
    lamp: '<path d="M9 3.5h6l-1 3.5H10z"/><path d="M10 7h4l1.5 4.5a4 4 0 0 1-3.5 5.5 4 4 0 0 1-3.5-5.5z"/><path d="M12 17.5V21"/><path d="M9 21h6"/>',
  };
  return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ic[kind] || ic.mushaf) + '</svg>';
}

function libCard(href, kind, title, desc) {
  return '<a href="' + href + '"><span class="l-ic">' + libIcon(kind) + '</span>' +
    '<span class="l-t">' + title + '</span><span class="l-dash"></span><span class="l-d">' + desc + '</span></a>';
}

function paintLibrary() {
  const box = $('#lib-body');
  if (!box) return;
  const last = store.get('lastRead', null);
  let cont = '';
  if (last && state.pages) {
    const su = state.quran.surahs[last.s - 1];
    const pg = pageOf(gIndex(last.s, last.a));
    const pct = Math.round(100 * last.a / su.ayahs.length);
    cont = '<a class="cont-big" href="#/page/' + pg + '">' +
      '<span class="cb-ic">' + libIcon('mushaf') + '</span>' +
      '<span class="cb-b"><span class="cb-k">أكمل القراءة</span><span class="cb-t">سورة ' + esc(su.name) + ' — آية ' + ar(last.a) + '</span>' +
      '<span class="cb-p">صفحة ' + ar(pg) + '</span></span><span class="cb-pct">' + ar(pct) + '%</span></a>';
  } else {
    cont = '<a class="cont-big" href="#/page/1">' +
      '<span class="cb-ic">' + libIcon('mushaf') + '</span>' +
      '<span class="cb-b"><span class="cb-k">ابدأ القراءة</span><span class="cb-t">المصحف — صفحة ١</span>' +
      '<span class="cb-p">١١٤ سورة • ٦٠٤ صفحات</span></span><span class="cb-pct">›</span></a>';
  }

  if (libTab === 'online') {
    box.innerHTML = cont +
      '<div class="sect"><span class="sect-dash"></span><span class="sect-t">أقسام المكتبة</span><span class="sect-line"></span></div>' +
      '<div class="lib-grid">' +
      libCard('#/adhkar', 'adhkar', 'الأذكار', 'صباح ومساء وأذكار اليوم') +
      libCard('#/hadith', 'hadith', 'الأحاديث', 'مرتّبة بالأبواب') +
      libCard('#/ruqya', 'ruqya', 'الرقية الشرعية', 'آيات الشفاء والدعاء') +
      libCard('#/teach', 'teach', 'التعليم', 'وضوء وصلاة خطوة بخطوة') +
      libCard('#/hajj', 'hajj', 'الحج والعمرة', 'المناسك والأدعية') +
      libCard('#/calendar', 'calendar', 'التقويم', 'هجري وميلادي والمناسبات') +
      libCard('#/stories/prophets', 'nur', 'قصص الأنبياء', 'من آدم إلى عيسى عليهم السلام') +
      libCard('#/stories/sahaba', 'sword', 'قصص الصحابة', 'أبو بكر وعمر وبلال وخالد') +
      libCard('#/stories/salihin', 'lamp', 'قصص الصالحين', 'الزهد والورع والصدق') +
      '</div>' +
      '<p class="note" style="margin-top:14px">كل المحتوى هنا من مصادر مفتوحة مذكورة في «عن التطبيق»: النص العثماني، حصن المسلم، وصحيح الأحاديث. مفيش كتب أو فيديوهات منقولة من تطبيقات تانية.</p>';
    return;
  }

  if (libTab === 'offline') {
    box.innerHTML =
      '<div class="sect"><span class="sect-dash"></span><span class="sect-t">شغّال بدون إنترنت</span><span class="sect-line"></span></div>' +
      '<div class="lib-grid">' +
      libCard('#/mushaf', 'mushaf', 'المصحف كامل', 'النص محفوظ على جهازك') +
      libCard('#/adhkar', 'adhkar', 'الأذكار', 'محفوظة بدون نت') +
      libCard('#/hadith', 'hadith', 'الأحاديث', 'محفوظة بدون نت') +
      libCard('#/qibla', 'qibla', 'القبلة', 'بوصلة الجهاز') +
      '</div>' +
      '<div class="card surf-pad" style="margin-top:12px"><div class="tr-t">التلاوات المحمّلة</div>' +
      '<div class="tr-d" id="off-audio">بنجهّز الحساب…</div>' +
      '<p class="note" style="margin:8px 0 0">تحميل السور بيتم من صفحة السورة نفسها (زرار «تحميل السورة»)، وبتتخزن على الجهاز للاستماع بدون نت.</p></div>';
    (async () => {
      const el = $('#off-audio');
      if (!el) return;
      try {
        if (!('caches' in window)) { el.textContent = 'التحميل غير مدعوم على المتصفح ده'; return; }
        const c = await caches.open('quran-audio');
        const ks = await c.keys();
        const set = {};
        ks.forEach((r) => {
          const m = /\/(\d{3})(\d{3})\.mp3/.exec(new URL(r.url).pathname);
          if (m) set[+m[1]] = (set[+m[1]] || 0) + 1;
        });
        const n = Object.keys(set).length;
        el.textContent = n ? ar(n) + ' سورة محمّلة للاستماع بدون نت' : 'مفيش سور محمّلة لحد الآن';
      } catch (e) { el.textContent = ''; }
    })();
    return;
  }

  box.innerHTML = cont +
    '<div class="sect"><span class="sect-dash"></span><span class="sect-t">الصوتيات</span><span class="sect-line"></span></div>' +
    '<div class="lib-grid">' +
    libCard('#/listen', 'listen', 'التلاوات', '٨ شيوخ • آية بآية') +
    libCard('#/radio', 'radio', 'بث قرآني', 'محطات مباشرة') +
    '</div>' +
    '<div class="sect"><span class="sect-dash"></span><span class="sect-t">مرئيات</span><span class="sect-line"></span></div>' +
    '<div class="lib-grid">' +
    libCard('#/videos', 'video', 'فيديوهات', 'حلقات قصيرة عن الآداب والقصص والأذكار') +
    '</div>' +
    '<p class="note" style="margin-top:14px">الفيديوهات ملفات ثابتة جوه التطبيق وبتتحمّل وقت المشاهدة بس.</p>';
}

/* ============================================================
   WORSHIP — بستاني / المتنافسون (من نقاط المسبحة والأذكار)
   ============================================================ */
let wrTab = 'garden';
let wrPeriod = 'w';

function plantSVG(kind) {
  if (kind === 't') {
    return '<svg class="g-plant tree" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M12 21v-6.4"/>' +
      '<path d="M12 14.6c-4 0-6.8-2.5-6.8-5.8C5.2 5.2 8 2.8 12 2.8s6.8 2.4 6.8 6c0 3.3-2.8 5.8-6.8 5.8z"/>' +
      '<path d="M9 8.4c1.8 1 4.2 1 6 0" opacity=".55"/></svg>';
  }
  return '<svg class="g-plant" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/>' +
    '<path d="M12 5.4c2 0 3.6 1.1 3.6 2.6M12 18.6c-2 0-3.6-1.1-3.6-2.6"/>' +
    '<circle cx="12" cy="12" r="6.4" opacity=".45"/></svg>';
}

function viewWorship() {
  setChrome('worship', 'العبادات', false, '');
  const pts = totalPoints();
  const g = gardenOf(pts);
  const name = store.get('pname', '') || 'أنس';
  const segs = '<div class="segs" id="wr-segs">' +
    '<button data-t="garden" class="' + (wrTab === 'garden' ? 'on' : '') + '">بستاني</button>' +
    '<button data-t="race" class="' + (wrTab === 'race' ? 'on' : '') + '">المتنافسون</button></div>';

  const prof = '<div class="card prof"><span class="p-av">' + IC_LEAF + '</span>' +
    '<span><span class="p-n">' + esc(name) + '</span><br><span class="p-s">بستانك بيكبر بنقاط المسبحة والأذكار</span></span>' +
    '<span class="p-pts"><b>' + arN(pts) + '</b><span>إجمالي النقاط</span></span></div>';

  let plants = '';
  const shown = Math.min(60, g.trees + g.roses);
  for (let i = 0; i < Math.min(g.trees, shown); i++) plants += plantSVG('t');
  for (let i = 0; i < shown - Math.min(g.trees, shown); i++) plants += plantSVG('r');

  const garden = '<section class="card garden">' +
    '<div class="garden-h"><span class="g-name">بستان الجنة</span><span class="g-s small">' + arN(pts) + ' نقطة</span></div>' +
    '<div class="garden-plot">' + (plants || '<span class="g-empty">لسه البستان فاضي<br>ابدأ تسبيحة أو ذكر، وكل ١٠٠ نقطة = وردة</span>') + '</div>' +
    '<div class="garden-stats">' +
      '<div><b>' + ar(g.roses) + '</b><span>وردة</span></div>' +
      '<div><b>' + ar(g.trees) + '</b><span>شجرة</span></div>' +
      '<div><b>' + ar(dayStreak()) + '</b><span>يوم متتابع</span></div>' +
    '</div>' +
    '<p class="rule">كل ١٠٠ نقطة = وردة، وكل ١٠٠٠ نقطة = شجرة.<br>' +
    'النقاط: تسبيحة = ١، ذكر كامل من الأذكار = ٢٥، صلاة مسجّلة = ١٠.<br>' +
    'كل ده محفوظ على جهازك بس، مفيش حسابات ولا سيرفر.</p>' +
    '<div class="row" style="gap:8px;margin-top:10px"><a class="btn small" href="#/tasbih">افتح المسبحة</a>' +
    '<a class="btn ghost small" href="#/adhkar">الأذكار</a>' +
    '<button class="btn ghost small" id="wr-name">' + (store.get('pname', '') ? 'غيّر اسمك' : 'اكتب اسمك') + '</button></div>' +
  '</section>';

  const race = '<div id="wr-race"></div>';

  $('#app').innerHTML = segs + prof + (wrTab === 'garden' ? garden : race);
  $$('#wr-segs button').forEach((b) => b.addEventListener('click', () => {
    wrTab = b.dataset.t; viewWorship();
  }));
  const nb = $('#wr-name');
  if (nb) nb.onclick = () => {
    const v = prompt('اسمك في البستان', store.get('pname', '') || '');
    if (v != null) { store.set('pname', String(v).trim().slice(0, 30)); viewWorship(); }
  };
  if (wrTab === 'race') paintRace();
}

function paintRace() {
  const box = $('#wr-race');
  if (!box) return;
  const chips = [['w', 'أسبوعي'], ['m', 'شهري'], ['all', 'الكل']];
  const s = statsAll();
  const days = Object.keys(s).sort();
  const limit = wrPeriod === 'w' ? 7 : wrPeriod === 'm' ? 30 : 4000;
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - limit + 1);
  const ck = cutoff.getFullYear() + '-' + pad(cutoff.getMonth() + 1) + '-' + pad(cutoff.getDate());
  const rows = days.filter((d) => wrPeriod === 'all' || d >= ck)
    .map((d) => {
      const p = pointsOf(s[d]);
      const dt = new Date(d + 'T12:00:00');
      return { d, p, label: WEEKDAYS[dt.getDay()] + ' ' + ar(dt.getDate()) + ' ' + GREG_MONTHS[dt.getMonth()] };
    })
    .filter((r) => r.p > 0)
    .sort((a, b) => b.p - a.p);

  const top = rows.slice(0, 3);
  const rest = rows.slice(3);
  const order = [1, 0, 2];
  const heights = [78, 108, 62];
  let podium = '';
  order.forEach((idx, i) => {
    const r = top[idx];
    podium += '<div class="pod' + (idx === 0 ? ' first' : '') + '">' +
      '<div class="p-av2">' + (r ? ar(idx + 1) : '—') + '</div>' +
      '<div class="p-bar" style="height:' + heights[i] + 'px">' + (r ? arN(r.p) : '') + '</div>' +
      '<div class="p-nm">' + (r ? esc(r.label) : '—') + '</div></div>';
  });

  box.innerHTML = '<div class="segs" id="wr-per">' + chips.map(([k, n]) =>
    '<button data-p="' + k + '" class="' + (wrPeriod === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div>' +
    '<div class="podium">' + podium + '</div>' +
    '<div class="card surf-pad" style="margin-top:10px">' +
      (rows.length ? rows.map((r, i) =>
        '<div class="rank"><span class="r-i">' + ar(i + 1) + '</span><span class="r-b">' + esc(r.label) + '</span><span class="r-p">' + arN(r.p) + ' نقطة</span></div>'
      ).join('') : '<div class="note" style="text-align:center;padding:14px">لسه مفيش نقاط في الفترة دي.<br>ابدأ بتسبيح أو أذكار وهتلاقي أيامك هنا.</div>') +
    '</div>' +
    '<p class="note" style="text-align:center;margin-top:12px">«المتنافسون» هنا ترتيب أيامك انت — التطبيق بيشتغل على جهازك من غير حسابات، فمفيش ترتيب بين ناس تانية.</p>';

  $$('#wr-per button').forEach((b) => b.addEventListener('click', () => { wrPeriod = b.dataset.p; paintRace(); }));
}

/* ============================================================
   PWA — تثبيت التطبيق على الشاشة الرئيسية
   ============================================================ */
let deferredPrompt = null;
const isStandalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  paintInstallUI();
});
window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  store.set('installed', true);
  paintInstallUI();
  flash('تم تثبيت «بيان» على جهازك ✓');
});

function installStepsHTML() {
  if (isIOS()) {
    return '<p class="note" style="margin:6px 0 0">على الآيفون: اضغط زرار المشاركة في سفاري ثم «إضافة إلى الشاشة الرئيسية».</p>';
  }
  return '<p class="note" style="margin:6px 0 0">من قائمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>';
}

function installCardHTML() {
  if (isStandalone()) {
    return '<div class="trow"><span><span class="tr-t">التطبيق مثبّت</span><br><span class="tr-d">«بيان» شغّال من الشاشة الرئيسية</span></span><span class="ok-chip">مثبّت ✓</span></div>';
  }
  if (deferredPrompt) {
    return '<div class="trow"><span><span class="tr-t">ثبّت التطبيق</span><br><span class="tr-d">أيقونة على شاشتك تفتح «بيان» ملء الشاشة بدون شريط المتصفح</span></span>' +
      '<button class="btn small" id="install-btn">ثبّت</button></div>';
  }
  return '<div class="trow" style="align-items:flex-start"><span><span class="tr-t">ثبّت التطبيق</span><br><span class="tr-d">يفتح ملء الشاشة زي أي تطبيق على الموبايل</span></span></div>' +
    '<div style="padding:0 14px 12px">' + installStepsHTML() + '</div>';
}

function bindInstallCard() {
  const b = $('#install-btn');
  if (!b) return;
  b.onclick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (e) {}
    deferredPrompt = null;
    paintInstallUI();
  };
}

function paintInstallUI() {
  const host = $('#install-card');
  if (host) { host.innerHTML = installCardHTML(); bindInstallCard(); }
  const bar = $('#install-bar');
  if (bar) {
    bar.hidden = !(!isStandalone() && !store.get('installBarOff', false) && (deferredPrompt || isIOS()));
  }
}

function installBarHTML() {
  return '<div class="ibox" id="install-bar" hidden>' +
    '<span class="ibox-ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10"/><path d="M8 10.5L12 14.5l4-4"/><path d="M5 17.5h14"/></svg></span>' +
    '<span class="ibox-t">ثبّت «بيان» على شاشتك الرئيسية</span>' +
    '<button class="btn small" id="install-bar-btn">ثبّت</button>' +
    '<button class="ibox-x" id="install-bar-x" aria-label="إخفاء">✕</button>' +
  '</div>';
}

function bindInstallBar() {
  const bar = $('#install-bar');
  if (!bar) return;
  const x = $('#install-bar-x');
  if (x) x.onclick = () => { store.set('installBarOff', true); bar.hidden = true; };
  const b = $('#install-bar-btn');
  if (b) b.onclick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch (e) {}
      deferredPrompt = null;
      bar.hidden = true;
    } else {
      flash(isIOS() ? 'من المشاركة اختار «إضافة إلى الشاشة الرئيسية»' : 'من قائمة المتصفح اختار «تثبيت التطبيق»');
    }
  };
}

/* ============================================================
   SETTINGS — الإعدادات (بث، مظهر، خط، أدوات)
   ============================================================ */
const STATIONS = [
  { id: 'cairo', name: 'إذاعة القرآن الكريم — القاهرة', url: 'https://www.maspero.eg/stream/7', ext: true, note: 'بيفتح الموقع الرسمي للإذاعة المصرية' },
  { id: 'tarateel', name: 'تراتيل متصلة', url: 'https://qurango.net/radio/tarateel', note: 'بث مباشر متواصل — اتأكدنا إنه شغّال' },
  { id: 'more', name: 'محطات قرّاء تانية', url: '#/radio', nav: true, note: '٩ محطات داخل التطبيق' },
];
let stAudio = null;

/* ---------- adhan ---------- */
const ADHAN_VOICES = [
  { id: 'a1', name: 'أذان ١', file: 'https://www.islamcan.com/audio/adhan/azan1.mp3' },
  { id: 'a2', name: 'أذان ٢', file: 'https://www.islamcan.com/audio/adhan/azan3.mp3' },
  { id: 'a3', name: 'أذان ٣', file: 'https://www.islamcan.com/audio/adhan/azan7.mp3' },
];
const PRAYER_KEYS = [
  { k: 'fajr', n: 'الفجر' }, { k: 'dhuhr', n: 'الظهر' }, { k: 'asr', n: 'العصر' },
  { k: 'maghrib', n: 'المغرب' }, { k: 'isha', n: 'العشاء' },
];
let adhanAudio = null;
let adhanVoiceId = null;
function adhanVoice() {
  return ADHAN_VOICES.find((v) => v.id === settings.adhan) || ADHAN_VOICES[0];
}
function adhanPlaying() {
  return !!(adhanAudio && !adhanAudio.paused);
}
function stopAdhan() {
  if (adhanAudio) { adhanAudio.pause(); adhanAudio.currentTime = 0; }
  const b = $('#adhan-test');
  if (b) { b.textContent = 'اسمع'; b.classList.remove('on'); }
}
function playAdhan(voice) {
  const v = voice || adhanVoice();
  if (adhanPlaying() && adhanVoiceId === v.id) { stopAdhan(); return; }
  stopAdhan();
  if (typeof radioPlaying !== 'undefined' && radioPlaying && typeof stopRadio === 'function') stopRadio();
  if (typeof player !== 'undefined' && player && player.audio) { try { player.audio.pause(); } catch (e) {} }
  if (!adhanAudio) adhanAudio = new Audio();
  adhanVoiceId = v.id;
  adhanAudio.src = v.file;
  adhanAudio.play().then(() => {
    const b = $('#adhan-test');
    if (b) { b.textContent = 'إيقاف'; b.classList.add('on'); }
  }).catch(() => {
    flash('الصوت مش راضي يشتغل — جرّب تاني');
    const b = $('#adhan-test');
    if (b) { b.textContent = 'اسمع'; b.classList.remove('on'); }
  });
  adhanAudio.onended = () => { const b = $('#adhan-test'); if (b) { b.textContent = 'اسمع'; b.classList.remove('on'); } };
}
function adhanOn(key) {
  return !!(settings.adhanOn && settings.adhanOn[key]);
}
function setAdhanOn(key, on) {
  if (!settings.adhanOn) settings.adhanOn = {};
  settings.adhanOn[key] = !!on;
  saveSettings();
}
let adhanBusy = false;
async function adhanTick() {
  if (document.hidden || adhanBusy) return;
  const any = PRAYER_KEYS.some((p) => adhanOn(p.k));
  if (!any) return;
  const loc = settings.loc;
  if (!loc || !loc.lat) return;
  adhanBusy = true;
  try {
    const t = await getTimings(Object.assign({}, loc, { method: settings.method || loc.method || 5 }));
    const now = nowMinutes(t.tz);
    const fired = store.get('adhanFired', {});
    const day = todayKey();
    if (!fired[day]) fired[day] = {};
    let changed = false;
    for (const p of PRAYER_KEYS) {
      if (!adhanOn(p.k)) continue;
      const at = toMin(t.times[p.k]);
      if (now >= at && now < at + 2 && !fired[day][p.k]) {
        fired[day][p.k] = true;
        changed = true;
        playAdhan();
        flash('حان الآن وقت صلاة ' + p.n);
        break;
      }
    }
    if (changed) store.set('adhanFired', fired);
  } catch (e) {
    /* offline or API hiccup: stay quiet */
  } finally {
    adhanBusy = false;
  }
}

function viewSettings() {
  setChrome('settings', 'الإعدادات', false, '');
  const cur = STATIONS.find((x) => x.id === settings.station) || STATIONS[1];
  const dark = resolvedTheme() === 'dark';
  const auto = themeState.mode === 'auto';

  const rc = '<section class="radio-card">' +
    '<div class="rc-h"><span class="rc-t">إذاعة القرآن الكريم</span>' +
    '<span class="rc-s off" id="rc-status">متوقف</span></div>' +
    '<div class="rc-body"><div class="rc-list">' +
    STATIONS.map((st) => '<label class="' + (cur.id === st.id ? 'on' : '') + '" data-st="' + st.id + '">' +
      '<input type="radio" name="station" value="' + st.id + '"' + (cur.id === st.id ? ' checked' : '') + '>' +
      '<span>' + st.name + '</span></label>').join('') +
    '</div><button class="rc-play" id="rc-play" aria-label="تشغيل">▶</button></div>' +
    '<p class="rc-note" id="rc-note">' + cur.note + '</p>' +
  '</section>';

  const look = '<div class="sect"><span class="sect-dash"></span><span class="sect-t">المظهر والقراءة</span><span class="sect-line"></span></div>' +
    '<div class="card">' +
      '<div class="trow"><span><span class="tr-t">المظهر الداكن</span><br><span class="tr-d">مريح للعين بالليل</span></span>' +
        '<button class="switch' + (dark ? ' on' : '') + '" id="sw-dark" aria-label="المظهر الداكن"><i></i></button></div>' +
      '<div class="trow"><span><span class="tr-t">تلقائي حسب الجهاز</span><br><span class="tr-d">يتبدّل مع إعداد جهازك</span></span>' +
        '<button class="switch' + (auto ? ' on' : '') + '" id="sw-auto" aria-label="تلقائي"><i></i></button></div>' +
      '<div class="trow"><span><span class="tr-t">حجم خط المصحف</span><br><span class="tr-d">' + ar(settings.font) + ' نقطة</span></span>' +
        '<span class="row" style="gap:6px"><button class="btn ghost small" id="fs-down" dir="ltr">A−</button>' +
        '<button class="btn ghost small" id="fs-up" dir="ltr">A+</button></span></div>' +
      '<div class="trow"><span><span class="tr-t">القارئ</span><br><span class="tr-d">' + esc(reciterName(settings.reciter)) + '</span></span>' +
        '<select id="st-reciter">' + RECITERS.map((r) => '<option value="' + r.id + '"' + (r.id === settings.reciter ? ' selected' : '') + '>' + esc(r.name) + '</option>').join('') + '</select></div>' +
    '</div>';

  const adh = '<div class="sect"><span class="sect-dash"></span><span class="sect-t">الأذان</span><span class="sect-line"></span></div>' +
    '<div class="card" id="adhan-card">' +
      '<div class="trow"><span><span class="tr-t">صوت الأذان</span><br><span class="tr-d">بيتحمّل أول مرة، وبعدها بيتخزن على جهازك</span></span>' +
        '<select id="st-adhan">' + ADHAN_VOICES.map((v) => '<option value="' + v.id + '"' + (v.id === adhanVoice().id ? ' selected' : '') + '>' + esc(v.name) + '</option>').join('') + '</select></div>' +
      '<div class="trow"><span><span class="tr-t">تجربة الصوت</span><br><span class="tr-d">اسمع الأذان قبل ما تختاره</span></span>' +
        '<button class="btn ghost small" id="adhan-test">اسمع</button></div>' +
      PRAYER_KEYS.map((p) => '<div class="trow"><span><span class="tr-t">أذان ' + p.n + '</span><br><span class="tr-d">' +
        (adhanOn(p.k) ? 'بيشتغل مع دخول الوقت والتطبيق مفتوح' : 'متوقف') + '</span></span>' +
        '<button class="switch' + (adhanOn(p.k) ? ' on' : '') + '" data-adhan="' + p.k + '" aria-label="أذان ' + p.n + '"><i></i></button></div>').join('') +
      '<p class="note" style="margin:10px 0 2px">الأذان بيشتغل والتطبيق مفتوح. الويب مش بيسمح للصوت يشتغل والتطبيق مقفول — لو قفلت الشاشة الصوت بيقف.</p>' +
    '</div>';

  const appCard = '<div class="sect"><span class="sect-dash"></span><span class="sect-t">التطبيق</span><span class="sect-line"></span></div>' +
    '<div class="card" id="install-card">' + installCardHTML() + '</div>';

  const tools = '<div class="sect"><span class="sect-dash"></span><span class="sect-t">أدوات</span><span class="sect-line"></span></div>' +
    '<div class="st-grid">' +
    '<a href="#/prayer"><span class="s-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></span>المواقيت</a>' +
    '<a href="#/qibla"><span class="s-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg></span>القبلة</a>' +
    '<a href="#/calendar"><span class="s-ic"><svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="14" rx="3"/><path d="M8 3.5v4M16 3.5v4M4 11h16"/></svg></span>التقويم</a>' +
    '<a href="#/listen"><span class="s-ic"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5l4.5 4V5.5l-4.5 4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6"/></svg></span>التلاوات</a>' +
    '<a href="#/about"><span class="s-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="8" r=".9"/></svg></span>عن التطبيق</a>' +
    '<a href="#/worship"><span class="s-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="10.5" r="6.6" stroke-dasharray="0.1 3.3" stroke-width="2.6" stroke-linecap="round"/><path d="M12 17.4v3.4"/></svg></span>بستاني</a>' +
    '<a href="#/settings" id="alarm-tool"><span class="s-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="7"/><path d="M12 10v3.2l2 1.6M5 4.5l2 2M19 4.5l-2 2"/></svg></span><span class="s-l">المنبه<span class="soon">قريبًا</span></span></a>' +
    '<a href="#/settings" id="tour-tool"><span class="s-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.3 2.4c-.6.2-.9.7-.9 1.3v.4"/><circle cx="12" cy="16.6" r=".9"/></svg></span><span class="s-l">جولة تعريفية<span class="soon">قريبًا</span></span></a>' +
    '</div>';

  $('#app').innerHTML = rc + look + adh + appCard + tools +
    '<p class="note" style="text-align:center;margin:16px 0">«بيان» مجاني بالكامل، وكل حاجة محفوظة على جهازك.</p>';

  $$('.rc-list label').forEach((lb) => lb.addEventListener('click', () => {
    settings.station = lb.dataset.st;
    saveSettings();
    $$('.rc-list label').forEach((x) => x.classList.toggle('on', x === lb));
    const st = STATIONS.find((x) => x.id === settings.station);
    const note = $('#rc-note'); if (note) note.textContent = st ? st.note : '';
  }));

  $('#rc-play').onclick = () => {
    const st = STATIONS.find((x) => x.id === settings.station) || STATIONS[1];
    if (st.nav) { location.hash = st.url; return; }
    if (st.ext) { window.open(st.url, '_blank', 'noopener'); flash('اتفتح موقع الإذاعة في تاب جديد'); return; }
    toggleStation(st);
  };

  $('#sw-dark').onclick = () => {
    themeState.mode = resolvedTheme() === 'dark' ? 'light' : 'dark';
    store.set('theme', themeState.mode); applyTheme(); viewSettings();
  };
  $('#sw-auto').onclick = () => {
    themeState.mode = 'auto'; store.set('theme', 'auto'); applyTheme(); viewSettings();
  };
  $('#fs-up').onclick = () => { settings.font = Math.min(46, settings.font + 2); saveSettings(); viewSettings(); };
  $('#fs-down').onclick = () => { settings.font = Math.max(20, settings.font - 2); saveSettings(); viewSettings(); };
  $('#st-reciter').onchange = (e) => { settings.reciter = e.target.value; saveSettings(); flash('القارئ: ' + reciterName(settings.reciter)); };
  const sa = $('#st-adhan');
  if (sa) sa.onchange = (e) => {
    stopAdhan();
    settings.adhan = e.target.value;
    saveSettings();
    viewSettings();
  };
  const at = $('#adhan-test');
  if (at) at.onclick = () => playAdhan();
  $$('[data-adhan]').forEach((b) => b.onclick = () => {
    const k = b.dataset.adhan;
    setAdhanOn(k, !adhanOn(k));
    b.classList.toggle('on', adhanOn(k));
    const d = b.parentElement && b.parentElement.querySelector('.tr-d');
    if (d) d.textContent = adhanOn(k) ? 'بيشتغل مع دخول الوقت والتطبيق مفتوح' : 'متوقف';
    if (adhanOn(k) && !settings.loc) flash('اختار مدينتك الأول من قسم الصلاة');
  });
  bindInstallCard();
  const al = $('#alarm-tool');
  if (al) al.onclick = (e) => { e.preventDefault(); flash('المنبه لسه مش جاهز — مستنيين رد هاشم عليه'); };
  const tt = $('#tour-tool');
  if (tt) tt.onclick = (e) => { e.preventDefault(); flash('الجولة التعريفية هتيجي بعد كده'); };
}

function toggleStation(st) {
  const btn = $('#rc-play');
  const chip = $('#rc-status');
  if (!stAudio) { stAudio = new Audio(); stAudio.preload = 'none'; }
  if (!stAudio.paused) {
    stAudio.pause();
    if (btn) { btn.textContent = '▶'; btn.classList.remove('on'); }
    if (chip) { chip.textContent = 'متوقف'; chip.classList.add('off'); }
    return;
  }
  stAudio.src = st.url;
  const p = stAudio.play();
  if (p && p.catch) p.catch(() => flash('المتصفح منع التشغيل — جرّب تاني'));
  stAudio.onerror = () => flash('تعذر تشغيل البث دلوقتي');
  if (btn) { btn.textContent = '❚❚'; btn.classList.add('on'); }
  if (chip) { chip.textContent = 'متصل'; chip.classList.remove('off'); }
}

/* ============================================================
   MUSHAF PAGE — صفحة مصحف حقيقية (إطار ذهبي، سور متصلة، أرقام مزخرفة)
   ============================================================ */
/* ---------- صفحة مصحف المدينة: ١٥ سطرًا كما في المصحف المطبوع ---------- */
let MUSHAF = null, MUSHAF_FAIL = false;
function loadMushaf() {
  if (MUSHAF) return Promise.resolve(MUSHAF);
  if (MUSHAF_FAIL) return Promise.resolve(null);
  return getJSON('mushaf.json').then((d) => { MUSHAF = d; return d; })
    .catch(() => { MUSHAF_FAIL = true; return null; });
}
const TJ_MAP = {
  ham_wasl: 'h', laam_shamsiyah: 'l', slnt: 's', madda_normal: 'n', madda_permissible: 'p',
  madda_necessary: 'm', madda_obligatory_monfasel: 'o', madda_obligatory_mottasel: 'o',
  ghunnah: 'g', qalaqah: 'q', ikhafa: 'f', ikhafa_shafawi: 'c', iqlab: 'i',
  idgham_ghunnah: 'a', idgham_wo_ghunnah: 'u', idgham_shafawi: 'w',
  idgham_mutajanisayn: 'd', idgham_mutaqaribayn: 'b'
};
function tjCode(txt, rules) {
  return txt
    .replace(/\{(\d+)\}/g, (m, i) => '<span class="tj-' + (TJ_MAP[rules[+i]] || 's') + '">')
    .replace(/\}/g, '</span>');
}
function mushafLinesHTML(pnum, data) {
  const lines = (data.pages && data.pages[String(pnum)]) || [];
  const rules = data.rules || [];
  const head = {};
  lines.forEach((segs, i) => {
    if (!segs.length || !/:1$/.test(segs[0][0])) return;
    const s = +segs[0][0].split(':')[0];
    if (i >= 2 && !lines[i - 1].length && !lines[i - 2].length) {
      head[i - 1] = { t: 'bsm' };
      head[i - 2] = { t: 'surah', s };
    } else if (i >= 1 && !lines[i - 1].length) {
      head[i - 1] = { t: 'surah', s };
    }
  });
  let out = '';
  for (let i = 0; i < 15; i++) {
    const h = head[i];
    if (h && h.t === 'surah') {
      out += '<div class="mp-line mp-hdr"><span class="mp-sname">سُورَةُ ' +
        esc(state.quran.surahs[h.s - 1].name) + '</span></div>';
    } else if (h && h.t === 'bsm') {
      out += '<div class="mp-line mp-bsm">' + BASMALA + '</div>';
    } else if (lines[i] && lines[i].length) {
      const segs = lines[i].map(([k, txt]) => {
        const [s, a] = k.split(':').map(Number);
        const body = tjCode(txt, rules).replace(/@/g, '<span class="num">' + ar(a) + '</span>');
        return '<span class="mp-ayah" data-s="' + s + '" data-a="' + a + '">' + body + '</span>';
      }).join(' ');
      out += '<div class="mp-line"><span class="mp-lw">' + segs + '</span></div>';
    }
  }
  return out;
}
function mpNaturalWidth(box, vw) {
  box.style.width = vw + 'px';
  let W = 0;
  [...box.querySelectorAll('.mp-line .mp-lw')].forEach((w) => {
    w.style.wordSpacing = '0px';
    const r = w.getBoundingClientRect().width;
    if (r > W) W = r;
  });
  return Math.max(W, box.scrollWidth);   // أي عنصر بيعدي حدود الورقة كمان
}
/* أكبر حجم خط ممكن لكل صفحة على حدة: أوسع سطر يملأ عرض الشاشة بالظبط، من غير أي سحب أفقي */
function fitMushaf() {
  const body = $('#mp-body'), box = $('#mp-lines');
  if (!box || !body) return;
  const vw = body.clientWidth || 390;
  const H = box.clientHeight || 600;
  const n = box.querySelectorAll('.mp-line').length || 15;
  const LH = 1.24;
  const cap = Math.min(40, Math.max(16, settings.pfs || 32));
  const BOOST = 1.13;                 // تكبير إضافي فوق مقاس العرض: ١٣٪
  const hFit = Math.floor(H / (n * LH));      // سقف رأسي: ١٥ سطر لازم يسكنوا في الورقة
  let hi = Math.min(cap, hFit), lo = 10;
  box.style.width = vw + 'px';
  const wraps = [...box.querySelectorAll('.mp-line .mp-lw')];
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    box.style.setProperty('--mp-fs', mid.toFixed(2) + 'px');
    justifyMushaf(box, vw);
    const over = box.scrollHeight > box.clientHeight + 8 ||
      wraps.some((w) => w.getBoundingClientRect().width > vw + 0.5);
    if (over) hi = mid; else lo = mid;
  }
  let fs = Math.min(lo * BOOST, Math.min(cap, hFit));
  /* سقف السحبة الأفقية: الصفحة متبقاش أعرض من ١.٢٨× الشاشة */
  const MAXW = Math.round(vw * 1.28);
  let nat = 0;
  for (let k = 0; k < 4; k++) {
    box.style.setProperty('--mp-fs', fs.toFixed(2) + 'px');
    nat = mpNaturalWidth(box, vw);
    if (nat <= MAXW) break;
    fs = fs * (MAXW / nat) * 0.995;
  }
  box.style.setProperty('--mp-fs', fs.toFixed(2) + 'px');
  nat = mpNaturalWidth(box, vw);
  let pageW = Math.max(vw, Math.min(Math.ceil(nat) + 2, Math.round(vw * 1.5)));
  box.style.width = pageW + 'px';
  justifyMushaf(box, pageW);
  for (let k = 0; k < 3 && box.scrollWidth > pageW + 1; k++) {   // الورقة لازم تتحمل محتواها بالكامل
    pageW = Math.min(Math.ceil(box.scrollWidth) + 2, Math.round(vw * 1.6));
    box.style.width = pageW + 'px';
    justifyMushaf(box, pageW);
  }
  body.scrollLeft = 0;
  state.mpFs = fs;
  state.mpW = pageW;
}
function justifyMushaf(box, target) {
  const wid = (target || box.clientWidth) - 2;
  const fs = parseFloat(getComputedStyle(box).fontSize) || 20;
  [...box.querySelectorAll('.mp-line .mp-lw')].forEach((w) => {
    w.style.wordSpacing = '0px';
    const nw = w.getBoundingClientRect().width;
    const words = (w.textContent.trim().match(/\S+/g) || []).length;
    if (words < 2) return;
    let sp = (wid - nw) / (words - 1);
    const hi = Math.max(2.2, fs * 0.55);
    if (sp > hi) sp = hi;
    if (sp < -3.7) sp = -3.7;
    w.style.wordSpacing = sp.toFixed(2) + 'px';
  });
}
function viewPage(pnum) {
  if (!state.pages || !state.quran) { location.hash = '#/mushaf'; return; }
  const total = state.pages.p.length;
  pnum = Math.max(1, Math.min(total, pnum || 1));
  const g0 = pStart(pnum);
  const g1 = pnum < total ? pStart(pnum + 1) : state.total;
  const st0 = locate(g0);
  const juz = refOf(g0, 'j');
  const hizb = refOf(g0, 'h');
  const surahName = state.quran.surahs[st0.s - 1].name;
  const ed = mushafEdition();

  const tools = '<button class="icon-btn" id="mp-down" dir="ltr" aria-label="تصغير الخط">A−</button>' +
    '<button class="icon-btn" id="mp-up" dir="ltr" aria-label="تكبير الخط">A+</button>' +
    '<button class="icon-btn" id="mp-reveal" aria-label="متابعة الآية">◎</button>';
  setChrome('page', 'صفحة ' + ar(pnum), true, tools);
  document.title = 'صفحة ' + ar(pnum) + ' — بيان';
  $('#back').onclick = () => { location.hash = '#/mushaf'; };

  let body = '';
  const md = MUSHAF && MUSHAF.pages && MUSHAF.pages[String(pnum)];
  if (md) {
    body = '<div class="mp-lines" id="mp-lines">' + mushafLinesHTML(pnum, MUSHAF) + '</div>';
  } else {
    for (let g = g0; g < g1; g++) {
      const loc = locate(g);
      if (loc.a === 1) {
        body += '<div class="mp-surah"><span>سُورَةُ ' + esc(state.quran.surahs[loc.s - 1].name) + '</span></div>';
        if (loc.s !== 1 && loc.s !== 9) body += '<div class="mp-basmala">' + BASMALA + '</div>';
      }
      body += '<span class="mp-ayah" data-s="' + loc.s + '" data-a="' + loc.a + '">' + ayahInner(loc.s, loc.a - 1) + '</span> ';
    }
  }
  if (!MUSHAF && !MUSHAF_FAIL) {
    loadMushaf().then((d) => { if (d && location.hash === '#/page/' + pnum) viewPage(pnum); });
  }

  const flipIn = state.flipDir ? ' flip-in-' + (state.flipDir > 0 ? 'next' : 'prev') : '';
  state.flipDir = 0;
  const frame = '<div class="mp-wrap' + flipIn + '"><div class="mp-frame ed-' + ed + '">' +
    '<div class="mp-band"><span class="b-j">الجزء ' + ar(juz) + '</span>' +
      '<span class="b-c">' + esc(surahName) + '</span>' +
      '<span class="b-p">' + ar(pnum) + '</span></div>' +
    '<div class="mp-body" id="mp-body">' + body + '</div>' +
    '<div class="mp-foot"><span>الجزء ' + ar(juz) + '</span>' +
      '<span class="mp-pg">' +
        '<button class="mp-arrow" id="mp-prev" aria-label="الصفحة السابقة">›</button>' +
        '<button class="linkbtn" id="mp-goto">صفحة ' + ar(pnum) + ' / ' + ar(total) + '</button>' +
        '<button class="mp-arrow" id="mp-next" aria-label="الصفحة التالية">‹</button>' +
      '</span>' +
      '<span>الحزب ' + ar(hizb) + '</span></div>' +
  '</div></div>';

  const prev = pnum > 1 ? '<a href="#/page/' + (pnum - 1) + '">‹ السابقة</a>' : '<a aria-disabled="true">‹ السابقة</a>';
  const next = pnum < total ? '<a href="#/page/' + (pnum + 1) + '">التالية ›</a>' : '<a aria-disabled="true">التالية ›</a>';
  const nav = '<div class="mp-nav">' + prev + '<a href="#/mushaf">فهرس السور</a>' + next + '</div>' +
    '<p class="mp-tip">اسحب الصفحة يمين أو شمال لتقليبها • ◎ لتغطية الآيات ومتابعتها للحفظ.</p>';

  document.body.classList.add('mp-full');
  $('#app').innerHTML = frame + nav;

  const applyFs = () => { document.documentElement.style.setProperty('--mp-fs', (settings.pfs || 32) + 'px'); if (md) fitMushaf(); };
  applyFs();
  $('#mp-up').onclick = () => { settings.pfs = Math.min(40, (settings.pfs || 32) + 2); saveSettings(); applyFs(); flash('حجم الخط: ' + ar(settings.pfs)); };
  $('#mp-down').onclick = () => { settings.pfs = Math.max(16, (settings.pfs || 32) - 2); saveSettings(); applyFs(); flash('حجم الخط: ' + ar(settings.pfs)); };
  $('#mp-prev').onclick = () => { if (pnum > 1) location.hash = '#/page/' + (pnum - 1); else flash('دي أول صفحة'); };
  $('#mp-next').onclick = () => { if (pnum < total) location.hash = '#/page/' + (pnum + 1); else flash('دي آخر صفحة'); };

  if (md) {
    fitMushaf();
    const conn = navigator.connection || {};
    if (!TF && !TF_FAIL && !conn.saveData && !/2g/.test(conn.effectiveType || '')) {
      setTimeout(() => { if (location.hash.indexOf('#/page/') === 0) loadTafsir(); }, 4000);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fitMushaf());
    let rt = 0;
    window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fitMushaf, 160); }, { once: true });
    $$('.mp-lines .mp-ayah').forEach((el) => el.addEventListener('click', () => {
      const hidden = document.querySelector('.mp-body.hid, .mp-lines.hid');
      if (hidden) { el.classList.add('on'); return; }
      const s = +el.dataset.s, a = +el.dataset.a;
      store.set('lastRead', { s, a, p: pnum });
      $$('.mp-lines .mp-ayah.sel').forEach((x) => x.classList.remove('sel'));
      el.classList.add('sel');
      showAyahActions(state.quran.surahs[s - 1], a);
    }));
  }

  $('#mp-reveal').onclick = () => {
    const b = $('#mp-body') || $('#mp-lines');
    const on = b.classList.toggle('hid');
    $('#mp-reveal').classList.toggle('on', on);
    $$('.mp-ayah.on').forEach((x) => x.classList.remove('on'));
    if (on) flash('متابعة الآية: اضغط على الآية تكشفها');
  };
  $$('.mp-ayah').forEach((el) => el.addEventListener('click', () => {
    const b = $('#mp-body');
    if (!b.classList.contains('hid')) return;
    el.classList.add('on');
  }));

  $('#mp-goto').onclick = () => {
    const v = prompt('رقم الصفحة (١ - ' + ar(total) + ')', String(pnum));
    if (v == null) return;
    const n = parseInt(String(v).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), 10);
    if (n >= 1 && n <= total) location.hash = '#/page/' + n;
    else flash('رقم الصفحة غير صحيح');
  };

  store.set('lastRead', { s: st0.s, a: st0.a, p: pnum });
  bindPageSwipe(pnum, total);
}

/* تقليب الصفحات بالسحب: السحب لليمين = الصفحة اللي بعدها (اتجاه المصحف الورقي) */
function bindPageSwipe(pnum, total) {
  const wrap = $('.mp-wrap');
  if (!wrap) return;
  let sx = 0, sy = 0, dx = 0, dy = 0, active = false, horiz = false, done = false;
  const frame = () => $('.mp-frame');

  const reset = (f) => {
    if (!f) return;
    f.style.transition = 'transform .24s ease-out, opacity .24s';
    f.style.transform = '';
    f.style.opacity = '';
    setTimeout(() => { if (f) f.style.transition = ''; }, 260);
  };

  const flipTo = (target) => {
    const f = frame();
    const dir = target > pnum ? 1 : -1;
    if (f) {
      f.style.transition = 'transform .24s ease-in, opacity .24s ease-in';
      f.style.transform = 'translateX(' + (dir > 0 ? 62 : -62) + '%) rotateY(' + (dir > 0 ? -10 : 10) + 'deg)';
      f.style.opacity = '.15';
    }
    state.flipDir = dir;
    setTimeout(() => { location.hash = '#/page/' + target; }, 210);
  };

  wrap.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { active = false; return; }
    const t = e.touches[0];
    sx = t.clientX; sy = t.clientY; dx = 0; dy = 0;
    active = true; horiz = false; done = false;
  }, { passive: true });

  wrap.addEventListener('touchmove', (e) => {
    if (!active || done) return;
    const mb = $('#mp-body');
    if (mb && mb.scrollWidth > mb.clientWidth + 4) { active = false; return; }
    const t = e.touches[0];
    dx = t.clientX - sx; dy = t.clientY - sy;
    if (!horiz && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.3) horiz = true;
    if (!horiz) return;
    if (e.cancelable) e.preventDefault();
    const f = frame();
    if (f) {
      f.style.transition = 'none';
      f.style.transform = 'translateX(' + (dx * 0.32) + 'px) rotateY(' + (dx > 0 ? -1 : 1) * Math.min(3.5, Math.abs(dx) / 45) + 'deg)';
    }
  }, { passive: false });

  const end = () => {
    if (!active || done) return;
    active = false;
    const f = frame();
    if (!horiz) { reset(f); return; }
    if (Math.abs(dx) < 55) { reset(f); return; }
    done = true;
    if (dx > 0 && pnum < total) { flipTo(pnum + 1); return; }
    if (dx < 0 && pnum > 1) { flipTo(pnum - 1); return; }
    reset(f);
    flash(dx > 0 ? 'دي آخر صفحة' : 'دي أول صفحة');
  };

  wrap.addEventListener('touchend', end, { passive: true });
  wrap.addEventListener('touchcancel', end, { passive: true });

  // منع فتح الآية بعد السحب (متابعة الآية)
  wrap.addEventListener('click', (e) => {
    if (Math.abs(dx) > 12) { e.stopPropagation(); e.preventDefault(); dx = 0; }
  }, true);
}

/* ============================================================
   MUSHAF HUB — edition picker + surah index (home stays a grid)
   ============================================================ */
function surahHref(n) {
  if (!state.pages) return '#/surah/' + n;
  if (mushafEdition() === 'simple') return '#/surah/' + n;
  return '#/page/' + pageOf(gIndex(n, 1));
}
function surahListHTML() {
  return state.quran.surahs.map((s) => {
    const pg = state.pages ? pageOf(gIndex(s.n, 1)) : null;
    return '<a href="' + surahHref(s.n) + '">' +
      '<span class="num-badge">' + ar(s.n) + '</span>' +
      '<span style="flex:1"><span class="name">' + esc(s.name) + '</span><span class="meta">' + (s.type === 'm' ? 'مكية' : 'مدنية') + ' • ' + ar(s.ayahs.length) + ' آية' +
      (pg ? ' • صفحة ' + ar(pg) : '') + '</span></span>' +
      '<span class="muted">›</span>' +
    '</a>';
  }).join('');
}

function viewMushaf() {
  const icHome = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"><path d="M4 11.2 12 4.5l8 6.7V20h-5.5v-5.5h-5V20H4z"/></svg>';
  setChrome('mushaf', 'المصحف', false, '<a class="icon-btn" id="home-btn" href="#/home" aria-label="الرئيسية">' + icHome + '</a>');
  document.title = 'المصحف — بيان';
  const last = store.get('lastRead', null);

  const cont = last
    ? '<a class="cont-card" href="#/page/' + pageOf(gIndex(last.s, last.a)) + '">' +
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
    const list = $('#surah-list');
    if (list) list.innerHTML = surahListHTML();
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
    '<a href="' + surahHref(s.n) + '"><span class="num-badge">' + ar(s.n) + '</span>' +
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

/* ---------- التفسير الميسّر (quran.com resource 16 + سدّ الفراغات من tafsir_api) ---------- */
let TF = null, TF_FAIL = false, TF_P = null;
function loadTafsir() {
  if (TF) return Promise.resolve(TF);
  if (TF_P) return TF_P;
  if (TF_FAIL) return Promise.resolve(null);
  TF_P = getJSON('tafsir.json').then((d) => { TF = d; return d; })
    .catch(() => { TF_FAIL = true; TF_P = null; return null; });
  return TF_P;
}
function tafsirOf(s, a) {
  return TF && TF[String(s)] ? (TF[String(s)][String(a)] || '') : '';
}

function showAyahActions(surah, a) {
  const old = $('.ayah-sheet, .ayah-actions');
  if (old) old.remove();
  const text = surah.ayahs[a - 1];
  const ref = 'سورة ' + surah.name + ' — الآية ' + a;
  const payload = text + '\n' + ref;
  const sh = document.createElement('div');
  sh.className = 'ayah-sheet';
  sh.innerHTML =
    '<div class="sh-head"><span class="sh-ref">' + esc(ref) + '</span>' +
      '<button class="sh-x" data-x="close" aria-label="إغلاق">✕</button></div>' +
    '<div class="sh-ayah">' + esc(text) + '</div>' +
    '<div class="sh-tf"><div class="tf-h">التفسير الميسّر</div>' +
      '<div class="tf-b" id="tf-b"><span class="tf-load">… جارٍ تحميل التفسير</span></div></div>' +
    '<div class="sh-btns">' +
      '<button data-x="play">▶ تشغيل من هنا</button>' +
      '<button data-x="copy">نسخ</button>' +
      '<button data-x="share">مشاركة</button>' +
    '</div>';
  document.body.appendChild(sh);
  const body = sh.querySelector('#tf-b');
  const paint = () => {
    if (!body.isConnected) return;
    const t = tafsirOf(surah.n, a);
    body.innerHTML = t ? esc(t) : '<span class="tf-miss">التفسير الميسّر غير متوفر لهذه الآية في المصدر.</span>';
  };
  if (TF) paint(); else loadTafsir().then(paint);
  sh.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const x = b.dataset.x;
    if (x === 'play') { playAyah(surah.n, a); sh.remove(); }
    if (x === 'copy') { navigator.clipboard && navigator.clipboard.writeText(payload); b.textContent = 'تم النسخ'; setTimeout(() => sh.remove(), 700); }
    if (x === 'share') {
      if (navigator.share) navigator.share({ text: payload }).catch(() => {});
      else if (navigator.clipboard) { navigator.clipboard.writeText(payload); b.textContent = 'تم النسخ'; }
    }
    if (x === 'close') sh.remove();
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

function qiblaDialSVG() {
  let ticks = '';
  for (let d = 0; d < 360; d += 5) {
    const major = d % 30 === 0, mid = d % 10 === 0;
    const len = major ? 15 : mid ? 9 : 5;
    const w = major ? 2.2 : mid ? 1.4 : 0.9;
    const op = major ? 1 : mid ? .62 : .34;
    ticks += '<line x1="200" y1="26" x2="200" y2="' + (26 + len) + '" stroke="#D9B26A" stroke-width="' + w + '" stroke-linecap="round" opacity="' + op + '" transform="rotate(' + d + ' 200 200)"/>';
  }
  let nums = '';
  for (let d = 0; d < 360; d += 30) {
    const rad = (d - 90) * Math.PI / 180, r = 151;
    const x = 200 + r * Math.cos(rad), y = 200 + r * Math.sin(rad) + 4;
    nums += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" class="qb-num">' + ar(d) + '</text>';
  }
  let dots = '';
  for (let d = 0; d < 360; d += 6) {
    dots += '<circle cx="200" cy="16" r="1.7" fill="#D9B26A" opacity=".55" transform="rotate(' + d + ' 200 200)"/>';
  }
  let dia = '';
  for (let d = 0; d < 360; d += 15) {
    dia += '<rect x="198.4" y="24.4" width="3.2" height="3.2" fill="none" stroke="#D9B26A" stroke-width=".8" opacity=".7" transform="rotate(' + (d + 45) + ' 200 200) rotate(45 200 26.6)"/>';
  }
  const pt = (a, r1, r2, w) => {
    const A = (a - 90) * Math.PI / 180, B = (a - 90 + w) * Math.PI / 180, C = (a - 90 - w) * Math.PI / 180;
    return 'M200 200 L' + (200 + r2 * Math.cos(B)).toFixed(1) + ' ' + (200 + r2 * Math.sin(B)).toFixed(1) +
      ' L' + (200 + r1 * Math.cos(A)).toFixed(1) + ' ' + (200 + r1 * Math.sin(A)).toFixed(1) +
      ' L' + (200 + r2 * Math.cos(C)).toFixed(1) + ' ' + (200 + r2 * Math.sin(C)).toFixed(1) + ' Z';
  };
  let rose = '';
  [45, 135, 225, 315].forEach((a) => { rose += '<path d="' + pt(a, 78, 2.6) + '" fill="#D9B26A" opacity=".30"/>'; });
  [0, 90, 180, 270].forEach((a) => { rose += '<path d="' + pt(a, 108, 3.4) + '" fill="#D9B26A" opacity=".55"/>'; });
  return '<circle cx="200" cy="200" r="191" fill="none" stroke="#D9B26A" stroke-width="2"/>' +
    '<circle cx="200" cy="200" r="183" fill="none" stroke="#D9B26A" stroke-width=".9" opacity=".65"/>' +
    '<circle cx="200" cy="200" r="174" fill="none" stroke="#D9B26A" stroke-width=".6" opacity=".4"/>' +
    '<circle cx="200" cy="200" r="120" fill="none" stroke="#D9B26A" stroke-width=".7" opacity=".35"/>' +
    '<circle cx="200" cy="200" r="96" fill="none" stroke="#D9B26A" stroke-width=".7" opacity=".25" stroke-dasharray="2 5"/>' +
    dots + dia + ticks + nums + rose;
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
  const deg = ar(Math.round(bearing));

  $('#app').innerHTML =
    '<section class="qb-wrap">' +
      '<div class="qb-head">اتجاه القبلة من <b>' + esc(loc.label) + '</b></div>' +
      '<div class="qb-ring">' +
        '<svg class="qb-svg" viewBox="0 0 400 400" aria-hidden="true">' +
          '<g id="qb-dial">' + qiblaDialSVG() +
            '<text x="200" y="200" text-anchor="middle" class="qb-card" transform="translate(0,-112)">شمال</text>' +
            '<text x="200" y="200" text-anchor="middle" class="qb-card" transform="translate(0,120)">جنوب</text>' +
            '<text x="200" y="200" text-anchor="middle" class="qb-card" transform="translate(118,5)">شرق</text>' +
            '<text x="200" y="200" text-anchor="middle" class="qb-card" transform="translate(-118,5)">غرب</text>' +
          '</g>' +
          '<g id="qb-needle">' +
            '<path d="M200 56 L210 198 L200 212 L190 198 Z" fill="url(#qbg)" stroke="#E8C98A" stroke-width="1"/>' +
            '<path d="M200 348 L208 200 L200 190 L192 200 Z" fill="#D9B26A" opacity=".35"/>' +
            '<g transform="translate(200,40)"><rect x="-13" y="-13" width="26" height="26" rx="3" fill="#0B1220" stroke="#D9B26A" stroke-width="2"/>' +
            '<rect x="-13" y="-3" width="26" height="6" fill="#D9B26A" opacity=".85"/>' +
            '<rect x="-4" y="3" width="8" height="10" fill="#D9B26A" opacity=".7"/></g>' +
            '<defs><linearGradient id="qbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3D6"/><stop offset=".55" stop-color="#E3C287"/><stop offset="1" stop-color="#B08A45"/></linearGradient></defs>' +
          '</g>' +
          '<circle cx="200" cy="200" r="8" fill="#0B1220" stroke="#D9B26A" stroke-width="2.4"/>' +
          '<circle cx="200" cy="200" r="2.6" fill="#E8C98A"/>' +
        '</svg>' +
      '</div>' +
      '<div class="qb-deg" id="qb-deg" dir="ltr">' + deg + '°</div>' +
      '<div class="qb-sub" id="qb-sub">من الشمال الحقيقي</div>' +
      '<p class="qb-hint" id="qb-hint">وجّه الموبايل بحيث أعلى الشاشة يبقى الشمال، وخلي السهم الذهبي ناحية الكعبة.</p>' +
      '<button class="btn small" id="ask-compass" hidden>شغّل بوصلة الجهاز</button>' +
    '</section>' +
    locationEditorHTML(loc);
  bindLocationEditor();

  const dial = $('#qb-dial'), needle = $('#qb-needle');
  const setHeading = (h) => {
    dial.style.transform = 'rotate(' + (-h) + 'deg)';
    needle.style.transform = 'rotate(' + (bearing - h) + 'deg)';
  };
  setHeading(0);
  let last = null, live = false;
  const apply = (h) => {
    last = h;
    if (!live) {
      live = true;
      const sub = $('#qb-sub'); if (sub) sub.textContent = 'البوصلة شغالة — لف الموبايل لحد ما السهم يبقى ناحية الكعبة';
      const hint = $('#qb-hint'); if (hint) hint.textContent = 'السهم الذهبي بيشاور على القبلة، والكعبة على الاتجاه الصح. الحركة بتتظبط مع بوصلة الجهاز.';
    }
    setHeading(h);
  };
  const handler = (e) => {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.alpha != null && (e.absolute || e.type === 'deviceorientationabsolute')) h = (360 - e.alpha) % 360;
    else if (e.alpha != null && last === null) h = (360 - e.alpha) % 360;
    if (h != null && !isNaN(h)) apply(h);
  };
  const attach = () => {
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
      DeviceOrientationEvent.requestPermission().then((r) => { if (r === 'granted') { btn.hidden = true; attach(); } }).catch(() => {});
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
    if (left <= 0) {
      card.classList.add('done'); btn.textContent = 'تم ✓';
      addStat('dhikr', 1);
      flash('ذكر مكتمل ✓ +٢٥ نقطة لبستانك');
    }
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
    addStat('tasbih', 1);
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
