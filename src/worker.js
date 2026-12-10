// Сайт группы Error Noir: страница собирается из содержимого в KV, админка на /admin.
// Английская версия — «/», русская — «/ru». Поля содержимого: key (EN) и key_ru (RU).
import TEMPLATE from './template.html';
import ADMIN from './admin.html';
import LOGIN from './login.html';
import LISTEN from './listen.html';
import PRESSKIT from './presskit.html';
import { DEFAULT_CONTENT } from './content.js';

const KEY = 'content';
const ORDERS = 'orders';

// Служебные подписи интерфейса (всё видимое на сайте — в содержимом и правится в админке).
const UI = {
  en: {
    lang: 'en', menu: 'Menu', sections: 'Sections', prev: 'Previous', next: 'Next', close: 'Close',
    band_alt: 'Error Noir — the band', tg_channel: 'Telegram channel', cover_alt: 'cover', video_alt: 'Play the video', card_alt: 'Error Noir card',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
  ru: {
    lang: 'ru', menu: 'Меню', sections: 'Разделы', prev: 'Назад', next: 'Вперёд', close: 'Закрыть',
    band_alt: 'Группа Error Noir', tg_channel: 'Telegram-канал', cover_alt: 'обложка', video_alt: 'Смотреть клип', card_alt: 'Карта Error Noir',
    months: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  },
};

// Берёт русский вариант поля (key_ru), если он заполнен; иначе английский.
function localize(val, lang) {
  // элементы списков, скрытые в админке (off: '1'), на сайт не попадают, но остаются в содержимом
  if (Array.isArray(val)) return val.filter((x) => !(x && typeof x === 'object' && x.off === '1')).map((x) => localize(x, lang));
  if (val && typeof val === 'object') {
    const out = {};
    for (const k of Object.keys(val)) {
      if (k.endsWith('_ru')) continue;
      const ru = val[k + '_ru'];
      out[k] = lang === 'ru' && typeof ru === 'string' && ru.trim() ? ru : localize(val[k], lang);
    }
    return out;
  }
  return val;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }

    if (path === '/' || path === '/index.html') return renderSite(env, null, 'en', url.origin);
    if (path === '/ru' || path === '/ru/') return renderSite(env, null, 'ru', url.origin);
    const lm = /^(\/ru)?\/listen(?:\/([a-z0-9-]+))?\/?$/.exec(path);
    if (lm) return renderListen(env, lm[1] ? 'ru' : 'en', url.origin, lm[2] || '');
    if (path === '/press-kit' || path === '/press-kit/') return renderPressKit(env, 'en', url.origin);
    if (path === '/ru/press-kit' || path === '/ru/press-kit/') return renderPressKit(env, 'ru', url.origin);
    if (path === '/robots.txt') return new Response('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ' + url.origin + '/sitemap.xml\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    if (path === '/sitemap.xml') return sitemap(url.origin);
    if (path === '/api/booking' && request.method === 'POST') return saveBooking(request, env);
    if (path.startsWith('/img/')) return serveFile('img:', path.slice(5), request, env);
    if (path.startsWith('/f/')) return serveFile('file:', path.slice(3), request, env);

    if (path === '/api/login' && request.method === 'POST') return login(request, env);
    if (path === '/api/logout') return new Response(null, { status: 302, headers: { location: '/admin', 'set-cookie': 'ena=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict' } });

    if (path === '/admin' || path === '/admin/' || path.startsWith('/api/admin/')) {
      const denied = await checkAuth(request, env);
      if (denied) {
        if (path.startsWith('/api/')) return json({ error: 'Нужно войти заново' }, 401);
        return new Response(LOGIN, { status: denied.status === 503 ? 503 : 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
      }
      if (path.startsWith('/api/admin/')) return adminApi(request, env, path.slice('/api/admin/'.length), url.origin);
      return new Response(ADMIN, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
    }

    return env.ASSETS.fetch(request);
  },
};

/* ---------------- content ---------------- */

async function getContent(env) {
  const saved = await env.DB.get(KEY, 'json');
  return normMenu(mergeDefaults(DEFAULT_CONTENT, saved || {}));
}

// Блоки главной, которые могут быть в меню (первый экран — нет: на него ведёт логотип), и их якоря.
const BLOCKS = {
  music: { anchor: 'music', en: 'Music', ru: 'Музыка' },
  news: { anchor: 'news', en: 'News', ru: 'Новости' },
  video: { anchor: 'video', en: 'Video', ru: 'Клип' },
  band: { anchor: 'band', en: 'Band', ru: 'Группа' },
  live: { anchor: 'live', en: 'Live', ru: 'Концерты' },
  merch: { anchor: 'merch', en: 'Merch', ru: 'Мерч' },
  booking: { anchor: 'contact', en: 'Contact', ru: 'Контакты' },
  releases: { anchor: 'releases', en: 'Releases', ru: 'Релизы' },
  members: { anchor: 'members', en: 'Line-up', ru: 'Состав' },
  gallery: { anchor: 'gallery', en: 'Photos', ru: 'Фото' },
  press: { anchor: 'press', en: 'Press', ru: 'Пресса' },
};
const DEFAULT_MENU = { music: 'menu', news: 'menu', video: '', band: 'menu', live: 'menu', merch: 'menu', booking: 'menu', releases: '', members: '', gallery: '', press: '' };

// Приводит меню в порядок: каждый блок по одному разу, неизвестные выбрасывает, недостающие добавляет.
function normMenu(c) {
  const list = Array.isArray(c.menu) && c.menu.length ? c.menu : Object.keys(BLOCKS).map((id) => ({ id, mode: DEFAULT_MENU[id], label: BLOCKS[id].en, label_ru: BLOCKS[id].ru }));
  const seen = new Set();
  const out = [];
  for (const x of list) {
    if (!x || !BLOCKS[x.id] || seen.has(x.id)) continue;
    seen.add(x.id);
    out.push({
      id: x.id,
      mode: ['menu', 'more', ''].includes(x.mode) ? x.mode : 'menu',
      label: typeof x.label === 'string' ? x.label : BLOCKS[x.id].en,
      label_ru: typeof x.label_ru === 'string' ? x.label_ru : BLOCKS[x.id].ru,
    });
  }
  for (const id of Object.keys(BLOCKS)) if (!seen.has(id)) out.push({ id, mode: '', label: BLOCKS[id].en, label_ru: BLOCKS[id].ru });
  c.menu = out;
  if ((!Array.isArray(c.videos) || !c.videos.length) && c.video && (String(c.video.youtube || '').trim() || String(c.video.poster || '').trim())) {
    c.videos = [{ title: '', src: c.video.youtube || '', poster: c.video.poster || '' }];
  }
  if (c.video) { c.video.youtube = ''; c.video.poster = ''; }
  for (const r of c.releases || []) {
    const d = DEFAULT_CONTENT.releases.find((x) => x.title === r.title);
    if (!d) continue;
    for (const key of ['slug', 'links']) if (r[key] == null) r[key] = d[key];
    if (d.slug && (!r.url || /bandcamp\.com\/track\//.test(r.url))) r.url = d.url;
  }
  // Infinity — это EP из двух треков (Infinity и Time). Старый «сингл» Infinity становится EP,
  // а сами треки — скрытыми релизами (без карточки, только своя страница площадок)
  const inf = (c.releases || []).find((r) => String(r.title).trim().toLowerCase() === 'infinity' && r.hide !== '1');
  if (inf && /single|сингл/i.test(String(inf.type) + ' ' + String(inf.type_ru || ''))) {
    const D = (slug) => DEFAULT_CONTENT.releases.find((x) => x.slug === slug);
    const oldLinks = String(inf.links || '');
    Object.assign(inf, { type: 'EP', type_ru: 'EP' });
    if (!String(inf.tracks || '').trim()) inf.tracks = D('infinity').tracks;
    const hadTrack = !oldLinks.trim() || /open\.spotify\.com\/track\//.test(oldLinks);
    if (hadTrack) inf.links = D('infinity').links;
    if (!c.releases.some((r) => r.slug === 'infinity-track')) {
      c.releases.push(Object.assign({}, D('infinity-track'), { cover: inf.cover || D('infinity-track').cover }, hadTrack && oldLinks.trim() ? { links: oldLinks } : {}));
    }
    const tm = c.releases.find((r) => String(r.title).trim().toLowerCase() === 'time');
    if (tm) Object.assign(tm, { hide: '1', type: 'Track', type_ru: 'Трек' });
    else c.releases.push(Object.assign({}, D('time')));
  }
  // афиши: если дата сохранена без года, а в образце та же дата с годом — дописываем год
  for (const x of c.past || []) {
    const d = DEFAULT_CONTENT.past.find((y) => y.img === x.img);
    const v = String(x.date || '').trim();
    if (d && v && !/\d{4}/.test(v) && String(d.date).startsWith(v + '.')) x.date = d.date;
  }
  // старый список «Где выступали» из первой версии пресс-кита меняем на новый (если его не правили)
  const OLD_LIVE = { live: 'DiliRock Festival, Armenia\nError Noir & Yahe, Armenia\nRock & Burlesque, Georgia\nMonsters of Tease, Georgia', live_ru: 'DiliRock Festival, Армения\nError Noir & Yahe, Армения\nRock & Burlesque, Грузия\nMonsters of Tease, Грузия' };
  if (c.presskit) for (const k of Object.keys(OLD_LIVE)) if (String(c.presskit[k] || '').replace(/\r/g, '').trim() === OLD_LIVE[k]) c.presskit[k] = DEFAULT_CONTENT.presskit[k];
  return c;
}

function mergeDefaults(def, val) {
  if (Array.isArray(def)) return Array.isArray(val) ? val : def;
  if (def && typeof def === 'object') {
    const out = {};
    for (const k of Object.keys(def)) out[k] = mergeDefaults(def[k], val ? val[k] : undefined);
    // переводы (_ru) и поля элементов списков, которых нет в образце, тоже сохраняем
    if (val && typeof val === 'object') for (const k of Object.keys(val)) if (!(k in out) && typeof val[k] === 'string') out[k] = val[k];
    return out;
  }
  return typeof val === 'string' ? val : def;
}

/* ---------------- auth ---------------- */

async function token(env) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(env.ADMIN_PASSWORD), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode('errornoir-admin:' + (env.ADMIN_LOGIN || 'errornoir')));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function checkAuth(request, env) {
  if (!env.ADMIN_PASSWORD) return { status: 503 };
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)ena=([a-f0-9]{64})/);
  if (m && safeEqual(m[1], await token(env))) return null;
  return { status: 401 };
}

async function login(request, env) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'Пароль админки ещё не задан в настройках Cloudflare' }, 503);
  let d;
  try { d = await request.json(); } catch (e) { return json({ error: 'Неверные данные' }, 400); }
  const ok = safeEqual(String(d.login || '').trim().toLowerCase(), (env.ADMIN_LOGIN || 'errornoir').toLowerCase()) && safeEqual(String(d.password || ''), env.ADMIN_PASSWORD);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 700));
    return json({ error: 'Неверный логин или пароль' }, 401);
  }
  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'set-cookie': 'ena=' + (await token(env)) + '; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Strict' },
  });
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/* ---------------- admin api ---------------- */

