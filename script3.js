const KEY = 'school74-bvi';
const DEF = { on: false, fs: 2, scheme: 'bw', font: 'sans', ls: 0, img: 1 };
const root = document.documentElement;
const openBtn = document.getElementById('bviOpen');
const panel = document.getElementById('bviPanel');
let st = { ...DEF };
try { Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}

let panelOpen = false; // состояние панели, не сохраняется

function applyBvi() {
  [...root.classList].filter(c => c.startsWith('bvi')).forEach(c => root.classList.remove(c));
  if (st.on) {
    root.classList.add('bvi', 'bvi-fs-' + st.fs, 'bvi-sc-' + st.scheme, 'bvi-font-' + st.font, 'bvi-ls-' + st.ls);
    if (!st.img) root.classList.add('bvi-noimg');
  }
  panel.hidden = !panelOpen;                       // панель видна только по клику
  openBtn.setAttribute('aria-expanded', String(panelOpen));
  openBtn.setAttribute('aria-pressed', String(st.on));
  openBtn.textContent = st.on ? 'Обычная версия' : 'Версия для слабовидящих';
  panel.querySelectorAll('[data-k]').forEach(b =>
    b.setAttribute('aria-pressed', String(String(st[b.dataset.k]) === b.dataset.v)));
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
}

openBtn.addEventListener('click', () => {
  st.on = !st.on;
  panelOpen = st.on;   // панель открывается только этим кликом
  applyBvi();
});

panel.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-reset')) { st = { ...DEF, on: true }; }
  else if (b.dataset.k) { st[b.dataset.k] = ['fs', 'ls', 'img'].includes(b.dataset.k) ? Number(b.dataset.v) : b.dataset.v; }
  applyBvi();
});

applyBvi(); // при загрузке панель закрыта, даже если режим сохранён

// ===== Расписание звонков: поменяйте время на настоящее =====
const LESSONS = [
  ['08:30', '09:15'], ['09:30', '10:15'], ['10:30', '11:15'], ['11:30', '12:15'],
  ['12:30', '13:15'], ['13:25', '14:10'], ['14:20', '15:05']
];
const toSec = t => { const [h, m] = t.split(':').map(Number); return h * 3600 + m * 60; };
const pad = n => String(n).padStart(2, '0');
const fmt = s => (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60);

const clock = document.getElementById('bellsClock');
const info = document.getElementById('bellsInfo');
const count = document.getElementById('bellsCount');

function tick() {
  const d = new Date();
  const now = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
  clock.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  if (d.getDay() === 0) { info.textContent = 'Сегодня выходной'; count.textContent = ''; return; }
  let text = 'Уроки на сегодня закончились', left = '';
  if (now < toSec(LESSONS[0][0])) {
    text = 'Уроки начнутся в ' + LESSONS[0][0];
    left = 'до звонка ' + fmt(toSec(LESSONS[0][0]) - now);
  } else {
    for (let i = 0; i < LESSONS.length; i++) {
      const a = toSec(LESSONS[i][0]), b = toSec(LESSONS[i][1]);
      if (now >= a && now < b) { text = 'Идёт ' + (i + 1) + '-й урок'; left = 'до перемены ' + fmt(b - now); break; }
      if (LESSONS[i + 1] && now >= b && now < toSec(LESSONS[i + 1][0])) {
        text = 'Перемена'; left = 'до ' + (i + 2) + '-го урока ' + fmt(toSec(LESSONS[i + 1][0]) - now); break;
      }
    }
  }
  info.textContent = text; count.textContent = left;
}
tick(); setInterval(tick, 1000);

// ===== Меню на телефоне =====
const burger = document.getElementById('burgerBtn');
const nav = document.getElementById('topNav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});

// ===== Раскрывающиеся разделы: открыт один, остальные закрываются =====
const parents = [...document.querySelectorAll('.mp')];
parents.forEach(btn => btn.addEventListener('click', () => {
  const willOpen = btn.getAttribute('aria-expanded') !== 'true';
  parents.forEach(b => {
    b.setAttribute('aria-expanded', 'false');
    document.getElementById(b.getAttribute('aria-controls')).hidden = true;
  });
  if (willOpen) {
    btn.setAttribute('aria-expanded', 'true');
    document.getElementById(btn.getAttribute('aria-controls')).hidden = false;
  }
}));

// ===== Крупный шрифт и контраст (запоминается) =====
const vb = document.getElementById('visionBtn');
function setBig(on) {
  document.body.classList.toggle('big', on);
  vb.setAttribute('aria-pressed', String(on));
  try { localStorage.setItem('school72-big', on ? '1' : '0'); } catch (e) {}
}
let saved = false;
try { saved = localStorage.getItem('school72-big') === '1'; } catch (e) {}
setBig(saved);
vb.addEventListener('click', () => setBig(!document.body.classList.contains('big')));

// ===== Длинные новости: «Читать дальше» =====
document.querySelectorAll('.news .body').forEach(body => {
  if (body.textContent.length < 700) return;
  body.classList.add('clip');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'more'; btn.textContent = 'Читать дальше';
  btn.setAttribute('aria-expanded', 'false');
  btn.addEventListener('click', () => {
    const open = body.classList.toggle('clip') === false;
    btn.textContent = open ? 'Свернуть' : 'Читать дальше';
    btn.setAttribute('aria-expanded', String(open));
  });
  body.after(btn);
});

// ===== Картинка не нашлась: показываем подпись вместо пустого места =====
document.querySelectorAll('.body img').forEach(img => {
  const bad = () => img.classList.add('broken');
  img.addEventListener('error', bad);
  if (img.complete && img.naturalWidth === 0) bad();
});

// ===== Кнопка «Наверх» и пустой поиск =====
const up = document.getElementById('upBtn');
addEventListener('scroll', () => { up.hidden = scrollY < 600; }, { passive: true });
up.addEventListener('click', () => scrollTo({ top: 0 }));
document.querySelector('.search').addEventListener('submit', e => {
  if (!e.target.q.value.trim()) e.preventDefault();
});

