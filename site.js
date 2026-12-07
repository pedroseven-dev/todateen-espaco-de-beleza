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
addDepth(hero, '--px', '--py', 20, 'px');
document.querySelectorAll('.tilt').forEach(card => addDepth(card, '--rx', '--ry', 12, 'deg', true));

const photos = [...document.querySelectorAll('[data-photo]')];
const dialog = document.querySelector('#foto');
const enlarged = document.querySelector('#foto-ampliada');
let index = 0;
let opener;
function showPhoto(next) {
  index = (next + photos.length) % photos.length;
  const link = photos[index];
  const image = link.querySelector('img');
  enlarged.src = image.src;
  enlarged.alt = image.alt;
  document.querySelector('#publicacao').href = link.href;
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
