'use strict';
const PRICE = 2000;
const PHONE = '56944860633';
const quantity = document.getElementById('quantity');
const minus = document.getElementById('quantity-minus');
const plus = document.getElementById('quantity-plus');
const amount = document.getElementById('total-amount');
const error = document.getElementById('form-error');
const formatCLP = value => '$' + new Intl.NumberFormat('es-CL').format(value);
function validQuantity(value) { const number = Number(value); return value.trim() !== '' && Number.isInteger(number) && number >= 1 && number <= 1000; }
function updateQuantity() {
 const valid = validQuantity(quantity.value);
 const number = Number(quantity.value);
 amount.textContent = valid ? formatCLP(number * PRICE) : '—';
 minus.disabled = !valid || number <= 1;
 plus.disabled = !valid || number >= 1000;
 document.getElementById('quantity-plural').textContent = number === 1 ? '' : 's';
 document.getElementById('ticket-count').textContent = valid ? `${new Intl.NumberFormat('es-CL').format(number)} ${number === 1 ? 'número' : 'números'}` : '—';
 quantity.setCustomValidity(valid ? '' : 'Ingresa una cantidad entera entre 1 y 1.000.');
 if (valid) error.textContent = '';
 document.querySelectorAll('.quick-picks button').forEach(b => b.setAttribute('aria-pressed', String(valid && Number(b.dataset.qty) === number)));
}
quantity.addEventListener('input', updateQuantity);
quantity.addEventListener('change', updateQuantity);
minus.addEventListener('click', () => { if (validQuantity(quantity.value) && Number(quantity.value) > 1) { quantity.value = Number(quantity.value) - 1; updateQuantity(); } });
plus.addEventListener('click', () => { if (validQuantity(quantity.value) && Number(quantity.value) < 1000) { quantity.value = Number(quantity.value) + 1; updateQuantity(); } });
document.getElementById('participation-form').addEventListener('submit', event => {
 event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
 const number = Number(quantity.value);
 const name = document.getElementById('participant-name').value.trim();
 const preferred = document.getElementById('preferred-numbers').value.trim();
 const message = [
 `¡Hola! ${name ? 'Soy ' + name + '. ' : ''}Quiero apoyar la rifa a beneficio de la operación de Osvaldo Terán.`,
 `Me gustaría participar con ${number} ${number === 1 ? 'número' : 'números'} (${formatCLP(number * PRICE)} en total).`,
 preferred ? `Si están disponibles, prefiero estos números: ${preferred}.` : '',
 '¿Me confirman la disponibilidad y cómo puedo realizar el pago? ¡Muchas gracias!'
 ].filter(Boolean).join('\n\n');
 const link = document.createElement('a');
 link.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
 link.target = '_blank'; link.rel = 'noopener noreferrer';
 document.body.appendChild(link); link.click(); link.remove();
});
async function shareRaffle() {
 const status = document.getElementById('share-status');
 const url = window.location.href.split('#')[0].split('?')[0];
 const text = '💛 Apoyemos la operación de Osvaldo Terán. Rifa solidaria con 7 premios y números a $2.000. ¡Cada aporte cuenta!';
 try {
  if (navigator.share && /^https?:$/.test(location.protocol)) {
   await navigator.share({title: 'Rifa solidaria por Osvaldo Terán',text,url});
   status.textContent = '¡Gracias por compartir esta causa!';
  } else if (navigator.clipboard && window.isSecureContext && /^https?:$/.test(location.protocol)) {
   await navigator.clipboard.writeText(`${text}\n${url}`);
   status.textContent = 'Enlace copiado. ¡Gracias por compartir!';
  } else {
   const shareUrl = `https://wa.me/?text=${encodeURIComponent(text + (/^https?:$/.test(location.protocol) ? '\n' + url : '\nContacto: +56 9 4486 0633'))}`;
   window.open(shareUrl, '_blank', 'noopener,noreferrer');
   status.textContent = 'Comparte el mensaje desde WhatsApp.';
  }
 } catch (e) {
  if (e.name === 'AbortError') return;
  status.textContent = 'Puedes copiar el enlace de esta página y compartirlo.';
 }
}
document.querySelectorAll('.quick-picks button').forEach(b => b.addEventListener('click', () => { quantity.value = b.dataset.qty; updateQuantity(); }));
document.getElementById('share-button').addEventListener('click', shareRaffle);
document.getElementById('closing-share').addEventListener('click', shareRaffle);
updateQuantity();

