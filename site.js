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

const bookingForm = document.querySelector('#agenda');
const phone = bookingForm.elements.telefone;
function validatePhone() {
  const number = phone.value.replace(/[\s().-]/g, '');
  const valid = /^(?:\+?55)?[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(number);
  phone.setCustomValidity(valid ? '' : 'Informe um telefone válido com DDD.');
}
phone.addEventListener('input', validatePhone);
const bookingStatus = document.querySelector('#agenda-status');
const bookingList = document.querySelector('#reservas-lista');
const bookingSection = document.querySelector('#reservas');
const dateInput = bookingForm.elements.data;
const timeInput = bookingForm.elements.horario;
const submitBooking = bookingForm.querySelector('[type=submit]');
const bookingKey = 'todateen-reservas-demo-v1';
const localDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
const localTime = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const displayDate = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', dateStyle: 'medium' });
const slots = ['09:00', '10:30', '13:00', '14:30', '16:00'];
let reservations = [];

function loadReservations() {
  const saved = JSON.parse(localStorage.getItem(bookingKey) || '[]');
  return Array.isArray(saved) ? saved : [];
}

function saveReservations(next) {
  try {
    localStorage.setItem(bookingKey, JSON.stringify(next));
    reservations = next;
    return true;
  } catch {
    bookingStatus.textContent = 'Este navegador não permitiu salvar a reserva de teste.';
    return false;
  }
}

function updateSlots() {
  const now = new Date();
  const today = localDate.format(now);
  dateInput.min = today;
  if (!dateInput.value) dateInput.value = today;
  const day = dateInput.value;
  const sunday = day && new Date(day + 'T12:00:00Z').getUTCDay() === 0;
  const available = day >= today && dateInput.validity.valid && !sunday
    ? slots.filter(time => (day !== today || time > localTime.format(now))
      && !reservations.some(item => item.day === day && item.time === time))
    : [];
  const selected = timeInput.value;
  const prompt = !day ? 'Escolha a data' : available.length ? 'Selecione' : 'Sem horários nesta data';
  timeInput.replaceChildren(new Option(prompt, ''), ...available.map(time => new Option(time, time)));
  timeInput.value = available.includes(selected) ? selected : '';
  timeInput.disabled = !available.length;
  submitBooking.disabled = !available.length;
}

function renderReservations() {
  bookingList.replaceChildren();
  bookingSection.hidden = !reservations.length;
  for (const item of reservations) {
    const line = document.createElement('li');
    const summary = item.service + ' · ' + displayDate.format(new Date(item.day + 'T12:00:00Z')) + ' às ' + item.time;
    line.textContent = item.cliente ? summary + ' · ' + item.cliente + ' · final ' + item.telefone.slice(-4) : summary;
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'pill outline';
    cancel.textContent = 'Cancelar';
    cancel.setAttribute('aria-label', 'Cancelar reserva de teste: ' + summary);
    cancel.addEventListener('click', () => {
      if (!saveReservations(reservations.filter(entry => entry.day !== item.day || entry.time !== item.time))) return;
      renderReservations();
      updateSlots();
      dateInput.focus();
      bookingStatus.textContent = 'Reserva de teste cancelada.';
    });
    line.append(cancel);
    bookingList.append(line);
  }
}

function refreshReservations() {
  try {
    reservations = loadReservations();
  } catch {
    bookingStatus.textContent = 'Não foi possível ler as reservas salvas neste navegador.';
  }
  renderReservations();
  updateSlots();
}

dateInput.addEventListener('change', () => {
  bookingStatus.textContent = '';
  updateSlots();
});
bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  validatePhone();
  refreshReservations();
  if (!timeInput.value || !bookingForm.reportValidity()) {
    bookingStatus.textContent = 'Selecione um horário disponível.';
    return;
  }
  const reservation = {
    day: dateInput.value, time: timeInput.value, service: bookingForm.elements.servico.value,
    cliente: bookingForm.elements.cliente.value.trim(), telefone: phone.value.replace(/\D/g, '')
  };
  if (!saveReservations([...reservations, reservation])) return;
  bookingForm.reset();
  renderReservations();
  updateSlots();
  bookingStatus.textContent = 'Reserva de teste confirmada para ' + displayDate.format(new Date(reservation.day + 'T12:00:00Z')) + ' às ' + reservation.time + '.';
});
window.addEventListener('storage', event => {
  if (event.key === bookingKey || event.key === null) refreshReservations();
});
window.addEventListener('focus', updateSlots);
window.setInterval(updateSlots, 15000);
refreshReservations();
