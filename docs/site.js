const $ = (selector) => document.querySelector(selector);
const menu = $('#menu');
const links = $('#links');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open', open);
}
menu.addEventListener('click', () => {
  setMenu(!links.classList.contains('open'));
  if (links.classList.contains('open')) links.querySelector('a').focus();
});
document.addEventListener('click', (e) => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', (e) => {
  if (!links.contains(e.target) && e.target !== menu) setMenu(false);
});

// Play once, then leave the full example readable.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sample = $('.sample');
const replay = $('.replay');
const frames = [...sample.querySelectorAll('.thread div, .booking')];
let timer;
function stopDemo() {
  clearTimeout(timer);
  sample.classList.remove('playing');
  replay.hidden = reduced.matches;
  replay.lastChild.textContent = 'Replay text demo';
}
function playDemo(start = 0) {
  if (reduced.matches) return;
  frames.forEach((frame, index) => {
    frame.style.setProperty('--wait', Math.max(0, index - start) * 740 + 'ms');
  });
  sample.classList.add('playing');
  replay.hidden = false;
  replay.lastChild.textContent = 'Show full conversation';
  timer = setTimeout(stopDemo, (frames.length - start) * 740);
}
replay.addEventListener('click', () => {
  if (sample.classList.contains('playing')) stopDemo();
  else playDemo();
});
reduced.addEventListener('change', stopDemo);
if ('IntersectionObserver' in window && !reduced.matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (entry.target === sample) playDemo(2);
        else if (entry.target.matches('.steps')) {
          entry.target.classList.add('in-view');
          driveTrail();
        } else {
          fileNotes();
        }
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.35 },
  );
  observer.observe(sample);
  observer.observe($('.steps'));
  observer.observe($('.office'));
}

// Follow the actual SVG curve so the little truck stays on the line at any width.
function driveTrail() {
  const path = $('.trail path');
  if (!path.getBoundingClientRect().width) return;
  const truck = $('.trail image');
  const length = path.getTotalLength();
  const start = performance.now();
  function frame(now) {
    if (reduced.matches) return;
    const t = Math.min(1, Math.max(0, (now - start) / 3700));
    const distance = length * (0.03 + (0.87 * (1 - Math.cos(t * Math.PI))) / 2);
    const { x, y } = path.getPointAtLength(distance);
    const next = path.getPointAtLength(distance + 1);
    const angle = (Math.atan2(next.y - y, next.x - x) * 180) / Math.PI;
    truck.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + angle + ')');
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Each paper slip briefly points to its matching field note.
function fileNotes() {
  if (reduced.matches || !Element.prototype.animate) return;
  const updates = document.querySelectorAll('.updates span');
  document.querySelectorAll('.paper').forEach((paper, i) => {
    const delay = i * 800;
    paper.animate([{}, { translate: '12% 0', rotate: '4deg', offset: 0.45 }, {}], {
      duration: 800,
      delay,
      easing: 'ease-in-out',
    });
    updates[i].animate([{}, { background: '#e3f0ce', scale: 1.04 }, {}], {
      duration: 850,
      delay: delay + 220,
      easing: 'ease-in-out',
    });
  });
}

// Local, fictional route. No bookings or texts leave the page.
const stops = [
  {
    time: '7:30',
    address: '204 Alder Ct',
    job: 'Weekly mow + edge',
    note: 'Back gate is on the left. Pull it shut when you leave.',
    x: 60,
    y: 300,
  },
  {
    time: '8:15',
    address: '77 Maple Row',
    job: 'Weekly mow',
    note: 'Mow the front and the strip along the sidewalk.',
    x: 225,
    y: 300,
  },
  {
    time: '9:05',
    address: '921 Birchwood Dr',
    job: 'Biweekly mow + trim',
    note: 'Gate code 4821. Watch for the dog out back.',
    x: 300,
    y: 170,
  },
  {
    time: '10:00',
    address: '18 Fox Hollow Ln',
    job: 'Weekly mow',
    note: 'Skip the back yard if it’s wet. It holds water by the fence.',
    x: 405,
    y: 100,
  },
  {
    time: '10:50',
    address: '418 Cedar Ln',
    job: 'First visit · Marcus',
    note: 'New weekly mow. Marcus asked for Thursdays.',
    x: 540,
    y: 250,
  },
];
const weekdays = ['Thursday', 'Friday', 'Saturday', 'Sunday'];
const street = $('.street');
const delay = $('.delay');
const options = $('.delay-options');
const finish = $('.finish');
const truck = $('.route-truck');
// The leg at each index runs from that stop to the next one.
const legs = ['H225', 'H284Q300 300 300 284V170', 'V116Q300 100 316 100H405', 'H524Q540 100 540 116V250'];
let completed = 2;
let moved = 0;
let first = 0;
let driving = 0;

function selectStop(index) {
  const stop = stops[index];
  $('.yard strong').textContent = stop.address;
  $('.yard div span').textContent = stop.note;
  document.querySelectorAll('[data-stop]').forEach((button) => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.stop) === index));
  });
}
function cancelDrive() {
  cancelAnimationFrame(driving);
  truck.hidden = true;
}
function driveToNext(index) {
  if (reduced.matches || !legs[index]) return;
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M' + stops[index].x + ' ' + stops[index].y + legs[index]);
  const len = path.getTotalLength();
  const start = performance.now();
  function tick(now) {
    const t = Math.max(0, (now - start) / 1050);
    if (t >= 1 || reduced.matches) {
      truck.hidden = true;
      return;
    }
    const d = ((1 - Math.cos(t * Math.PI)) * len) / 2;
    const pos = path.getPointAtLength(d);
    const ahead = path.getPointAtLength(d + 1);
    truck.hidden = false;
    truck.style.left = pos.x / 6 + '%';
    truck.style.top = pos.y / 4 + '%';
    truck.style.transform =
      'translate(-50%,-50%) rotate(' + Math.atan2(ahead.y - pos.y, ahead.x - pos.x) + 'rad)';
    truck.style.opacity = Math.min(1, t * 6, (1 - t) * 6);
    driving = requestAnimationFrame(tick);
  }
  driving = requestAnimationFrame(tick);
}