const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg' };
const MEDIA_TYPES = { 'application/pdf': 'pdf', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/tiff': 'tif', 'application/zip': 'zip', 'application/x-zip-compressed': 'zip' };
const MAX_MEDIA = 24 * 1024 * 1024; // в KV одно значение — до 25 МБ

async function adminApi(request, env, route, origin) {
  const m = request.method;
  if (route === 'content' && m === 'GET') return json(await getContent(env));
  if (route === 'content' && m === 'PUT') {
    const text = await request.text();
    if (text.length > 600000) return json({ error: 'Слишком много текста' }, 413);
    let data;
    try { data = JSON.parse(text); } catch (e) { return json({ error: 'Неверные данные' }, 400); }
    await env.DB.put(KEY, JSON.stringify(normMenu(mergeDefaults(DEFAULT_CONTENT, data))));
    return json({ ok: true });
  }
  if (route === 'preview' && m === 'POST') {
    let data;
    try { data = JSON.parse(await request.text()); } catch (e) { return json({ error: 'Неверные данные' }, 400); }
    const lang = new URL(request.url).searchParams.get('lang') === 'ru' ? 'ru' : 'en';
    const res = await renderSite(env, normMenu(mergeDefaults(DEFAULT_CONTENT, data)), lang, origin, true);
    return new Response(res.body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  }
  if (route === 'image' && m === 'POST') {
    const type = request.headers.get('content-type') || '';
    if (!IMAGE_TYPES[type]) return json({ error: 'Нужна картинка JPG, PNG, WebP или SVG' }, 415);
    const buf = await request.arrayBuffer();
    if (buf.byteLength > 15 * 1024 * 1024) return json({ error: 'Фото больше 15 МБ' }, 413);
    const id = newId() + '.' + IMAGE_TYPES[type];
    await env.DB.put('img:' + id, buf, { metadata: { type } });
    return json({ url: '/img/' + id });
  }
  if (route === 'file' && m === 'POST') {
    const type = (request.headers.get('content-type') || '').split(';')[0];
    if (!MEDIA_TYPES[type]) return json({ error: 'Нужен файл MP3, M4A, OGG, WAV, MP4, WebM, MOV, PDF, JPG, PNG, TIFF или ZIP' }, 415);
    const len = +request.headers.get('content-length') || 0;
    if (len > MAX_MEDIA) return json({ error: 'Файл больше 24 МБ — сожмите его или загрузите на YouTube и вставьте ссылку' }, 413);
    const buf = await request.arrayBuffer();
    if (buf.byteLength > MAX_MEDIA) return json({ error: 'Файл больше 24 МБ — сожмите его или загрузите на YouTube и вставьте ссылку' }, 413);
    const id = newId() + '.' + MEDIA_TYPES[type];
    await env.DB.put('file:' + id, buf, { metadata: { type } });
    return json({ url: '/f/' + id });
  }
  if (route === 'orders' && m === 'GET') return json((await env.DB.get(ORDERS, 'json')) || []);
  if (route === 'orders' && m === 'PUT') {
    let list;
    try { list = JSON.parse(await request.text()); } catch (e) { return json({ error: 'Неверные данные' }, 400); }
    if (!Array.isArray(list)) return json({ error: 'Неверные данные' }, 400);
    await env.DB.put(ORDERS, JSON.stringify(list.slice(0, 500)));
    return json({ ok: true });
  }
  return json({ error: 'Нет такого действия' }, 404);
}

function newId() { return crypto.randomUUID().replace(/-/g, '').slice(0, 16); }

// Отдаёт загруженные фото (/img/…) и аудио/видео (/f/…); для видео и звука поддерживает запросы по частям (нужно Safari).
async function serveFile(prefix, id, request, env) {
  if (!/^[a-f0-9]{16}\.(jpg|png|webp|svg|mp3|m4a|aac|ogg|wav|mp4|webm|mov|pdf)$/.test(id)) return new Response('Not found', { status: 404 });
  const { value, metadata } = await env.DB.getWithMetadata(prefix + id, 'arrayBuffer');
  if (!value) return new Response('Not found', { status: 404 });
  const headers = { 'content-type': (metadata && metadata.type) || 'application/octet-stream', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff', 'accept-ranges': 'bytes' };
  if (id.endsWith('.svg')) headers['content-security-policy'] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
  const size = value.byteLength;
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (range && (range[1] || range[2])) {
    let start = range[1] ? +range[1] : size - +range[2];
    let end = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
    if (start < 0) start = 0;
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { 'content-range': 'bytes */' + size } });
    headers['content-range'] = 'bytes ' + start + '-' + end + '/' + size;
    return new Response(value.slice(start, end + 1), { status: 206, headers });
  }
  return new Response(value, { headers });
}

async function saveBooking(request, env) {
  let d;
  try { d = await request.json(); } catch (e) { return json({ error: 'bad' }, 400); }
  if (d.website) return json({ ok: true });
  const name = String(d.name || '').trim().slice(0, 120);
  const contact = String(d.contact || '').trim().slice(0, 160);
  const message = String(d.message || '').trim().slice(0, 2000);
  if (!name || !contact) return json({ error: 'Fill in name and contact' }, 400);
  const list = (await env.DB.get(ORDERS, 'json')) || [];
  list.unshift({ id: crypto.randomUUID(), at: new Date().toISOString(), name, contact, message, lang: d.lang === 'ru' ? 'ru' : 'en', done: false });
  await env.DB.put(ORDERS, JSON.stringify(list.slice(0, 500)));
  return json({ ok: true });
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}

/* ---------------- page rendering ---------------- */

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function safeUrl(u) {
  u = String(u || '').trim();
  if (/^https?:\/\//i.test(u) || (u.startsWith('/') && !u.startsWith('//')) || u.startsWith('#')) return u;
  if (/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(u)) return 'https://' + u;
  return '';
}
function ext(u) { return /^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : ''; }
// Простое оформление текста из админки: **жирный**, *курсив*, <b>, <i>, <br>, перенос строки.
const BOLD = /\*\*(.+?)\*\*/g;
const ITAL = /(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?!\w)/g;
function rt(text) {
  return esc(text)
    .replace(/&lt;(\/?)(b|i|strong|em|u)&gt;/gi, '<$1$2>')
    .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
    .replace(BOLD, '<b>$1</b>')
    .replace(ITAL, '$1<i>$2</i>')
    .replace(/\r?\n/g, '<br>')
    // типографика: короткие слова («с», «и», «на», «a», «of») не остаются в конце строки, Error Noir не разрывается
    .replace(/(^|[\s(«">])([A-Za-zА-Яа-яЁё]{1,2}) (?=[^\s<])/g, '$1$2\u00a0')
    .replace(/Error Noir/g, 'Error\u00a0Noir');
}
// Тот же текст без оформления — для атрибутов, заголовка вкладки и описания для поисковиков.
function plain(text) {
  return String(text == null ? '' : text)
    .replace(/<br\s*\/?>/gi, ' ').replace(/<\/?(b|i|strong|em|u)>/gi, '')
    .replace(BOLD, '$1').replace(ITAL, '$1$2')
    .replace(/\s*\n\s*/g, ' ').trim();
}
function paras(text) {
  return String(text || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => '<p>' + rt(p) + '</p>').join('');
}
const cssUrl = (u) => (safeUrl(u) ? 'url(&quot;' + esc(safeUrl(u)).replace(/[()\\]/g, '') + '&quot;)' : 'none');

function todayTbilisi() {
  return new Date(Date.now() + 4 * 3600 * 1000).toISOString().slice(0, 10);
}
function vimeoId(u) {
  const m = String(u || '').match(/vimeo\.com\/(?:video\/|channels\/[\w-]+\/|groups\/[\w-]+\/videos\/)?(\d{6,12})/);
  return m ? m[1] : '';
}
function ytId(u) {
  const m = String(u || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  return m ? m[1] : (/^[\w-]{11}$/.test(String(u || '').trim()) ? String(u).trim() : '');
}

// Ссылка на страницу сайта с учётом языка: «/listen» на русской версии становится «/ru/listen».
function langUrl(u, lang) {
  return lang === 'ru' && /^\/(listen|press-kit)(\/|$)/.test(u) ? '/ru' + u : u;
}

// Ссылки релиза из админки: «Площадка | ссылка» — по одной на строке.
function parseLinks(text) {
  return String(text || '').split(/\n/).map((l) => {
    const m = l.split('|');
    return m.length > 1 ? { name: m[0].trim(), url: m.slice(1).join('|').trim() } : null;
  }).filter((x) => x && x.name && safeUrl(x.url));
}

// Страница «Все площадки»: обложка сингла и ссылки на песню на всех площадках.
// треки релиза: строка «Название | адрес страницы трека» (адрес необязателен)
function parseTracks(r) {
  return String(r.tracks || '').split(/\n/).map((x) => x.split('|')).map(([n, sl]) => ({ name: plain(n || ''), slug: String(sl || '').trim().toLowerCase() })).filter((t) => t.name);
}
// треки через точку; у кого есть своя страница — ссылкой
function trkHtml(r, lang) {
  const t = parseTracks(r);
  if (t.length < 2) return '';
  return t.map((x) => x.slug ? '<a href="' + esc(langUrl('/listen/' + x.slug, lang)) + '">' + esc(x.name) + '</a>' : esc(x.name)).join(' · ');
}
// для пресс-кита — просто текстом
function trkList(r) {
  const t = parseTracks(r);
  return t.length > 1 ? t.map((x) => x.name).join(' · ') : '';
}

async function renderListen(env, lang, origin, slug) {
  const c = localize(await getContent(env), lang);
  const s = c.single, st = c.stream;
  let plats = c.platforms.filter((p) => plain(p.name) && safeUrl(p.url));
  let cover = safeUrl(s.cover) || '/media/witch-cover.webp';
  let song = plain(s.title) || 'Witch';
  let tracks = '';
  if (slug) {
    const r = c.releases.find((x) => String(x.slug || '').trim().toLowerCase() === slug);
    if (!r) {
      // старая страница трека, который теперь входит в EP (например /listen/time → /listen/infinity)
      const sl = (t) => String(t).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const host = c.releases.find((x) => plain(x.slug) && parseTracks(x).some((t) => sl(t.name) === slug));
      if (host) return Response.redirect(origin + (lang === 'ru' ? '/ru' : '') + '/listen/' + sl(host.slug), 301);
      return new Response('Not found', { status: 404 });
    }
    const tl = trkHtml(r, lang);
    if (tl) tracks = esc(plain(r.type)) + (plain(r.type) ? ' · ' : '') + tl;
    else {
      // страница трека: ссылка на EP или альбом, в который он входит
      const host = c.releases.find((x) => x !== r && plain(x.slug) && parseTracks(x).some((t) => t.slug === slug));
      if (host) tracks = '<a href="' + esc(langUrl('/listen/' + String(host.slug).trim().toLowerCase(), lang)) + '">' + esc([plain(host.type), plain(host.title)].filter(Boolean).join(' ')) + ' →</a>';
    }
    plats = parseLinks(r.links);
    cover = safeUrl(r.cover) || cover;
    song = plain(r.title);
  }
  const v = {
    lang, home: lang === 'ru' ? '/ru' : '/', back: esc(plain(st.page_back) || '← Error Noir'),
    title: esc(song + ' — Error Noir'), desc: esc((plain(st.page_tag) || 'Listen') + ': ' + song + ' — Error Noir'),
    url: esc(origin + (lang === 'ru' ? '/ru' : '') + '/listen' + (slug ? '/' + slug : '')), image: esc(cover.startsWith('/') ? origin + cover : cover),
    favicon: esc(safeUrl(c.brand.favicon) || '/media/logo-sm.webp'), logo: esc(safeUrl(c.brand.logo_footer) || safeUrl(c.brand.logo) || '/media/logo-sm.webp'),
    cover: esc(cover), cover_alt: esc(song + ' — ' + UI[lang].cover_alt), tag: rt(st.page_tag), song: esc(song),
    tracks: tracks ? '<p class="trk">' + tracks + '</p>' : '',
    links: plats.map((p) => '<li><a href="' + esc(safeUrl(p.url)) + '" target="_blank" rel="noopener">' + PLAY + '<b>' + esc(plain(p.name)) + '</b><i>' + esc(plain(st.page_btn) || 'Play') + '</i></a></li>').join(''),
  };
  const html = LISTEN.replace(/\{\{(\w+)\}\}/g, (_, k) => (v[k] != null ? v[k] : ''));
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' } });
}

// Пресс-кит: о группе, звучание, дискография, пресса, концерты, фото, ссылки и связь — всё из содержимого сайта.
async function renderPressKit(env, lang, origin) {
  const c = localize(await getContent(env), lang);
  const p = c.presskit, k = c.contacts, t = UI[lang];
  const sec = (h, inner) => (inner ? '<section><h2>' + rt(h) + '</h2><div class="body">' + inner + '</div></section>' : '');
  const about = paras(p.about).replace('<p>', '<p class="lead">');
  const disc = c.releases.filter((r) => plain(r.title) && r.hide !== '1').map((r) => {
    const u = langUrl(safeUrl(r.url), lang), tag = u ? 'a' : 'div';
    return '<' + tag + (u ? ' href="' + esc(u) + '"' + ext(u) : '') + '><div class="cv" style="background-image:' + cssUrl(r.cover) + '"></div><b>' + rt(r.title) + '</b><small>' + esc([r.type, r.year].map(plain).filter(Boolean).join(' · ')) + '</small>' + (trkList(r) ? '<small>' + esc(trkList(r)) + '</small>' : '') + '</' + tag + '>';
  }).join('');
  const press = c.press.filter((q) => plain(q.text)).map((q) => {
    const u = safeUrl(q.url);
    const meta = [plain(q.author) ? rt(q.author) : '', plain(q.source) ? rt(q.source) : ''].filter(Boolean).join(' · ');
    return '<div class="q"><blockquote>' + rt(q.text) + '</blockquote><p>' + meta + (u ? ' · <a href="' + esc(u) + '" target="_blank" rel="noopener">↗</a>' : '') + '</p></div>';
  }).join('');
  const live = String(p.live || '').split(/\n/).map((x) => x.trim()).filter(Boolean).map((x) => '<li>' + rt(x) + '</li>').join('');
  const nPost = Math.max(0, parseInt(plain(p.posters), 10) || 0);
  const posters = (c.visible.past === '1' ? c.past : []).filter((x) => safeUrl(x.img)).slice(0, nPost).map((x) => {
    const alt = esc([plain(x.title), plain(x.date), plain(x.place)].filter(Boolean).join(' · ') || 'Error Noir');
    return '<a href="' + esc(safeUrl(x.img)) + '" target="_blank" rel="noopener"><img src="' + esc(safeUrl(x.img)) + '" alt="' + alt + '" loading="lazy"><small>' + esc([plain(x.date), plain(x.place)].filter(Boolean).join(' · ')) + '</small></a>';
  }).join('');
  // фото: только свой список пресс-кита; галерея сайта сюда не попадает. Пока список пуст — фото с первого экрана и «О группе» (можно выключить)
  const own = (c.presskit_photos || []).filter((x) => safeUrl(x.img));
  const photos = own.length
    ? own.map((x) => {
      const img = safeUrl(x.img), orig = safeUrl(x.orig);
      const meta = [plain(x.caption) ? rt(x.caption) : '', plain(x.credit) ? esc(plain(p.credit_label) ? plain(p.credit_label) + ' ' : '') + rt(x.credit) : ''].filter(Boolean).join(' · ');
      return '<figure><a href="' + esc(safeUrl(x.max) || img) + '" target="_blank" rel="noopener" aria-label="' + esc(plain(x.caption) || 'Error Noir') + '"><img src="' + esc(safeUrl(x.thumb) || img) + '" alt="' + esc(plain(x.caption) || 'Error Noir') + '" loading="lazy"></a>' +
        (meta || orig ? '<figcaption>' + meta + (orig && plain(p.download) ? '<a class="dl" href="' + esc(orig) + '" download>' + esc(plain(p.download)) + ' ↓</a>' : '') + '</figcaption>' : '') + '</figure>';
    }).join('')
    : (p.photos_fallback === '' ? [] : [c.hero.photo_wide, c.hero.photo_tall, c.band.photo]).map(safeUrl).filter(Boolean)
      .filter((x, i, a) => a.indexOf(x) === i).map((x) => '<figure><a href="' + esc(x) + '" target="_blank" rel="noopener" aria-label="Error Noir"><img src="' + esc(x) + '" alt="Error Noir" loading="lazy"></a></figure>').join('');
  const pkAll = safeUrl(p.orig_all) || safeUrl((c.gallery_head || {}).orig_all);
  const L = (n, href, text) => '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + icon(n) + '<span>' + esc(text) + '</span></a>';
  const links = [['Instagram', 'instagram'], ['YouTube', 'youtube'], ['TikTok', 'tiktok'], ['Bandcamp', 'bandcamp'], ['Telegram', 'telegram_channel'], ['Facebook', 'facebook']]
    .filter((x) => safeUrl(k[x[1]])).map((x) => L(x[0], safeUrl(k[x[1]]), x[1] === 'telegram_channel' ? t.tg_channel : x[0]));
  // страницы группы на стриминговых сервисах
  for (const [n, key] of [['Spotify', 'spotify'], ['Apple Music', 'apple_music'], ['YouTube Music', 'youtube_music'], ['Deezer', 'deezer'], ['Tidal', 'tidal'], ['Amazon Music', 'amazon_music']])
    if (safeUrl(k[key])) links.push(L('Music', safeUrl(k[key]), n));
  const contact = [];
  if (plain(k.email)) contact.push(L('Email', 'mailto:' + plain(k.email), plain(k.email)));
  if (tgLink(k.telegram)) contact.push(L('Telegram', tgLink(k.telegram), /^\+?[\d\s()-]{8,}$/.test(plain(k.telegram)) ? 'Telegram' : '@' + plain(k.telegram).replace(/^@/, '')));
  if (waLink(k.whatsapp)) contact.push(L('WhatsApp', waLink(k.whatsapp), 'WhatsApp'));
  if (plain(k.phone)) contact.push(L('Phone', 'tel:' + plain(k.phone).replace(/[^\d+]/g, ''), plain(k.phone)));
  const sections = [
    sec(p.h_about, about),
    sec(p.h_sound, plain(p.sound) ? '<p class="sound">' + rt(p.sound) + '</p>' : ''),
    sec(p.h_disco, disc ? '<div class="disc">' + disc + '</div>' : ''),
    sec(p.h_press, press),
    sec(p.h_live, (live ? '<ul class="live">' + live + '</ul>' : '') + (posters ? '<div class="posters">' + posters + '</div>' : '') +
      (plain(p.posters_link) && c.visible.past === '1' && c.past.some((x) => safeUrl(x.img)) ? '<p class="more"><a href="' + (lang === 'ru' ? '/ru' : '/') + '#live">' + esc(plain(p.posters_link)) + '</a></p>' : '')),
    sec(p.h_photos, photos ? '<div class="photos">' + photos + '</div>' + (plain(p.photos_note) ? '<small>' + rt(p.photos_note) + '</small>' : '') + (pkAll && plain(p.orig_all_label || (c.gallery_head || {}).orig_all_label) ? '<p class="more"><a href="' + esc(pkAll) + '" target="_blank" rel="noopener">' + esc(plain(p.orig_all_label || (c.gallery_head || {}).orig_all_label)) + ' ↗</a></p>' : '') : ''),
    sec(p.h_links, links.length ? '<div class="links">' + links.join('') + '</div>' : ''),
    sec(p.h_contact, contact.length ? '<div class="links">' + contact.join('') + '</div>' : ''),
  ].join('\n');
  const hero = safeUrl(c.band.photo) || safeUrl(c.hero.photo_wide) || '/media/stage-wide.webp';
  const v = {
    lang, home: lang === 'ru' ? '/ru' : '/', back: esc(plain(p.back) || '←'), site: esc(origin.replace(/^https?:\/\//, '')),
    on_en: lang === 'en' ? ' class="on"' : '', on_ru: lang === 'ru' ? ' class="on"' : '',
    title: esc('Error Noir — ' + (plain(p.tag) || 'Press kit')), desc: esc(plain(p.about).slice(0, 180)),
    url: esc(origin + (lang === 'ru' ? '/ru/press-kit' : '/press-kit')), image: esc(hero.startsWith('/') ? origin + hero : hero),
    favicon: esc(safeUrl(c.brand.favicon) || '/media/logo-sm.webp'), logo: esc(safeUrl(c.brand.logo_footer) || safeUrl(c.brand.logo) || '/media/logo-sm.webp'),
    hero: cssUrl(hero), tag: rt(p.tag), sections, year: String(new Date().getUTCFullYear()),
  };
  const html = PRESSKIT.replace(/\{\{(\w+)\}\}/g, (_, x) => (v[x] != null ? v[x] : ''));
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' } });
}

function sitemap(origin) {
  const alt = '<xhtml:link rel="alternate" hreflang="en" href="' + origin + '/"/><xhtml:link rel="alternate" hreflang="ru" href="' + origin + '/ru"/>';
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
    '<url><loc>' + origin + '/</loc>' + alt + '<changefreq>weekly</changefreq></url>' +
    '<url><loc>' + origin + '/ru</loc>' + alt + '<changefreq>weekly</changefreq></url>' +
    '<url><loc>' + origin + '/listen</loc></url><url><loc>' + origin + '/ru/listen</loc></url>' +
    '<url><loc>' + origin + '/press-kit</loc></url><url><loc>' + origin + '/ru/press-kit</loc></url></urlset>\n';
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8' } });
}

const ICONS = {
  Instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/>',
  Telegram: '<path d="M21.5 4 2.8 11.2c-.9.4-.9 1.6.1 1.9l4.6 1.4 1.8 5.6c.2.7 1.1.9 1.6.3l2.6-2.7 4.8 3.5c.6.4 1.4.1 1.6-.6L22.8 5.3c.2-.9-.6-1.6-1.3-1.3zM9 14.2l9-6.6"/>',
  YouTube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9v6l5-3z" fill="currentColor"/>',
  Facebook: '<path d="M14 21v-8h3l.5-3.5H14V7.6c0-1 .3-1.7 1.8-1.7H18V2.8c-.4-.1-1.6-.2-2.9-.2-2.8 0-4.6 1.7-4.6 4.8v2.1H7.5V13h3v8"/>',
  WhatsApp: '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1z"/><path d="M9 8.5c0 3.5 2.8 6.5 6.5 6.5l1-1.6-2-1-1 1c-1.2-.5-2.3-1.6-2.8-2.8l1-1-1-2z"/>',
  TikTok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.4 4.4 5 4.6"/>',
  Email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>',
  Phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  Bandcamp: '<path d="M2.5 17.5h12.5l6.5-11H9z"/>',
  Music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  Link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
};
function tgLink(v) {
  const raw = String(v || '').trim();
  // номер телефона → чат в Telegram по номеру
  if (/^\+?[\d\s()-]{8,}$/.test(raw)) return 'https://t.me/+' + raw.replace(/\D/g, '');
  const u = raw.replace(/^@/, '').replace(/^https?:\/\/t\.me\//, '');
  return u ? 'https://t.me/' + encodeURIComponent(u) : '';
}
function waLink(v) {
  const d = String(v || '').replace(/[^\d]/g, '');
  return d ? 'https://wa.me/' + d : '';
}
const icon = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.Link) + '</svg>';
const PLAY = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>';

async function renderSite(env, override, lang, origin, preview) {
  const t = UI[lang];
  const raw = override || (await getContent(env));
  const c = localize(raw, lang);
  const on = (k) => String(c.visible[k] || '') === '1';
  const v = {};

  // простые текстовые поля разделов → {{раздел.поле}}
  for (const sec of ['hero', 'stream', 'single', 'news_head', 'video', 'band', 'live', 'merch', 'booking', 'contacts', 'footer']) {
    for (const [k, val] of Object.entries(c[sec])) if (typeof val === 'string') v[sec + '.' + k] = rt(val);
  }
  for (const [k, val] of Object.entries(t)) if (typeof val === 'string') v['t.' + k] = esc(val);
  v['t.origin'] = esc(origin);
  v['t.url'] = esc(origin + (lang === 'ru' ? '/ru' : '/'));
  v['lang.en'] = lang === 'en' ? ' class="on" aria-current="true"' : '';
  v['lang.ru'] = lang === 'ru' ? ' class="on" aria-current="true"' : '';
  v['year'] = String(new Date().getUTCFullYear());
  v['seo.title'] = esc(plain(c.seo.title));
  v['seo.desc'] = esc(plain(c.seo.desc));
  const ogImg = safeUrl(c.seo.image) || safeUrl(c.hero.photo_wide) || '/media/stage-wide.webp';
  v['seo.image'] = esc(ogImg.startsWith('/') ? origin + ogImg : ogImg);
  for (const k of ['form_done', 'err_fill', 'err_send', 'f_name_ph', 'f_contact_ph', 'f_msg_ph']) v['attr.' + k] = esc(plain(c.booking[k]));

  // какие блоки видны
  const single = c.single;
  const audio = safeUrl(single.audio);
  const gigsAll = c.gigs.filter((g) => /^\d{4}-\d{2}-\d{2}$/.test(g.date) && plain(g.city || g.venue));
  const today = todayTbilisi();
  const gigs = gigsAll.filter((g) => g.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const news = c.news.filter((n) => plain(n.title));
  const reels = on('reels') ? c.reels.filter((r) => safeUrl(r.video) || safeUrl(r.poster)) : [];
  const cards = c.cards.filter((x) => safeUrl(x.img));
  const products = on('products') ? c.products.filter((x) => plain(x.name)) : [];
  const releases = c.releases.filter((x) => plain(x.title) && x.hide !== '1');
  const members = c.members.filter((x) => plain(x.name));
  const gallery = c.gallery.filter((x) => safeUrl(x.img));
  const press = c.press.filter((x) => plain(x.text));
  const custom = on('custom') ? c.custom.filter((x) => plain(x.title) || plain(x.text) || safeUrl(x.photo)) : [];
  const show = {
    music: on('music'), news: on('news') && (news.length > 0 || reels.length > 0), video: on('video'),
    band: on('band'), live: on('live'), merch: on('merch') && (cards.length > 0 || products.length > 0), booking: on('booking'),
    releases: on('releases') && releases.length > 0, members: on('members') && members.length > 0,
    gallery: on('gallery') && gallery.length > 0, press: on('press') && press.length > 0,
  };
  for (const k of Object.keys(show)) v['vis.' + k] = show[k] ? '' : ' hidden';

  // меню: шапка (часть пунктов может быть под «Ещё») и подвал
  const label = (id) => plain((c.menu.find((x) => x.id === id) || {}).label) || BLOCKS[id][lang];
  const navItems = (mode) => c.menu.filter((x) => x.mode === mode && show[x.id] && plain(x.label));
  const navLink = (x) => '<a href="#' + BLOCKS[x.id].anchor + '">' + esc(plain(x.label)) + '</a>';
  const customNav = custom.map((x, i) => [i, plain(x.menu)]).filter((x) => x[1]).map((x) => '<a href="#b-' + (x[0] + 1) + '">' + esc(x[1]) + '</a>');
  const main = navItems('menu'), extraNav = navItems('more');
  v['nav'] = main.map(navLink).join('') + customNav.join('') + (extraNav.length
    ? '<div class="nav-more"><button type="button" aria-expanded="false">' + esc(plain(c.ui.menu_more) || 'More') +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="list">' + extraNav.map(navLink).join('') + '</div></div>'
    : '');
  v['footer.nav'] = main.concat(extraNav).map(navLink).join('') + customNav.join('');

  // оформление и полоса-объявление
  v['brand.logo'] = esc(safeUrl(c.brand.logo) || '/media/logo.webp');
  v['brand.logo_footer'] = esc(safeUrl(c.brand.logo_footer) || safeUrl(c.brand.logo) || '/media/logo-sm.webp');
  v['brand.favicon'] = esc(safeUrl(c.brand.favicon) || '/media/logo-sm.webp');
  v['hero.now'] = String(c.brand.hero_anim || '') === '1' ? '' : ' data-now="1"';
  const annUrl = langUrl(safeUrl(c.announce.url), lang);
  const annParts = [];
  if (on('announce') && plain(c.announce.text)) annParts.push('<span>' + rt(c.announce.text) + '</span>' + (annUrl && plain(c.announce.link_label) ? '<a href="' + esc(annUrl) + '"' + ext(annUrl) + '>' + esc(plain(c.announce.link_label)) + '</a>' : ''));
  // ближайший концерт: берётся из списка «Концерты», прошедшие не показываются
  const ng = c.announce.gig === '1' && show.live ? gigs[0] : null;
  if (ng) {
    const [, mo, da] = ng.date.split('-').map(Number);
    const when = da + ' ' + t.months[mo - 1] + (plain(ng.time) ? ', ' + plain(ng.time) : '');
    const where = [ng.city, ng.venue].map(plain).filter(Boolean).join(', ');
    const tk = safeUrl(ng.tickets_url);
    const lnk = tk ? [tk, plain(ng.tickets_label) || plain(c.announce.gig_tickets) || plain(c.live.tickets)] : ['#live', plain(c.announce.gig_more)];
    annParts.push('<span class="ng">' + (plain(c.announce.gig_label) ? '<b>' + esc(plain(c.announce.gig_label)) + ':</b> ' : '') + esc(when) + (where ? ' · ' + esc(where) : '') + '</span>' +
      (lnk[1] ? '<a href="' + esc(lnk[0]) + '"' + (tk ? ext(tk) : '') + '>' + esc(lnk[1]) + ' →</a>' : ''));
  }
  v['announce'] = annParts.length ? '<div class="ann band"><div class="in">' + annParts.join('<i class="asep">✦</i>') + '</div></div>' : '';

  // первый экран
  v['hero.photo_style'] = '--pw:' + cssUrl(c.hero.photo_wide) + ';--pt:' + cssUrl(c.hero.photo_tall || c.hero.photo_wide);
  const listen = langUrl(safeUrl(single.listen_url), lang);
  let hb = '';
  if (listen && plain(c.hero.btn_listen)) hb += '<a class="tk r" href="' + esc(listen) + '"' + ext(listen) + '>' + PLAY + esc(plain(c.hero.btn_listen)) + '</a>';
  if (show.video && plain(c.hero.btn_video)) hb += '<a class="tk" href="#video">' + esc(plain(c.hero.btn_video)) + '</a>';
  if (show.booking && plain(c.hero.btn_book)) hb += '<a class="tk k" href="#contact">' + esc(plain(c.hero.btn_book)) + '</a>';
  v['hero.btns'] = hb;
  const playBtn = (cls, off, onl, inner) => '<button class="' + cls + '" type="button" data-play aria-pressed="false" data-off="' + esc(plain(off)) + '" data-on="' + esc(plain(onl)) + '">' + inner + '</button>';
  const pi = '<span><svg viewBox="0 0 24 24" class="pi"><path d="M7 4.5v15l13-7.5z"/></svg></span>';
  v['hero.play'] = audio && show.music && plain(c.hero.hear)
    ? playBtn('hplay', c.hero.hear, c.hero.hear_on || c.hero.hear, pi + '<b class="lbl" style="font-weight:400">' + esc(plain(c.hero.hear)) + '</b><span class="eq" aria-hidden="true" style="border:0;width:auto;height:18px"><i></i><i></i><i></i><i></i></span>')
    : '';

  // полоса стриминга
  const plats = c.platforms.filter((p) => plain(p.name) && safeUrl(p.url) && p.strip === '1');
  const all = langUrl(safeUrl(c.stream.all_url), lang);
  v['stream'] = on('stream') && (plats.length || all)
    ? '<div class="stream band"><div class="in"><b><svg><use href="#st4"/></svg>' + rt(c.stream.text) + '</b><div class="plats">' +
      plats.map((p) => '<a href="' + esc(safeUrl(p.url)) + '"' + ext(safeUrl(p.url)) + '>' + esc(plain(p.name)) + '</a>').join('') +
      (all && plain(c.stream.all_label) ? '<a class="all" href="' + esc(all) + '"' + ext(all) + '>' + esc(plain(c.stream.all_label)) + '</a>' : '') + '</div></div></div>'
    : '';

  // сингл: пластинка, обложка, фрагмент
  const labels = { sun: '/media/label-sun.webp', moon: '/media/label-moon.webp' };
  v['single.label'] = esc(single.label === 'custom' ? safeUrl(single.label_img) || labels.sun : labels[single.label] || labels.sun);
  v['single.cover'] = esc(safeUrl(single.cover) || '/media/witch-cover.webp');
  v['single.cover_alt'] = esc(plain(single.title) + ' — ' + t.cover_alt);
  v['single.recbtn'] = audio
    ? playBtn('recbtn', single.play, single.playing || single.play, pi + '<em style="font-style:normal"><b class="lbl">' + esc(plain(single.play)) + '</b><small class="tm"></small></em>') +
      '<audio id="aud" src="' + esc(audio) + '" preload="metadata"></audio>'
    : '';
  v['single.text'] = paras(single.text);
  const facts = [1, 2, 3].filter((i) => plain(single['f' + i])).map((i) => '<div><span>' + rt(single['f' + i + '_label']) + '</span>' + rt(single['f' + i]) + '</div>');
  v['single.facts'] = facts.length ? '<div class="facts">' + facts.join('') + '</div>' : '';
  let sb = '';
  if (listen && plain(single.btn_listen)) sb += '<a class="tk r" href="' + esc(listen) + '"' + ext(listen) + '>' + PLAY + esc(plain(single.btn_listen)) + '</a>';
  if (show.video && plain(single.btn_video)) sb += '<a class="tk" href="#video">' + esc(plain(single.btn_video)) + '</a>';
  v['single.btns'] = sb;

  // новости и ролики со съёмок
  v['news'] = news.map((n) => {
    const link = langUrl(safeUrl(n.url), lang);
    return '<li><time>' + esc(plain(n.date)) + '</time><div><b>' + rt(n.title) + '</b>' + (plain(n.text) ? '<p>' + rt(n.text) + '</p>' : '') +
      (plain(n.tag) ? '<span class="tag">' + esc(plain(n.tag)) + '</span>' : '') +
      (link ? ' <a class="more" href="' + esc(link) + '"' + ext(link) + '>' + esc(plain(n.link) || '→') + '</a>' : '') + '</div></li>';
  }).join('');
  if (reels.length) {
    v['reels'] = '<div class="reels">' + (plain(c.news_head.reels_title) ? '<p class="mono">' + rt(c.news_head.reels_title) + '</p>' : '') + '<div class="rl">' + reels.map((r) => {
      const vid = safeUrl(r.video), bg = ' style="--bg:' + cssUrl(r.poster) + '"';
      const cap = plain(r.caption) ? '<small>' + rt(r.caption) + '</small>' : '';
      if (vid && vid.startsWith('/f/')) return '<div class="reel has" role="button" tabindex="0" data-src="' + esc(vid) + '"' + bg + '><span>' + PLAY + '</span>' + cap + '</div>';
      if (vid) return '<a class="reel has" href="' + esc(vid) + '" target="_blank" rel="noopener"' + bg + '><span>' + PLAY + '</span>' + cap + '</a>';
      return '<div class="reel"' + bg + '><small>' + (cap ? plain(r.caption) : esc(plain(c.news_head.reels_soon))) + '</small></div>';
    }).join('') + '</div></div>';
  } else v['reels'] = '';
  v['news.solo'] = reels.length && news.length ? '' : ' solo';

  // клип
  // клипы: первый — на большом экране, остальные — превью, по нажатию встают на экран
  const vids = c.videos.map((x) => {
    const src = safeUrl(x.src), yt = ytId(x.src), vm = vimeoId(x.src), file = src.startsWith('/f/') || /\.(mp4|webm|mov)(\?|$)/i.test(src) ? src : '';
    const poster = safeUrl(x.poster) || (yt ? 'https://i.ytimg.com/vi/' + yt + '/maxresdefault.jpg' : '');
    return { x, yt, vm, file, poster, ok: !!(yt || vm || file) };
  }).filter((x) => x.ok);
  // у своего видео без обложки кадром служит само видео (полсекунды от начала)
  const frame = (o) => (o.file && !o.poster ? '<video class="pv" src="' + esc(o.file) + '#t=0.5" muted playsinline preload="metadata" aria-hidden="true"></video>' : '');
  const screen = (o) => {
    const attr = o.yt ? ' data-yt="' + esc(o.yt) + '"' : o.vm ? ' data-vimeo="' + esc(o.vm) + '"' : ' data-file="' + esc(o.file) + '"';
    return '<button type="button" class="screen has"' + attr + ' style="--poster:' + cssUrl(o.poster) + '" aria-label="' + esc(plain(o.x.title) || t.video_alt) + '">' + frame(o) + '<span class="leader"><b>3</b></span><span class="yt">' + PLAY + '</span>' + (plain(c.video.play) ? '<small class="go">' + PLAY + esc(plain(c.video.play)) + '</small>' : '') + '</button>';
  };
  v['video.text'] = plain(c.video.text) ? '<p>' + rt(c.video.text) + '</p>' : '';
  v['video.screen'] = vids.length
    ? screen(vids[0])
    : '<div class="screen"><span class="leader"><b id="cnt">3</b></span>' + (plain(c.video.soon) ? '<small>' + esc(plain(c.video.soon)) + '</small>' : '') + '</div>';
  v['video.list'] = vids.length > 1
    ? '<div class="vlist">' + (plain(c.video.more) ? '<p class="mono">' + rt(c.video.more) + '</p>' : '') + '<div class="vl">' +
      vids.map((o, i) => '<button type="button" class="vt' + (i ? '' : ' on') + '" data-vi="' + i + '" style="--poster:' + cssUrl(o.poster) + '">' + frame(o) + '<i>' + PLAY + '</i>' + (plain(o.x.title) ? '<b>' + rt(o.x.title) + '</b>' : '') + '</button>').join('') +
      '</div>' + vids.map((o, i) => '<template id="vt-' + i + '">' + screen(o) + '</template>').join('') + '</div>'
    : '';

  // релизы
  const head = (h, id, cls, inner) => '<section class="' + cls + ' band xs" id="' + id + '"><div class="in">' + (plain(h.tag) ? '<p class="mono">' + rt(h.tag) + '</p>' : '') +
    '<h2 class="h">' + rt(h.title) + (plain(h.accent) ? ' <em>' + rt(h.accent) + '</em>' : '') + '</h2>' + inner + '</div></section>';
  v['releases'] = show.releases ? head(c.releases_head, 'releases', 'rels', '<div class="rgrid">' + releases.map((r) => {
    const u = langUrl(safeUrl(r.url), lang);
    const meta = [r.type, r.year].map(plain).filter(Boolean).join(' · ');
    const tl = trkHtml(r, lang);
    if (tl) {
      // у EP/альбома ссылки на треки внутри карточки — поэтому карточка не одна большая ссылка
      const A = (inner) => (u ? '<a href="' + esc(u) + '"' + ext(u) + '>' + inner + '</a>' : inner);
      return '<div class="rel ep">' + A('<div class="cv" style="background-image:' + cssUrl(r.cover) + '"></div><b>' + rt(r.title) + '</b>') +
        (meta ? '<small>' + esc(meta) + '</small>' : '') + '<small class="trk">' + tl + '</small>' +
        (u && plain(c.releases_head.listen) ? A('<span>' + esc(plain(c.releases_head.listen)) + ' →</span>') : '') + '</div>';
    }
    const tag = u ? 'a' : 'div';
    return '<' + tag + ' class="rel"' + (u ? ' href="' + esc(u) + '"' + ext(u) : '') + '><div class="cv" style="background-image:' + cssUrl(r.cover) + '"></div><b>' + rt(r.title) + '</b>' +
      (meta ? '<small>' + esc(meta) + '</small>' : '') + (u && plain(c.releases_head.listen) ? '<span>' + esc(plain(c.releases_head.listen)) + ' →</span>' : '') + '</' + tag + '>';
  }).join('') + '</div>') : '';

  // участники
  const mh = c.members_head;
  v['members'] = show.members ? head(mh, 'members', 'members', '<div class="mgrid">' + members.map((m) => {
    const ph = safeUrl(m.photo);
    const links = [['Instagram', m.instagram], [plain(m.link_label) || 'Link', m.link]].filter((l) => safeUrl(l[1]))
      .map((l) => '<a href="' + esc(safeUrl(l[1])) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' ↗</a>').join('');
    const bio = paras(m.bio);
    return '<div class="mcard"><div class="ph"' + (ph ? ' style="background-image:' + cssUrl(ph) + '"' : '') + '>' + (ph ? '' : esc(plain(m.name).charAt(0))) + '</div><h3>' + rt(m.name) + '</h3>' +
      (plain(m.role) ? '<p class="role">' + rt(m.role) + '</p>' : '') + (bio ? '<div class="mbio">' + bio + '</div>' + (plain(m.bio).length > 220 ? '<button type="button" class="mbio-more" data-more="' + esc(plain(mh.more)) + '" data-less="×">' + esc(plain(mh.more)) + '</button>' : '') : '') +
      (links ? '<div class="ml">' + links + '</div>' : '') + '</div>';
  }).join('') + '</div>') : '';

  // галерея
  // галерея: превью в сетке, просмотр с листанием, «макс. качество» и оригинал по кнопке
  const gh = c.gallery_head || {};
  const gShow = Math.max(1, parseInt(plain(gh.show), 10) || 12);
  const gCredit = (x) => plain(x.credit) ? (plain(gh.credit_label) ? plain(gh.credit_label) + ' ' : '') + plain(x.credit) : '';
  const gAll = safeUrl(gh.orig_all);
  v['gallery'] = show.gallery ? head(gh, 'gallery', 'galls', '<div class="gal' + (gallery.length > gShow ? '' : ' all') + '" data-maxl="' + esc(plain(gh.max) || 'Full quality') + '" data-origl="' + esc(plain(gh.orig) || 'Original') + '" data-prev="' + esc(t.prev) + '" data-next="' + esc(t.next) + '" data-close="' + esc(t.close) + '">' + gallery.map((g, i) => {
    const img = safeUrl(g.img), th = safeUrl(g.thumb) || img, mx = safeUrl(g.max), og = safeUrl(g.orig);
    const ar = Math.min(3, Math.max(0.4, parseFloat(g.ar) || 1.5));
    const cap = [plain(g.caption), gCredit(g)].filter(Boolean).join(' · ');
    return '<button type="button" class="gi' + (i >= gShow ? ' more' : '') + '" style="--ar:' + ar + '" data-src="' + esc(img) + '"' + (mx && mx !== img ? ' data-max="' + esc(mx) + '"' : '') + (og ? ' data-orig="' + esc(og) + '"' : '') + (cap ? ' data-cap="' + esc(cap) + '"' : '') + '>' +
      '<img src="' + esc(th) + '" alt="' + esc(plain(g.caption) || 'Error Noir') + '"' + (i > 3 ? ' loading="lazy"' : '') + ' decoding="async"' + (parseFloat(g.ar) ? '' : ' data-ar') + '>' + (plain(g.caption) ? '<small>' + rt(g.caption) + '</small>' : '') + '</button>';
  }).join('') + '</div>' +
    (gallery.length > gShow && plain(gh.more) ? '<button type="button" class="tk wallmore" data-more="' + esc(plain(gh.more)) + '" data-less="' + esc(plain(gh.less) || '×') + '">' + esc(plain(gh.more)) + ' (' + gallery.length + ')</button>' : '') +
    (gAll && plain(gh.orig_all_label) ? '<p class="galorig"><a href="' + esc(gAll) + '" target="_blank" rel="noopener">' + esc(plain(gh.orig_all_label)) + ' ↗</a></p>' : '')) : '';

  // отзывы и пресса
  v['press'] = show.press ? head(c.press_head, 'press', 'press', '<div class="qgrid">' + press.map((q) => {
    const u = safeUrl(q.url);
    const src = plain(q.source) ? (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + rt(q.source) + '</a>' : rt(q.source)) : (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">↗</a>' : '');
    return '<figure class="q"><blockquote>' + rt(q.text) + '</blockquote>' + (plain(q.author) || src ? '<figcaption>' + (plain(q.author) ? '<b>' + rt(q.author) + '</b>' : '') + src + '</figcaption>' : '') + '</figure>';
  }).join('') + '</div>') : '';

  // свои блоки
  v['custom'] = custom.map((b, i) => {
    const ph = safeUrl(b.photo), u = safeUrl(b.btn_url);
    const txt = (plain(b.tag) ? '<p class="mono">' + rt(b.tag) + '</p>' : '') + (plain(b.title) ? '<h2 class="h" style="margin-top:12px">' + rt(b.title) + (plain(b.accent) ? ' <em>' + rt(b.accent) + '</em>' : '') + '</h2>' : '') +
      '<div class="ctext">' + paras(b.text) + '</div>' + (u && plain(b.btn_label) ? '<div class="tix"><a class="tk r" href="' + esc(u) + '"' + ext(u) + '>' + esc(plain(b.btn_label)) + '</a></div>' : '');
    return '<section class="cust band xs" id="b-' + (i + 1) + '"><div class="in"><div class="cg' + (ph ? (b.side === 'right' ? ' rev' : '') : ' solo') + '">' +
      (ph ? '<div class="cimg"><img src="' + esc(ph) + '" alt="' + esc(plain(b.title) || 'Error Noir') + '" loading="lazy"></div>' : '') + '<div>' + txt + '</div></div></div></section>';
  }).join('\n');

  // подвал: строка с примечанием и ссылкой
  const fu = safeUrl(c.footer.url);
  v['footer.note'] = plain(c.footer.note) || (fu && plain(c.footer.link_label))
    ? '<p class="fnote">' + rt(c.footer.note) + (fu && plain(c.footer.link_label) ? ' <a href="' + esc(fu) + '"' + ext(fu) + '>' + esc(plain(c.footer.link_label)) + '</a>' : '') + '</p>'
    : '';

  // о группе
  v['band.bg'] = '--bp:' + cssUrl(c.band.photo);
  v['band.text'] = paras(c.band.text);

  // концерты
  v['live.text'] = plain(c.live.text) ? '<p>' + rt(c.live.text) + '</p>' : '';
  v['live.bg'] = '--lp:' + cssUrl(c.live.photo);
  let lb = '';
  if (show.booking && plain(c.live.btn_book)) lb += '<a class="tk r" href="#contact">' + esc(plain(c.live.btn_book)) + '</a>';
  const kit = langUrl(safeUrl(c.live.presskit_url), lang) || safeUrl(c.live.presskit_file);
  if (kit && plain(c.live.presskit_label)) lb += '<a class="tk" href="' + esc(kit) + '" target="_blank" rel="noopener">' + esc(plain(c.live.presskit_label)) + '</a>';
  v['live.btns'] = lb;
  const day = (iso) => { const [, mo, da] = iso.split('-').map(Number); return da + ' ' + t.months[mo - 1]; };
  v['gigs'] = gigs.length
    ? gigs.slice(0, 12).map((g) => {
      const tk = safeUrl(g.tickets_url);
      const where = [g.city, g.venue].map(plain).filter(Boolean);
      const sub = [where.length > 1 ? where.slice(1).join(', ') : '', g.time, g.price, g.note].map(plain).filter(Boolean).join(' · ');
      // адрес — ссылкой на карту
      const adr = plain(g.address);
      const map = adr ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([plain(g.venue), adr, plain(g.city)].filter(Boolean).join(', ')) : '';
      const pp = safeUrl(g.poster);
      const alt = esc(['Error Noir', day(g.date), where.join(', ')].filter(Boolean).join(' · '));
      const anyP = gigs.slice(0, 12).some((x) => safeUrl(x.poster));
      return '<li' + (anyP ? ' class="hp"' : '') + '>' + (pp ? '<button type="button" class="gp" data-card="' + esc(pp) + '" aria-label="' + alt + '"><img src="' + esc(pp) + '" alt="' + alt + '" loading="lazy"></button>' : (anyP ? '<span class="gp0"></span>' : '')) + '<time>' + esc(day(g.date)) + '</time><span class="gw">' + esc(where[0] || '') + (sub ? '<i>' + esc(sub) + '</i>' : '') + (adr ? '<a class="gad" href="' + esc(map) + '" target="_blank" rel="noopener">' + esc(adr) + ' ↗</a>' : '') + '</span>' +
        (tk ? '<a class="gtk" href="' + esc(tk) + '"' + ext(tk) + '>' + esc(plain(g.tickets_label) || plain(c.live.tickets)) + '</a>' : '') + '</li>';
    }).join('')
    : [[c.live.empty_title, c.live.empty_text], [c.live.ask_title, c.live.ask_text]].filter((x) => plain(x[0]))
      .map((x) => '<li><time>' + esc(plain(c.live.tba)) + '</time>' + rt(x[0]) + (plain(x[1]) ? '<i>' + rt(x[1]) + '</i>' : '') + '</li>').join('');

  // афиши прошедших концертов: стена под блоком «На сцене»; сначала видно `show` штук, остальные — по кнопке
  const ph = c.past_head;
  let posters = on('past') ? c.past.filter((x) => safeUrl(x.img)) : [];
  // прошедшие концерты с афишей сами попадают на стену (если такой афиши там ещё нет)
  if (on('past')) {
    const have = new Set(posters.map((x) => safeUrl(x.img)));
    for (const g of gigsAll) {
      const pp = safeUrl(g.poster);
      if (!pp || g.date >= today || have.has(pp)) continue;
      const [y, m, d] = g.date.split('-');
      posters.push({ img: pp, date: d + '.' + m + '.' + y, title: plain(g.note), place: [g.venue, g.city].map(plain).filter(Boolean).join(', '), url: '' });
    }
  }
  // по дате: новые сверху; афиши без года — в конце, в порядке списка
  if (ph.sort !== 'manual') {
    const key = (d) => { const m = [...String(d || '').matchAll(/(\d{1,2})\.(\d{1,2})\.(\d{4})/g)].pop(); return m ? m[3] + m[2].padStart(2, '0') + m[1].padStart(2, '0') : ''; };
    posters = posters.map((x, i) => [x, key(x.date), i]).sort((a, b) => (b[1] && a[1] ? b[1].localeCompare(a[1]) : (b[1] ? 1 : 0) - (a[1] ? 1 : 0)) || a[2] - b[2]).map((x) => x[0]);
  }
  const first = Math.max(1, parseInt(plain(ph.show), 10) || 8);
  v['past'] = posters.length
    ? '<div class="in past"><div class="phead">' + (plain(ph.tag) ? '<p class="mono">' + rt(ph.tag) + '</p>' : '') +
      '<h3 class="h">' + rt(ph.title) + (plain(ph.accent) ? ' <em>' + rt(ph.accent) + '</em>' : '') + '</h3></div><div class="wall">' +
      posters.map((x, i) => {
        const src = esc(safeUrl(x.img)), u = safeUrl(x.url);
        const alt = esc([plain(x.title), plain(x.date), plain(x.place)].filter(Boolean).join(' · ') || 'Error Noir');
        const cap = (plain(x.date) ? '<time>' + esc(plain(x.date)) + '</time>' : '') + (plain(x.place) ? '<span>' + esc(plain(x.place)) + '</span>' : '') +
          (u ? '<a href="' + esc(u) + '"' + ext(u) + '>↗</a>' : '');
        return '<figure class="pst' + (i >= first ? ' more' : '') + '" style="--r:' + [-2.2, 1.6, -1, 2.4, -1.8, 0.8, 2, -2.6][i % 8] + 'deg">' +
          '<button type="button" data-card="' + src + '" aria-label="' + alt + '"><img src="' + src + '" alt="' + alt + '" loading="lazy"></button>' +
          (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</figure>';
      }).join('') + '</div>' +
      (posters.length > first && plain(ph.more) ? '<button type="button" class="tk wallmore" data-more="' + esc(plain(ph.more)) + '" data-less="' + esc(plain(ph.less) || '×') + '">' + esc(plain(ph.more)) + ' (' + posters.length + ')</button>' : '') + '</div>'
    : '';

  // мерч: колода карт
  v['merch.text'] = plain(c.merch.text) ? '<p>' + rt(c.merch.text) + '</p>' : '';
  const buy = safeUrl(c.merch.buy_url);
  v['merch.cta'] = buy
    ? '<div class="tix buy"><a class="tk r" href="' + esc(buy) + '"' + ext(buy) + '>' + esc(plain(c.merch.buy_label) || 'Buy') + '</a></div>'
    : (plain(c.merch.soon) ? '<span class="soon">' + esc(plain(c.merch.soon)) + '</span>' : '');
  const rots = [-2, 1.5, -1, 2, -1.5, 1];
  v['merch.dnav'] = cards.length > 2 ? '<div class="dnav"><button type="button" data-dir="-1" aria-label="' + esc(t.prev) + '"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" data-dir="1" aria-label="' + esc(t.next) + '"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>' : '';
  v['products'] = products.length ? '<div class="prods">' + (plain(c.merch.products_title) ? '<h3>' + rt(c.merch.products_title) + '</h3>' : '') + '<div class="pgrid">' + products.map((x) => {
    const u = safeUrl(x.url), ph = safeUrl(x.photo);
    return '<div class="pcard">' + (ph ? '<button type="button" class="ph" data-card="' + esc(ph) + '" style="background-image:' + cssUrl(ph) + ';cursor:zoom-in;width:100%;padding:0" aria-label="' + esc(plain(x.name)) + '"></button>' : '') + '<h4>' + rt(x.name) + '</h4>' +
      (plain(x.price) ? '<p class="pr">' + esc(plain(x.price)) + '</p>' : '') + (plain(x.text) ? '<p>' + rt(x.text) + '</p>' : '') +
      (x.sold === '1' ? '<span class="so">' + esc(plain(c.merch.sold_out)) + '</span>' : u ? '<a class="tk r" href="' + esc(u) + '"' + ext(u) + '>' + esc(plain(x.btn) || plain(c.merch.buy)) + '</a>' : '') + '</div>';
  }).join('') + '</div></div>' : '';
  v['cards'] = cards.map((x, i) => {
    const src = esc(safeUrl(x.img));
    return '<button type="button" data-card="' + src + '" style="--r:' + rots[i % 6] + 'deg"><img src="' + src + '" alt="' + esc(t.card_alt + (plain(x.name) ? ': ' + plain(x.name) : '')) + '"' + (i > 5 ? ' loading="lazy"' : '') + '>' +
      (plain(x.name) ? '<small>' + rt(x.name) + '</small>' : '') + '</button>';
  }).join('');
  v['merch.deck'] = cards.length ? '<div class="deck">' + v['cards'] + '</div>' : '';

  // контакты: прямые (у формы) и соцсети (у формы и в подвале)
  const k = c.contacts;
  const direct = [];
  const social = [];
  const L = (n, href, text, blank) => '<a href="' + esc(href) + '"' + (blank ? ' target="_blank" rel="noopener"' : '') + '>' + icon(n) + '<span>' + esc(text) + '</span></a>';
  const telHref = (x) => { const d = String(x || '').replace(/[^\d+]/g, ''); return d.length > 5 ? 'tel:' + d : ''; };
  if (plain(k.email)) direct.push(L('Email', 'mailto:' + plain(k.email), plain(k.email)));
  if (tgLink(k.telegram)) { const tv = plain(k.telegram); direct.push(L('Telegram', tgLink(k.telegram), /^\+?[\d\s()-]{8,}$/.test(tv) ? 'Telegram' : '@' + tv.replace(/^@|^https?:\/\/t\.me\//g, ''), true)); }
  if (waLink(k.whatsapp)) direct.push(L('WhatsApp', waLink(k.whatsapp), 'WhatsApp', true));
  if (telHref(k.phone)) direct.push(L('Phone', telHref(k.phone), plain(k.phone)));
  for (const x of c.contacts_extra || []) {
    const val = plain(x.value);
    if (!val) continue;
    const lab = plain(x.label);
    if (x.type === 'whatsapp') direct.push(L('WhatsApp', waLink(val), lab || 'WhatsApp', true));
    else if (x.type === 'phone' && telHref(val)) direct.push(L('Phone', telHref(val), lab ? lab + ' ' + val : val));
    else if (x.type === 'telegram') direct.push(L('Telegram', tgLink(val), lab || '@' + val.replace(/^@|^https?:\/\/t\.me\//g, ''), true));
    else if (x.type === 'email') direct.push(L('Email', 'mailto:' + val, lab ? lab + ': ' + val : val));
    else if (safeUrl(val)) direct.push(L('Link', safeUrl(val), lab || val.replace(/^https?:\/\//, '').replace(/\/$/, ''), true));
  }
  for (const [n, key] of [['Instagram', 'instagram'], ['YouTube', 'youtube'], ['Telegram', 'telegram_channel'], ['TikTok', 'tiktok'], ['Bandcamp', 'bandcamp'], ['Facebook', 'facebook']]) if (safeUrl(k[key])) social.push(L(n, safeUrl(k[key]), key === 'telegram_channel' ? t.tg_channel : n, true));
  // соцсети вверху: значки в шапке на компьютере, строка внизу выпадающего меню на телефоне
  const top = String(c.brand.header_social || '') === '1' ? social : [];
  v['header.social'] = top.length ? '<div class="hsoc">' + top.map((x) => x.replace('<span>', '<span hidden>').replace('<a ', '<a aria-label="' + esc((x.match(/<span>([^<]*)<\/span>/) || [])[1] || '') + '" ')).join('') + '</div>' : '';
  v['nav.social'] = top.length ? '<div class="nsoc">' + top.join('') + '</div>' : '';
  // у формы букинга — только прямая связь; соцсети — по желанию (настройка в админке)
  const bookLinks = String(c.booking.with_social || '') === '1' ? direct.concat(social) : direct;
  v['booking.direct'] = bookLinks.length ? '<div class="direct">' + (plain(c.booking.write_us) ? '<p>' + rt(c.booking.write_us) + '</p>' : '') + '<div class="links">' + bookLinks.join('') + '</div></div>' : '';
  v['footer.links'] = social.length ? '<div class="links">' + social.join('') + '</div>' : '';

  // разметка для поисковиков
  const sameAs = ['instagram', 'youtube', 'telegram_channel', 'tiktok', 'bandcamp', 'facebook'].map((x) => safeUrl(k[x])).filter(Boolean);
  const group = { '@type': 'MusicGroup', '@id': origin + '/#band', name: 'Error Noir', url: origin + (lang === 'ru' ? '/ru' : '/'), logo: origin + '/media/logo.webp', image: v['seo.image'].replace(/&amp;/g, '&'), description: plain(c.seo.desc), genre: ['Alternative rock', 'Psychedelic rock', 'Grunge', 'Trip hop'], sameAs };
  const events = (show.live ? gigs : []).slice(0, 10).map((g) => {
    const ev = { '@type': 'MusicEvent', name: 'Error Noir' + (plain(g.city) ? ' — ' + plain(g.city) : ''), startDate: g.date + (/^\d{2}:\d{2}$/.test(g.time) ? 'T' + g.time + ':00+04:00' : ''), eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', performer: { '@id': origin + '/#band' }, location: { '@type': 'Place', name: plain(g.venue || g.city), address: [plain(g.address), plain(g.city)].filter(Boolean).join(', ') } };
    if (/free|бесплат|свободн/i.test(plain(g.price))) ev.isAccessibleForFree = true;
    if (safeUrl(g.tickets_url)) ev.offers = { '@type': 'Offer', url: safeUrl(g.tickets_url), availability: 'https://schema.org/InStock' };
    return ev;
  });
  v['jsonld'] = JSON.stringify({ '@context': 'https://schema.org', '@graph': [group, ...events] }).replace(/</g, '\\u003c');

  const html = TEMPLATE
    .replace(/\{\{\{([\w.]+)\}\}\}/g, (_, x) => (v[x] != null ? v[x] : ''))
    .replace(/\{\{([\w.]+)\}\}/g, (_, x) => (v[x] != null ? v[x] : ''));
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': preview ? 'no-store' : 'no-cache' } });
}
