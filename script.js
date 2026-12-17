'use strict';
async function shareRaffle() {
 const status = document.getElementById('share-status');
 const url = window.location.href.split('#')[0].split('?')[0];
 const text = '🏆 ¡Ya están los ganadores de la rifa solidaria por Osvaldo Terán! Raspa los boletos y descubre quién ganó cada premio. ¡Gracias por ayudar!';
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
document.getElementById('share-button').addEventListener('click', shareRaffle);
document.getElementById('closing-share').addEventListener('click', shareRaffle);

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
 else { el.textContent = '¡ya tenemos ganadores!'; }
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


// Ganadores: boletos para raspar
(function scratchCards() {
 const cards = [...document.querySelectorAll('.win-card')];
 if (!cards.length) return;
 const KEY = 'rifa-ganadores-revelados';
 let seen = [];
 try { seen = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
 const save = () => { try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {} };
 const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
 const COLORS = ['#ffd42a', '#d52b1e', '#1239a0', '#ffffff', '#ffb3c1'];
 const allBtn = document.getElementById('reveal-all');

 function confetti(card) {
  if (reduced) return;
  const box = document.createElement('div');
  box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 28; i++) {
   const p = document.createElement('i');
   const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
   p.style.cssText = `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 40}px;--r:${Math.random() * 720 - 360}deg;background:${COLORS[i % COLORS.length]};animation-delay:${Math.random() * 80}ms`;
   box.appendChild(p);
  }
  card.querySelector('.win-result').appendChild(box);
  setTimeout(() => box.remove(), 1400);
 }
 function reveal(card, celebrate = true) {
  if (card.classList.contains('is-revealed')) return;
  card.classList.add('is-revealed');
  const id = card.dataset.prize;
  if (!seen.includes(id)) { seen.push(id); save(); }
  if (celebrate) confetti(card);
  if (cards.every(c => c.classList.contains('is-revealed'))) allBtn.hidden = true;
 }

 cards.forEach(card => {
  const result = card.querySelector('.win-result');
  if (seen.includes(card.dataset.prize)) { card.classList.add('is-revealed'); return; }
  const canvas = document.createElement('canvas');
  canvas.className = 'scratch';
  canvas.setAttribute('role', 'button');
  canvas.setAttribute('tabindex', '0');
  canvas.setAttribute('aria-label', `Raspar para ver quién ganó el premio ${card.dataset.prize}`);
  result.appendChild(canvas);
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  let w = 0, h = 0, dpr = 1, drawing = false, last = null, strokes = 0;

  function paint() {
   const r = result.getBoundingClientRect();
   dpr = Math.min(window.devicePixelRatio || 1, 2);
   w = r.width; h = r.height;
   canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
   ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
   ctx.globalCompositeOperation = 'source-over';
   const g = ctx.createLinearGradient(0, 0, w, h);
   g.addColorStop(0, '#c9a227'); g.addColorStop(.35, '#ffe680'); g.addColorStop(.5, '#fff6c2'); g.addColorStop(.65, '#ffd84d'); g.addColorStop(1, '#b8901c');
   ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
   ctx.fillStyle = '#ffffff40';
   for (let x = -h; x < w; x += 14) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.lineTo(x + h + 4, 0); ctx.lineTo(x + 4, h); ctx.fill(); }
   ctx.fillStyle = '#102e72';
   ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
   ctx.font = '700 22px Oswald, "Arial Narrow", sans-serif';
   ctx.fillText('✦ RASPA AQUÍ ✦', w / 2, h / 2 - 8);
   ctx.font = '700 12px "Nunito Sans", Arial, sans-serif';
   ctx.fillText('y descubre quién ganó', w / 2, h / 2 + 16);
  }
  function cleared() {
   const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
   let clear = 0, total = 0;
   for (let i = 3; i < data.length; i += 4 * 24) { total++; if (data[i] < 40) clear++; }
   return clear / total;
  }
  function pos(e) { const r = canvas.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }
  function scratch(p) {
   ctx.globalCompositeOperation = 'destination-out';
   ctx.lineWidth = 38; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
   ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x, p.y); ctx.stroke();
   last = p;
   if (++strokes % 6 === 0 && cleared() > .45) reveal(card);
  }
  canvas.addEventListener('pointerdown', e => { drawing = true; last = null; canvas.setPointerCapture(e.pointerId); card.classList.add('is-scratching'); scratch(pos(e)); });
  canvas.addEventListener('pointermove', e => { if (drawing) scratch(pos(e)); });
  const stop = () => { drawing = false; last = null; card.classList.remove('is-scratching'); if (!card.classList.contains('is-revealed') && cleared() > .3) reveal(card); };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
  canvas.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(card); } });
  paint();
  if (document.fonts) document.fonts.ready.then(() => { if (!card.classList.contains('is-revealed') && strokes === 0) paint(); });
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!card.classList.contains('is-revealed') && strokes === 0) paint(); }, 200); });
 });

 if (cards.some(c => !c.classList.contains('is-revealed'))) {
  allBtn.hidden = false;
  allBtn.addEventListener('click', () => cards.forEach((c, i) => setTimeout(() => reveal(c), i * 180)));
 }
})();