function renderRoute() {
  cancelDrive();
  const remaining = stops.length - completed;
  const total = stops.length - first;
  const day = weekdays[moved];
  $('#date').textContent = day + ', July ' + (16 + moved);
  $('#progress').textContent =
    total === 1
      ? completed - first + ' of 1 done'
      : remaining
        ? completed - first + ' of ' + total + ' stops done'
        : 'All ' + total + ' stops done!';
  $('.route-meter i').style.width = ((completed - first) * 100) / total + '%';
  $('.delay span').textContent = moved ? 'Undo delay' : 'Rain delay';
  delay.hidden = !remaining && !moved;
  $('.delay-options strong').textContent =
    remaining === 1 ? 'Move the last yard?' : 'Move the ' + remaining + ' remaining stops?';
  $('.rain-text').hidden = !moved;
  $('.rain-text span').textContent =
    'Hey Marcus, we got rained out today. We’ll be by ' + day + ' instead. See you then!';
  $('.finish span').textContent = remaining ? 'Finish ' + stops[completed].address : 'Run the route again';
  $('.finish use').setAttribute('href', remaining ? '#check' : '#restart');
  $('.reset').hidden = !remaining || (!moved && completed === 2);
  $('.demo').classList.toggle('all-done', !remaining);
  $('#line').setAttribute('d', 'M' + stops[first].x + ' ' + stops[first].y + legs.slice(first).join(''));
  street.querySelectorAll('.point').forEach((pin) => pin.remove());
  $('#stops').replaceChildren();
  stops.forEach((stop, index) => {
    if (index < first) return;
    const done = index < completed;
    const number = index - first + 1;
    const status = done ? 'Done' : index === completed ? 'Next' : index === 4 ? 'New' : '';
    const row = document.createElement('button');
    row.className = 'stop';
    row.innerHTML = `<time>${stop.time}</time><b class="${done ? 'done' : ''}">${number}</b>
      <span><strong>${stop.address}</strong>${stop.job}</span><small>${status}</small>`;
    const pin = document.createElement('button');
    pin.className = 'point';
    pin.style.left = stop.x / 6 + '%';
    pin.style.top = stop.y / 4 + '%';
    pin.textContent = done ? '✓' : number;
    pin.setAttribute('aria-label', 'Map stop ' + number + ', ' + stop.address + (done ? ', done' : ''));
    for (const button of [row, pin]) {
      button.dataset.stop = index;
      button.addEventListener('click', () => selectStop(index));
    }
    $('#stops').append(row);
    street.append(pin);
  });
  selectStop(Math.min(completed, stops.length - 1));
}
function toggleOptions(open) {
  options.hidden = !open;
  street.classList.toggle('raining', open);
  finish.disabled = open;
  delay.setAttribute('aria-expanded', String(open));
  if (open) options.querySelector('button').focus();
  else delay.focus({ preventScroll: true });
}
delay.addEventListener('click', () => {
  if (moved) {
    completed = first;
    first = moved = 0;
    renderRoute();
  } else toggleOptions(options.hidden);
});
options.addEventListener('click', (event) => {
  const button = event.target.closest('[data-days]');
  if (!button) return;
  if (Number(button.dataset.days)) {
    first = completed;
    moved = Number(button.dataset.days);
    renderRoute();
  }
  toggleOptions(false);
});
$('.workspace').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !options.hidden) toggleOptions(false);
});
function resetRoute() {
  toggleOptions(false);
  completed = 2;
  first = moved = 0;
  renderRoute();
  finish.focus({ preventScroll: true });
}
$('.reset').addEventListener('click', resetRoute);
finish.addEventListener('click', () => {
  if (completed === stops.length) return resetRoute();
  completed++;
  renderRoute();
  driveToNext(completed - 1);
});
renderRoute();
let crews = 1;
const [minus, plus] = document.querySelectorAll('.counter button');
const money = (amount) => '$' + amount.toLocaleString('en-US');
function updatePrices(delta) {
  crews = Math.max(1, crews + delta);
  minus.disabled = crews === 1;
  $('.counter output').textContent = crews + (crews === 1 ? ' crew' : ' crews');
  document.querySelectorAll('.rates article').forEach((card, index) => {
    const rate = [500, 250][index] * crews;
    card.querySelector('strong').textContent = money(rate);
    card.querySelector('.winter b').textContent = money(rate / 2) + ' / mo';
  });
}
minus.addEventListener('click', () => updatePrices(-1));
plus.addEventListener('click', () => updatePrices(1));

