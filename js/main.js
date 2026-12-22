/* Page: moves between projects, opens details, and switches language and light. */
const IDS = ['home', 'optimizer', 'article', 'voice', 'buses', 'credit', 'contact'];
const UI = {
  en: {
    title: 'Angel Cerdán, machine learning',
    names: ['Home', 'Optimizer', 'Article', 'Voice', 'Buses', 'Credit', 'Contact'],
    next: 'Next: ',
    end: 'End',
    pause: 'Pause',
    resume: 'Resume',
    night: 'Night mode',
    day: 'Day mode',
    of: 'of',
    mail: 'Email',
    cv: 'CV, PDF',
    nav: 'Projects',
    lang: ['ES', 'es', 'Ver en español'],
    alt: [
      'The name Angel Cerdán made of thousands of grains',
      'Two machines lift grain out of a ship’s holds',
      'A port crane unloads containers from a ship',
      'A voice wave flowing towards one of fourteen groups',
      'Three buses follow a mountain route',
      'Two groups of points separated by a curved boundary',
      'A rippling surface of points',
    ],
  },
  es: {
    title: 'Angel Cerdán, Machine Learning',
    names: ['Inicio', 'Optimizador', 'Artículo', 'Voz', 'Buses', 'Crédito', 'Contacto'],
    next: 'Siguiente: ',
    end: 'Fin',
    pause: 'Pausar',
    resume: 'Reanudar',
    night: 'Modo noche',
    day: 'Modo día',
    of: 'de',
    mail: 'Correo',
    cv: 'CV en PDF',
    nav: 'Proyectos',
    lang: ['EN', 'en', 'View in English'],
    alt: [
      'El nombre Angel Cerdán formado por miles de puntos',
      'Dos máquinas sacan grano de las bodegas de un barco',
      'Una grúa de puerto descarga contenedores de un barco',
      'Una onda de voz que fluye hacia uno de catorce grupos',
      'Tres buses recorren una ruta entre montañas',
      'Dos grupos de puntos separados por una frontera curva',
      'Una superficie de puntos que ondula',
    ],
  },
};

const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)];
const saved = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};
const app = $('#app'),
  nav = $('nav'),
  pans = $$('.pan'),
  dets = $$('.det');

let lang = saved('lang') === 'es' ? 'es' : 'en';
let theme = saved('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day');
if (theme !== 'day' && theme !== 'night') theme = 'day';
let at = Math.max(0, IDS.indexOf(location.hash.slice(1)));

/* keep the English that is already in the page so it can be restored */
const EN = {};
$$('[data-t]').forEach((e) => {
  EN[e.dataset.t] = e.innerHTML;
});

IDS.forEach((id, i) => {
  const b = document.createElement('button');
  b.innerHTML = '<b></b><span><i></i></span>';
  b.onclick = () => go(i);
  nav.append(b);
});

const sand = new Arena(app, $('#sand'), { at, theme, onStep: (d) => go(at + d) });

function go(n) {
  n = Math.max(0, Math.min(IDS.length - 1, n));
  if (n === at) return;
  at = n;
  sand.go(n);
  try {
    history.replaceState(null, '', n ? '#' + IDS[n] : location.pathname + location.search);
  } catch {}
  render();
}

function detail(open = !sand.open) {
  if (open && !dets.some((d) => d.dataset.for === IDS[at])) return;
  sand.detail(open);
  render();
  setTimeout(() => {
    const b = $(open ? '.det.on h2' : '.pan.on [data-do=detail]');
    if (b) b.focus({ preventScroll: true });
  }, 60);
}

function translate() {
  const u = UI[lang];
  document.documentElement.lang = lang;
  document.title = u.title;
  $$('[data-t]').forEach((e) => {
    const v = lang === 'es' ? ES[e.dataset.t] : EN[e.dataset.t];
    if (v === undefined) return;
    e.innerHTML = Array.isArray(v) ? v.map((l) => `<span class="ln"><span>${l}</span></span>`).join('') : v;
  });
  $$('[data-cv]').forEach((a) => (a.href = `cv/Angel_Cerdan_CV_2027_${lang.toUpperCase()}.pdf`));
  dets.forEach((d) => d.setAttribute('aria-label', d.querySelector('h2').textContent));
  $$('[data-label]').forEach((e) => {
    e.setAttribute('aria-label', u[e.dataset.label]);
    if (e.dataset.label === 'cv') e.title = u.cv;
  });
  nav.setAttribute('aria-label', u.nav);
  const b = $('[data-do=lang]');
  b.textContent = u.lang[0];
  b.lang = u.lang[1];
  b.title = u.lang[2];
  b.setAttribute('aria-label', `${u.lang[0]}, ${u.lang[2]}`);
  sand.mk = null;
  sand.kick();
}

function render() {
  const u = UI[lang],
    last = at === IDS.length - 1;
  app.className = theme + (sand.open ? ' open' : '') + (at ? '' : ' first');
  pans.forEach((p, i) => p.classList.toggle('on', i === at && !sand.open));
  dets.forEach((d) => {
    const on = sand.open && d.dataset.for === IDS[at];
    if (on && !d.classList.contains('on')) d.scrollTop = 0;
    d.classList.toggle('on', on);
  });
  $$('[data-next]').forEach((b) => {
    b.textContent = last ? u.end : u.next + u.names[at + 1];
    b.disabled = last;
  });
  $('[data-do=pause]').textContent = sand.paused ? u.resume : u.pause;
  const lamp = $('[data-do=light]');
  lamp.title = theme === 'day' ? u.night : u.day;
  lamp.setAttribute('aria-label', lamp.title);
  $('#sand').setAttribute('aria-label', u.alt[at]);
  $('[role=status]').textContent = `${u.names[at]}, ${at + 1} ${u.of} ${IDS.length}`;
  [...nav.children].forEach((b, i) => {
    b.className = i === at ? 'now' : i < at ? 'past' : '';
    b.firstChild.textContent = u.names[i];
    b.setAttribute('aria-label', u.names[i]);
    if (i === at) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
  });
}

const actions = {
  next: () => go(at + 1),
  detail: () => detail(),
  pause: () => {
    sand.paused = !sand.paused;
    render();
  },
  light: () => {
    theme = theme === 'day' ? 'night' : 'day';
    save('theme', theme);
    sand.light(theme);
    render();
  },
  lang: () => {
    lang = lang === 'en' ? 'es' : 'en';
    save('lang', lang);
    translate();
    render();
  },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]');
  if (b) actions[b.dataset.do]();
});
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' && sand.open) return detail(false);
  const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!d || (sand.open && /Up|Down/.test(e.key))) return;
  e.preventDefault();
  const inNav = nav.contains(document.activeElement);
  go(at + d);
  if (inNav) nav.children[at].focus();
});
addEventListener('hashchange', () => go(Math.max(0, IDS.indexOf(location.hash.slice(1)))));

translate();
render();