// Aviso al descargar la rifa
const toast = document.getElementById('toast');
let toastTimer;
function showToast(text) {
 toast.textContent = text;
 toast.classList.add('show');
 clearTimeout(toastTimer);
 toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}
document.querySelectorAll('[data-download]').forEach(link => link.addEventListener('click', () => {
 showToast(link.href.endsWith('.pdf') ? '📄 Descargando la rifa… ¡Gracias por ayudar a venderla!' : '🖼️ Descargando la imagen… ¡Compártela en tus grupos!');
}));

// Cuenta regresiva al lanzamiento (16 de diciembre, nueva fecha)
(function countdown() {
 const el = document.getElementById('countdown');
 const launch = new Date(2026, 11, 16);
 const today = new Date(); today.setHours(0, 0, 0, 0);
 const days = Math.round((launch - today) / 86400000);
 if (days > 1) el.textContent = `lanzamiento · faltan ${days} días`;
 else if (days === 1) el.textContent = 'lanzamiento · ¡es mañana!';
 else if (days === 0) { el.textContent = '¡Hoy es el sorteo! · 21:00 hrs'; el.classList.add('is-live'); }
 else { el.textContent = 'sorteo realizado'; }
})();

// Aparición suave de las secciones
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
 const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
 }), {rootMargin: '0px 0px -8% 0px'});
 revealItems.forEach(item => observer.observe(item));
} else {
 revealItems.forEach(item => item.classList.add('in'));
}

