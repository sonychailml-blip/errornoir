# Собирает src/template.html из стилей утверждённого макета (вариант 06) и разметки с подстановками {{...}}.
# Запускать один раз при смене дизайна: python3 tools/build_tpl.py <папка с макетом gn>
import re, sys, pathlib

GN = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.')
ROOT = pathlib.Path(__file__).resolve().parent.parent

v6 = (GN / 'v6.py').read_text()
css = v6[v6.index("CSS = r'''") + 10:]
css = css[:css.index("'''")]
dup = [m.start() for m in re.finditer(r'/\* ===== крупнее шрифты', css)]
if len(dup) == 2:
    css = css[:dup[1]]  # второй экземпляр блока — повтор
common = (GN / 'common.py').read_text()
base = common[common.index("BASE = r'''") + 11:]
base = base[:base.index("'''")]
symbols = common[common.index("SYMBOLS = '''") + 13:]
symbols = symbols[:symbols.index("'''")]
js_common = common[common.index("JS_COMMON = r'''") + 16:]
js_common = js_common[:js_common.index("'''")]

CSS = base + css
CSS = CSS.replace('../fonts/', '/fonts/')
CSS = CSS.replace('url(../img/stage-wide.webp)', 'var(--pw)').replace('url(../img/stage-tall.webp)', 'var(--pt)')
CSS = CSS.replace('url(../img/band-door.webp)', 'var(--bp)')
CSS = CSS.replace('url(../img/band-street.webp)', 'var(--lp)').replace('url(../img/band-van.webp)', 'none')
CSS = CSS.replace('../img/', '/media/')

CSS += r'''
/* ===== сайт: дополнения к макету ===== */
[hidden]{display:none!important}
@media(max-width:900px){.burger{display:grid}}
.top .lang a{color:inherit;text-decoration:none;opacity:.7}.top .lang a.on{opacity:1;color:var(--paper-hi)}
.nav-more{position:relative}
.nav-more>button{background:none;border:0;color:#CDB89A;font:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:0}
.nav-more>button svg{width:14px;height:14px;stroke:currentColor;stroke-width:2;fill:none}
.nav-more .list{display:none;position:absolute;top:calc(100% + 14px);left:-14px;min-width:200px;background:rgba(18,14,13,.97);border:1px solid #3a2c28;padding:8px 14px;flex-direction:column}
.nav-more.open .list{display:flex}.nav-more .list a{padding:10px 0}
@media(max-width:900px){.top.open .nav .nav-more{display:contents}.top.open .nav .nav-more>button{display:none}.top.open .nav .nav-more .list{display:contents}}
.reel{text-decoration:none;color:inherit;cursor:pointer}
.reel video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}
.reel.on span{display:none}
.reel.has{border-style:solid;border-color:rgba(230,196,149,.18)}
.reel.has::before{opacity:.9;filter:none}
.reel small{z-index:1}
.feed a.more{display:inline-block;margin-top:8px;font:400 13px/1 var(--m);letter-spacing:.1em;text-transform:uppercase;color:var(--gold)}
.news .grid.solo{grid-template-columns:minmax(0,1fr)}
.screen.has{background:#000 var(--poster) center/cover}
.screen.has::after{content:"";position:absolute;inset:0;background:rgba(10,7,6,.45)}
.screen .yt{position:absolute;left:50%;top:50%;z-index:2;transform:translate(-50%,-50%);width:92px;height:92px;border-radius:50%;background:var(--red);display:grid;place-items:center;box-shadow:0 10px 40px rgba(0,0,0,.6)}
.screen .yt svg{width:34px;fill:var(--paper-hi);margin-left:5px}
.screen iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.gig li .gw{display:flex;flex-direction:column;gap:4px}
.gig li .gw i{grid-column:auto}
.gig a.gtk{font:400 12px/1 var(--m);letter-spacing:.1em;text-transform:uppercase;color:var(--paper-hi);background:var(--red);padding:9px 12px;text-decoration:none;white-space:nowrap}
@media(max-width:900px){.gig a.gtk{grid-column:2;justify-self:start}}
.merch .buy{margin-top:18px}
/* букинг */
.booking{padding-block:clamp(84px,9vw,128px);border-top:1px solid #2a201e}
@media(max-width:600px){.booking{padding-block:72px}}
.booking .in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(36px,6vw,90px);align-items:start}
.booking .mono{color:var(--gold)}
.booking p.lead{color:#E9D2AE;max-width:520px;margin-top:14px}
.direct{margin-top:30px}
.direct p{font:400 13px/1.4 var(--m);letter-spacing:.08em;text-transform:uppercase;color:var(--ash);margin-bottom:12px}
.links{display:flex;flex-wrap:wrap;gap:10px}
.links a{display:inline-flex;align-items:center;gap:9px;font:400 14px/1 var(--m);letter-spacing:.04em;color:var(--paper-hi);text-decoration:none;padding:12px 16px;border:1px solid rgba(230,196,149,.35);border-radius:999px}
.links a:hover{background:var(--paper-hi);color:var(--ink)}
.links svg{width:18px;height:18px;flex:none}
.bform{position:relative;background:var(--paper);color:var(--ink);padding:clamp(24px,3.6vw,40px);border:10px solid var(--red);box-shadow:0 30px 70px rgba(0,0,0,.6)}
.bform::before{content:"";position:absolute;inset:6px;border:1.5px solid var(--ink);pointer-events:none}
.bform label{display:block;margin-bottom:16px;font:400 13px/1.3 var(--m);letter-spacing:.06em;text-transform:uppercase;color:#5a4232}
.bform input,.bform textarea{display:block;width:100%;margin-top:8px;font:500 20px/1.35 var(--s);color:var(--ink);background:rgba(255,255,255,.45);border:0;border-bottom:1.5px solid var(--ink);padding:10px 4px;border-radius:0}
.bform textarea{min-height:110px;resize:vertical}
.bform input:focus,.bform textarea:focus{outline:2px solid var(--red);outline-offset:2px}
.bform .tk{border:0;cursor:pointer;margin-top:6px}
.bform .msg{margin-top:14px;font:500 18px/1.4 var(--s)}
.bform .msg.err{color:var(--red)}
.bform .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.foot .links{justify-content:center;margin:0 0 18px}
.foot .city{margin-bottom:8px}
@media(max-width:900px){.booking .in{grid-template-columns:minmax(0,1fr)}}
'''

