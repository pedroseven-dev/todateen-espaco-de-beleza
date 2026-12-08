const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
const hero = document.querySelector('.hero');
function addDepth(element, xName, yName, amount, unit, tilt = false) {
  const reset = () => {
    element.style.removeProperty(xName);
    element.style.removeProperty(yName);
  };
  element.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType === 'touch') return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    element.style.setProperty(xName, (tilt ? -y : x) * amount + unit);
    element.style.setProperty(yName, (tilt ? x : y) * amount + unit);
  });
  element.addEventListener('pointerleave', reset);
  motion.addEventListener('change', reset);
}
addDepth(hero, '--px', '--py', 34, 'px');
document.querySelectorAll('.tilt').forEach(card => addDepth(card, '--rx', '--ry', 12, 'deg', true));

const photos = [...document.querySelectorAll('[data-photo]')];
const dialog = document.querySelector('#foto');
const enlarged = document.querySelector('#foto-ampliada');
const publication = document.querySelector('#publicacao');
let index = 0;
let opener;
function showPhoto(next) {
  index = (next + photos.length) % photos.length;
  const link = photos[index];
  const image = link.querySelector('img');
  enlarged.src = image.src;
  enlarged.alt = image.alt;
  const localPhoto = link.hasAttribute('data-local-photo');
  enlarged.classList.toggle('photo-original-size', localPhoto);
  publication.hidden = localPhoto;
  if (!publication.hidden) publication.href = link.href;
  document.querySelector('#contador').textContent = 'Foto ' + (index + 1) + ' de ' + photos.length;
}
photos.forEach((photo, position) => photo.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
  event.preventDefault();
  opener = photo;
  showPhoto(position);
  dialog.showModal();
}));
document.querySelector('#anterior').addEventListener('click', () => showPhoto(index - 1));
document.querySelector('#seguinte').addEventListener('click', () => showPhoto(index + 1));
dialog.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showPhoto(index + (event.key === 'ArrowRight' ? 1 : -1));
});
dialog.addEventListener('close', () => opener?.focus());


// Animações de entrada ao rolar, independentes do efeito 3D.
(function initScrollReveal() {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (preference.matches || !('IntersectionObserver' in window)) return;
  const elements = document.querySelectorAll(
    '.intro, .section-head, .services .service, #agendar > div, #localizacao > div:not(.section-head)'
  );
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      observer.unobserve(el);
      if (preference.matches || typeof el.animate !== 'function' || el.contains(document.activeElement)) return;
      const cards = el.matches('.service');
      const order = cards ? Array.from(el.parentElement.children).indexOf(el) : 0;
      el.animate(
        [{opacity: 0, translate: '0 22px'}, {opacity: 1, translate: '0 0'}],
        {duration: 650, delay: Math.min(order, 3) * 95, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards'}
      );
    });
  }, {threshold: 0, rootMargin: '0px 0px -25px 0px'});
  elements.forEach(el => observer.observe(el));
  preference.addEventListener('change', () => {
    if (preference.matches) {
      observer.disconnect();
      elements.forEach(el => el.getAnimations?.().forEach(a => a.cancel()));
    }
  });
})();