// Portada: carrusel de premios con barrido de color
(function heroCarousel() {
 const scene = document.getElementById('hero-scene');
 const slides = [...scene.querySelectorAll('.slide')];
 const tabs = [...scene.querySelectorAll('.prize-rail button:not(.rail-toggle)')];
 const toggle = document.getElementById('rail-toggle');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 // [tiempo, cobertura]: inicio lento, centro rápido, final suave
 const COVER = [[0, 0], [.2, .022], [.34, .07], [.485, .158], [.546, .246], [.583, .55], [.62, .825], [.69, .9], [.85, .956], [1, 1]];
 let current = 0, busy = false, paused = reduced.matches, hover = false, visible = true, lastAction = 0;

 function setPaused(value) {
  paused = value;
  toggle.classList.toggle('is-paused', paused);
  toggle.setAttribute('aria-label', paused ? 'Reproducir los premios' : 'Pausar los premios');
 }
 function go(target, dir) {
  if (busy || target === current) return;
  const from = slides[current], to = slides[target];
  busy = true;
  tabs.forEach((tab, i) => i === target ? tab.setAttribute('aria-current', 'true') : tab.removeAttribute('aria-current'));
  document.getElementById('prize-count').textContent = 'Premio 0' + (target + 1);
  document.getElementById('prize-name').textContent = to.dataset.name;
  document.getElementById('prize-detail').textContent = to.dataset.detail;
  const finish = () => {
   from.classList.remove('is-active'); from.setAttribute('aria-hidden', 'true');
   to.classList.remove('is-next'); to.classList.add('is-active'); to.removeAttribute('aria-hidden');
   current = target; busy = false;
  };
  if (reduced.matches || !from.animate) return finish();
  to.classList.add('is-next');
  const width = scene.clientWidth, timing = {duration: 970, easing: 'linear'};
  const clip = c => dir > 0 ? `inset(0 ${c * 100}% 0 0)` : `inset(0 0 0 ${c * 100}%)`;
  const wipe = from.animate(COVER.map(([offset, c]) => ({offset, clipPath: clip(c), easing: 'ease-in-out'})), timing);
  from.querySelectorAll('.slide-word, .slide-product').forEach(el => el.animate(COVER.map(([offset, c]) => ({offset, transform: `translateX(${-dir * c * .14 * width}px)`})), timing));
  [['.slide-word', .4], ['.slide-product', .6]].forEach(([selector, factor]) => to.querySelector(selector).animate(
   [{transform: `translateX(${dir * factor * width}px)`}, {transform: 'none'}], {duration: 560, delay: 440, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)'}));
  wipe.onfinish = finish;
  wipe.oncancel = finish;
 }
 const step = dir => go((current + dir + slides.length) % slides.length, dir);
 const acted = () => { lastAction = Date.now(); };

 tabs.forEach((tab, i) => tab.addEventListener('click', () => { acted(); go(i, i > current ? 1 : -1); }));
 toggle.addEventListener('click', () => setPaused(!paused));
 scene.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { acted(); step(event.key === 'ArrowRight' ? 1 : -1); }
 });
 let start = null;
 scene.addEventListener('pointerdown', event => { start = event.target.closest('a, button') ? null : [event.clientX, event.clientY]; });
 window.addEventListener('pointerup', event => {
  if (!start) return;
  const dx = event.clientX - start[0], dy = event.clientY - start[1];
  start = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { acted(); step(dx < 0 ? 1 : -1); }
 });
 window.addEventListener('pointercancel', () => { start = null; });
 const ui = scene.querySelector('.prize-rail');
 ui.addEventListener('pointerenter', event => { hover = event.pointerType === 'mouse'; });
 ui.addEventListener('pointerleave', () => { hover = false; });
 if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, {threshold: .3}).observe(scene);
 setInterval(() => {
  if (!paused && !hover && visible && !document.hidden && !ui.contains(document.activeElement) && Date.now() - lastAction > 6000) step(1);
 }, 3800);
 setPaused(paused);
 // Entrada
 if (!reduced.matches && slides[0].animate) {
  [['.slide-word', 260], ['.slide-product', 120]].forEach(([selector, x]) => slides[0].querySelector(selector).animate([{transform: `translateX(${x}px)`}, {transform: 'none'}], {duration: 900, easing: 'cubic-bezier(.22,.8,.3,1)'}));
 }
})();

// La causa: la frase se ilumina palabra por palabra al bajar
(function causeWords() {
 const box = document.getElementById('cause-words');
 if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), nodes = [];
 while (walker.nextNode()) nodes.push(walker.currentNode);
 nodes.forEach(node => {
  const parts = document.createDocumentFragment();
  node.textContent.split(/(\s+)/).forEach(text => {
   if (!text.trim()) return parts.append(text);
   const span = document.createElement('span');
   span.className = 'w'; span.textContent = text; parts.append(span);
  });
  node.replaceWith(parts);
 });
 const words = [...box.querySelectorAll('.w')];
 let queued = false;
 function paint() {
  queued = false;
  const rect = box.getBoundingClientRect(), vh = window.innerHeight;
  const progress = (vh * .85 - rect.top) / (rect.height + vh * .3);
  words.forEach((word, i) => word.classList.toggle('lit', i / words.length < progress));
 }
 const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
 window.addEventListener('scroll', queue, {passive: true});
 window.addEventListener('resize', queue);
 paint();
})();