const copy = $('.copy');
copy.hidden = !navigator.clipboard?.writeText;
copy.addEventListener('click', async () => {
  const status = $('.copy-status');
  try {
    await navigator.clipboard.writeText($('.address span').textContent);
    status.textContent = 'Email address copied.';
  } catch {
    status.textContent = 'Select the address above to copy it.';
  }
});

// The deck and the cut edge share one position, even during a resize.
const lawn = $('.cut');
let pass;
function mow() {
  cancelAnimationFrame(pass);
  lawn.classList.remove('cutting');
  if (reduced.matches) {
    const cut = lawn.style.getPropertyValue('--across') === '100%';
    lawn.style.setProperty('--across', cut ? '0%' : '100%');
    return;
  }
  const start = performance.now();
  const duration = Math.min(4700, Math.max(2200, lawn.clientWidth * 3.6));
  lawn.classList.add('cutting');
  function frame(now) {
    const t = reduced.matches ? 1 : Math.max(0, Math.min(1, (now - start) / duration));
    lawn.style.setProperty('--across', t * 100 + '%');
    if (t < 1) pass = requestAnimationFrame(frame);
    else lawn.classList.remove('cutting');
  }
  pass = requestAnimationFrame(frame);
}
if ('IntersectionObserver' in window && !reduced.matches) {
  const onLawn = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;
      onLawn.disconnect();
      if (!lawn.style.getPropertyValue('--across') && !reduced.matches) mow();
    },
    { threshold: 0.62 },
  );
  onLawn.observe(lawn);
}
lawn.addEventListener('click', mow);
