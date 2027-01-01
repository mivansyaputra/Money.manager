'use strict';
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 1. Tab bar dengan label melebar
const LABEL = {home: 'Beranda', history: 'Riwayat', wallets: 'Dompet', stats: 'Statistik'};
document.querySelectorAll('nav [data-go]').forEach(b => b.insertAdjacentHTML('beforeend', `<span class="l">${LABEL[b.dataset.go]}</span>`));
['#sheet', '#toast'].forEach(s => document.querySelector(s).setAttribute('data-lenis-prevent', ''));
if (calm) return;
gsap.registerPlugin(ScrollTrigger);
// 4. Lenis
const lenis = new Lenis({autoRaf: true});
lenis.on('scroll', ScrollTrigger.update);
// 3. Efek sentuh (pengganti hover di layar sentuh)
const feel = els => Motion.press(els, el => {
  Motion.animate(el, {scale: .96}, {duration: .15});
  return () => Motion.animate(el, {scale: 1}, {type: 'spring', stiffness: 400, damping: 18});
});
let last = '', triggers = [];
const before = render;
render = () => {
  before();
  if (page === last) return;
  last = page;
  triggers.forEach(t => t.kill()); triggers = [];
  // 2. Judul muncul per kata
  document.querySelectorAll('#view h1, #view h2').forEach(h => {
    h.innerHTML = h.textContent.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');
    const tween = gsap.from(h.children, {opacity: 0, y: 14, stagger: .08, duration: .35, scrollTrigger: {trigger: h, start: 'top 92%', once: true}});
    if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
  });
  const cards = document.querySelectorAll('#view .card, #view .wc');
  if (cards.length) {
    Motion.animate(cards, {opacity: [0, 1], y: [18, 0]}, {duration: .3, delay: Motion.stagger(.05)});
    feel(cards);
  }
  ScrollTrigger.refresh();
};
})();