// Sorteo en vivo: misma hora y estado que la sala de espera (config.json de la previa)
(function liveDraw() {
 const section = document.getElementById('sorteo');
 if (!section) return;
 const CONFIG = 'https://previa-rifa-osvaldo-teran.vercel.app/config.json';
 let liveAt = Date.parse('2026-12-16T21:00:00-03:00');
 let hhmm = '21:00';
 let ended = false;
 const LIVE_WINDOW = 3 * 3600000; // tras 3 h sin aviso, se da por terminado
 const $ = sel => document.querySelector(sel);
 const units = {h: $('[data-unit="h"]'), m: $('[data-unit="m"]'), s: $('[data-unit="s"]')};
 const pad = n => String(n).padStart(2, '0');

 function flip(el, value) {
  if (el.textContent === value) return;
  el.textContent = value;
  el.classList.remove('is-flipping'); void el.offsetWidth; el.classList.add('is-flipping');
 }
 function setState(state) {
  if (section.dataset.state === state) return;
  section.dataset.state = state;
  document.body.dataset.live = state;
  const t = {
   countdown: ['Sorteo en vivo · Hoy', `Hoy a las ${hhmm} se sortean <em>los 7 premios.</em>`, 'Entrar a la sala de espera', 'Por Zoom · el link aparece ahí al comenzar', `<b>HOY ${hhmm} HRS</b> Sorteo en vivo por Zoom <span class="ann-cta">Entra a la sala de espera →</span>`],
   live: ['¡Comenzó el sorteo!', 'Estamos <em>en vivo.</em>', 'Entrar al sorteo en vivo', 'Por Zoom · conéctate ahora', '<b>EN VIVO AHORA</b> El sorteo ya comenzó <span class="ann-cta">Entrar al live →</span>'],
   ended: ['Sorteo finalizado', '¡Gracias por <em>ayudar a Osvaldo!</em>', 'Ver la página del sorteo', 'Gracias a cada persona que compró un número', '<b>SORTEO FINALIZADO</b> ¡Gracias por ayudar! <span class="ann-cta">Ver la página del sorteo →</span>']
  }[state];
  $('[data-live-eyebrow]').textContent = t[0];
  $('[data-live-title]').innerHTML = t[1];
  $('[data-live-cta] span').textContent = t[2];
  $('[data-live-note]').textContent = t[3];
  const ann = $('[data-live-text]');
  if (ann) ann.innerHTML = '<i class="live-dot" aria-hidden="true"></i>' + t[4];
  const mob = $('.mobile-live');
  if (mob) mob.lastChild.textContent = state === 'live' ? ' En vivo ahora' : state === 'ended' ? ' Ver sorteo' : ` Sorteo ${hhmm}`;
 }
 function tick() {
  const left = liveAt - Date.now();
  if (ended || left < -LIVE_WINDOW) return setState('ended');
  if (left <= 0) return setState('live');
  setState('countdown');
  const s = Math.floor(left / 1000);
  flip(units.h, pad(Math.floor(s / 3600)));
  flip(units.m, pad(Math.floor(s % 3600 / 60)));
  flip(units.s, pad(s % 60));
 }
 async function sync() {
  try {
   const res = await fetch(CONFIG + '?_=' + Date.now(), {cache: 'no-store'});
   const c = await res.json();
   const t = Date.parse(c.liveAt);
   if (!Number.isNaN(t) && t !== liveAt) {
    liveAt = t;
    hhmm = new Intl.DateTimeFormat('es-CL', {hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Santiago'}).format(new Date(t));
    section.dataset.state = ''; // fuerza a redibujar los textos con la nueva hora
    const badge = document.querySelector('.new-badge');
    if (badge) badge.textContent = `Hoy · ${hhmm} hrs`;
    const cd = document.getElementById('countdown');
    if (cd && cd.classList.contains('is-live')) cd.textContent = `¡Hoy es el sorteo! · ${hhmm} hrs`;
   }
   ended = !!c.ended;
   tick();
  } catch (e) { /* sin conexión: se usa la hora fija */ }
 }
 tick();
 setInterval(tick, 1000);
 sync();
 setInterval(sync, 60000);
})();