BODY = r'''<main>
<section class="scene band" id="scene">
  <div class="photo" aria-hidden="true" style="{{hero.photo_style}}"><div class="blinds"></div></div>
  <header class="top band" id="top"><div class="in"><nav class="nav" aria-label="{{t.sections}}">{{nav}}</nav><span class="mono lang"><a href="/"{{lang.en}} hreflang="en">EN</a> / <a href="/ru"{{lang.ru}} hreflang="ru">RU</a></span><button class="burger" type="button" aria-label="{{t.menu}}" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M3 8h18M3 16h18"/></svg></button></div></header>
  <div class="in intro" id="about">
    <div class="ew"><div class="ecl"><div class="glow"></div><div class="rays"></div><div class="rays r2"></div><div class="moon"></div><img class="logo" src="/media/logo.webp" alt="Error Noir"></div></div>
    <div class="who">
      <p class="mono">{{hero.tag}}</p>
      <h1>{{hero.title}} <em>{{hero.accent}}</em></h1>
      <div class="tix">{{hero.btns}}</div>
      {{hero.play}}
    </div>
  </div>
</section>
{{stream}}
<section class="single band" id="music"{{vis.music}}><div class="in">
  <div class="rec" id="rec"><div class="disc"><div class="vin"><img src="{{single.label}}" alt=""></div><div class="shine"></div></div><div class="sleeve"><img src="{{single.cover}}" alt="{{single.cover_alt}}"></div><div class="arm" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="78" cy="12" r="9" fill="#2A2120" stroke="#E6C495" stroke-width="1"/><circle cx="78" cy="12" r="3" fill="#E3B14B"/><path d="M78 12 L70 70 L46 92" fill="none" stroke="#E6C495" stroke-width="2.2" stroke-linecap="round"/><rect x="38" y="86" width="14" height="9" rx="1.5" transform="rotate(-38 45 90)" fill="#E6C495"/></svg></div>{{single.recbtn}}</div>
  <div>
    <p class="mono">{{single.tag}}</p>
    <h2>{{single.title}}</h2>
    {{single.text}}
    {{single.facts}}
    <div class="tix">{{single.btns}}</div>
  </div>
</div></section>

<section class="news band" id="news"{{vis.news}}><div class="in">
  <h2 class="h">{{news_head.title}} <em>{{news_head.accent}}</em></h2>
  <div class="grid{{news.solo}}">
    <ol class="feed">{{news}}</ol>
    {{reels}}
  </div>
</div></section>

<section class="clip band" id="video"{{vis.video}}><div class="in">
  <div class="head"><h2 class="h">{{video.title}} <em>{{video.accent}}</em></h2>{{video.text}}</div>
  {{video.screen}}
</div></section>

<section class="band-s" id="band"{{vis.band}}><div class="bg" role="img" aria-label="{{t.band_alt}}" style="{{band.bg}}"></div><div class="band"><div class="in">
  <div><p class="mono">{{band.tag}}</p><h2 class="h" style="margin:12px 0 14px">{{band.title}} <em>{{band.accent}}</em></h2>{{band.text}}</div>
</div></div></section>

<section class="live band" id="live"{{vis.live}} style="{{live.bg}}"><div class="in">
  <div><h2 class="h">{{live.title}} <em>{{live.accent}}</em></h2>{{live.text}}<div class="tix">{{live.btns}}</div></div>
  <div class="gig"><svg class="cs" style="left:-17px;top:-17px"><use href="#st8"/></svg><svg class="cs" style="right:-17px;top:-17px"><use href="#st8"/></svg><svg class="cs" style="left:-17px;bottom:-17px"><use href="#st8"/></svg><svg class="cs" style="right:-17px;bottom:-17px"><use href="#st8"/></svg>
    <p class="mono">{{live.card_tag}}</p><b>{{live.card_title}}</b>
    <ol>{{gigs}}</ol>
  </div>
</div></section>

<section class="merch band" id="merch" data-deck{{vis.merch}}><div class="in">
  <div class="top2"><div><p class="mono" style="color:var(--gold)">{{merch.tag}}</p><h2 class="h">{{merch.title}} <em>{{merch.accent}}</em></h2>{{merch.text}}{{merch.cta}}</div>
  <div class="dnav"><button type="button" data-dir="-1" aria-label="{{t.prev}}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" data-dir="1" aria-label="{{t.next}}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div></div>
  <div class="deck">{{cards}}</div>
</div></section>

<section class="booking band" id="contact"{{vis.booking}}><div class="in">
  <div><p class="mono">{{booking.tag}}</p><h2 class="h" style="margin-top:12px">{{booking.title}} <em>{{booking.accent}}</em></h2><p class="lead">{{booking.text}}</p>{{booking.direct}}</div>
  <form class="bform" id="bform" novalidate data-done="{{attr.form_done}}" data-err-fill="{{attr.err_fill}}" data-err-send="{{attr.err_send}}">
    <label>{{booking.f_name}}<input name="name" autocomplete="name" maxlength="120" placeholder="{{attr.f_name_ph}}"></label>
    <label>{{booking.f_contact}}<input name="contact" maxlength="160" placeholder="{{attr.f_contact_ph}}"></label>
    <label>{{booking.f_msg}}<textarea name="message" maxlength="2000" placeholder="{{attr.f_msg_ph}}"></textarea></label>
    <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
    <button class="tk r" type="submit">{{booking.f_send}}</button>
    <p class="msg" role="status" aria-live="polite"></p>
  </form>
</div></section>
</main>
<footer class="foot band"><a href="#scene"><img src="/media/logo-sm.webp" alt="Error Noir"></a><nav>{{footer.nav}}</nav>{{footer.links}}<p class="city">{{contacts.city}}</p><p>© {{year}} {{footer.copy}}</p></footer>
<dialog class="lb" id="lb"><img id="lbi" alt=""><button type="button" aria-label="{{t.close}}" onclick="this.closest('dialog').close()">×</button></dialog>'''

JS = js_common + r'''
const sc=document.getElementById('scene'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!still){setInterval(()=>{sc.classList.add('err');setTimeout(()=>sc.classList.remove('err'),420);},9000);
const c=document.getElementById('cnt');if(c){let n=3;setInterval(()=>{n=n>1?n-1:3;c.textContent=n;},1000);}}
const tp=document.querySelector('.top'),bu=tp.querySelector('.burger');bu.addEventListener('click',()=>{const o=tp.classList.toggle('open');bu.setAttribute('aria-expanded',o);});tp.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>tp.classList.remove('open')));
document.querySelectorAll('.nav-more>button').forEach(b=>{b.addEventListener('click',e=>{e.stopPropagation();const o=b.parentNode.classList.toggle('open');b.setAttribute('aria-expanded',o);});});
document.addEventListener('click',()=>document.querySelectorAll('.nav-more.open').forEach(x=>x.classList.remove('open')));
// пластинка и фрагмент песни
const rec=document.getElementById('rec'),aud=document.getElementById('aud'),btns=[...document.querySelectorAll('[data-play]')];
if(rec){if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){rec.classList.add('out');io.disconnect();}}),{threshold:.4});io.observe(rec);}else rec.classList.add('out');}
if(aud){
const P='<path d="M7 4.5v15l13-7.5z"/>',Z='<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>';
const fmt=t=>isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'';
const ui=on=>{rec&&rec.classList.toggle('play',on);btns.forEach(b=>{b.classList.toggle('playing',on);b.setAttribute('aria-pressed',on);b.querySelector('.pi').innerHTML=on?Z:P;const l=b.querySelector('.lbl');if(l)l.textContent=on?b.dataset.on:b.dataset.off;});};
btns.forEach(b=>b.addEventListener('click',()=>{if(aud.paused){rec&&rec.classList.add('out');aud.play().catch(()=>ui(false));}else aud.pause();}));
aud.addEventListener('play',()=>ui(true));aud.addEventListener('pause',()=>ui(false));
aud.addEventListener('ended',()=>{aud.currentTime=0;ui(false);});
const tm=document.querySelector('.recbtn .tm');const dur=()=>fmt(aud.duration);
aud.addEventListener('loadedmetadata',()=>{if(tm)tm.textContent=dur();});
aud.addEventListener('timeupdate',()=>{if(tm)tm.textContent=fmt(aud.currentTime)+' / '+dur();});
}
// клип: YouTube открывается по нажатию прямо на странице
document.querySelectorAll('.screen[data-yt]').forEach(s=>s.addEventListener('click',()=>{if(s.querySelector('iframe'))return;const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+s.dataset.yt+'?autoplay=1&rel=0';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title=s.getAttribute('aria-label')||'Video';s.innerHTML='';s.appendChild(f);}));
// ролики со съёмок: загруженное видео играет прямо в карточке
document.querySelectorAll('.reel[data-src]').forEach(r=>r.addEventListener('click',()=>{let v=r.querySelector('video');if(!v){v=document.createElement('video');v.src=r.dataset.src;v.playsInline=true;v.controls=true;r.appendChild(v);r.classList.add('on');}v.paused?v.play():v.pause();}));
// заявка на букинг
const bf=document.getElementById('bform');
if(bf)bf.addEventListener('submit',e=>{e.preventDefault();const m=bf.querySelector('.msg'),d=Object.fromEntries(new FormData(bf));m.classList.remove('err');
if(!String(d.name||'').trim()||!String(d.contact||'').trim()){m.textContent=bf.dataset.errFill;m.classList.add('err');return;}
const b=bf.querySelector('button[type=submit]');b.disabled=true;d.lang=document.documentElement.lang;
fetch('/api/booking',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d)}).then(r=>{if(!r.ok)throw 0;bf.reset();m.textContent=bf.dataset.done;}).catch(()=>{m.textContent=bf.dataset.errSend;m.classList.add('err');}).finally(()=>{b.disabled=false;});});
'''

HTML = '''<!doctype html><html lang="{{t.lang}}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{{seo.title}}</title>
<meta name="description" content="{{seo.desc}}">
<link rel="canonical" href="{{t.url}}">
<link rel="alternate" hreflang="en" href="{{t.origin}}/"><link rel="alternate" hreflang="ru" href="{{t.origin}}/ru"><link rel="alternate" hreflang="x-default" href="{{t.origin}}/">
<meta property="og:type" content="website"><meta property="og:title" content="{{seo.title}}"><meta property="og:description" content="{{seo.desc}}"><meta property="og:url" content="{{t.url}}"><meta property="og:image" content="{{seo.image}}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#120E0D">
<link rel="icon" href="/media/logo-sm.webp" type="image/webp">
<link rel="preload" href="/fonts/ENW.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=IBM+Plex+Mono:wght@400;500&display=swap">
<script type="application/ld+json">{{{jsonld}}}</script>
<style>''' + CSS + '''</style></head><body>''' + symbols + BODY + '<script>{' + JS + '}</script></body></html>\n'

(ROOT / 'src' / 'template.html').write_text(HTML)
print('template.html', len(HTML))
