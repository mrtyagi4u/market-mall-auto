import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  SHOP_HOURS, HOURS_ROWS, STAT_HOLIDAYS, SERVICES, CONDITIONS, CHIP_SYMPTOMS, ZONES, INSPECTION, TRACKER_MSGS, PHONE, PHONE_PRETTY, TC_RECALLS, icon,
} from './data.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(`mma:${k}`)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(`mma:${k}`, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};
const svcName = (id) => SERVICES.find((s) => s.id === id)?.name ?? 'Diagnostics';

$$('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); el.classList.add('ico'); });

// ---------- Saskatoon time helpers (America/Regina, UTC-6 year-round) ----------
function skNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Regina', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short',
  }).formatToParts(new Date()).map((p) => [p.type, p.value]));
  const iso = `${parts.year}-${parts.month}-${parts.day}`;
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  return { iso, dow, mins: +parts.hour * 60 + +parts.minute };
}
const fmtMins = (m) => {
  const h = Math.floor(m / 60); const mm = m % 60;
  return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')}${h < 12 ? 'a' : 'p'}`;
};
const addDaysISO = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const dowOf = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();

// ---------- smooth scroll + reveals ----------
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToEl = (target, offset = -76) => {
  if (lenis) lenis.scrollTo(target, { offset, duration: 0.9 });
  else if (target === 0) window.scrollTo(0, 0);
  else window.scrollTo(0, window.scrollY + target.getBoundingClientRect().top + offset);
};
const menuBtn = $('#menuBtn');
const primaryNav = $('#primaryNav');
function setMenu(open) {
  primaryNav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
}
menuBtn.addEventListener('click', () => setMenu(!primaryNav.classList.contains('open')));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && primaryNav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.closest('#primaryNav')) setMenu(false);
  const href = a.getAttribute('href');
  const target = href === '#top' ? 0 : $(href);
  if (target === null) return;
  e.preventDefault();
  if (a.dataset.svc) openBooking(a.dataset.svc, a.dataset.notes);
  scrollToEl(target);
  if (target !== 0) {
    const focusable = target.matches('section') ? $('h2', target) : target;
    if (focusable) { focusable.setAttribute('tabindex', '-1'); focusable.focus({ preventScroll: true }); }
  }
});

if (reduced) document.documentElement.classList.add('reduced');
else {
  gsap.to('.hero .reveal', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, delay: 0.2 });
  $$('.section-head').forEach((el) => {
    gsap.from(el.children, { opacity: 0, y: 24, duration: 0.7, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
}

// ---------- 3D car ----------
const stage = $('#carStage');
let car = null;
const showZone = (key) => {
  const z = ZONES[key];
  $('#zoneTitle').textContent = z.title;
  $('#zoneBody').textContent = z.body;
  $('#zoneChips').innerHTML = z.chips.map((c) => `<button class="chip" type="button">${esc(c)}</button>`).join('');
  $$('#zoneChips .chip').forEach((b) => b.addEventListener('click', () => {
    $$('.chip', chipWrap).forEach((x) => x.setAttribute('aria-pressed', 'false'));
    $('#symptomInput').value = b.textContent;
    $('#zonePanel').hidden = true; car?.resume();
    runTriage({ scroll: false });
    scrollToEl($('#decoder'));
  }));
  $('#zoneBook').dataset.svc = z.svc;
  $('#zonePanel').hidden = false;
};
$('#zoneClose').addEventListener('click', () => { $('#zonePanel').hidden = true; car?.resume(); });

const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (webgl) {
  import('./car.js').then(({ initCar }) => {
    car = initCar({
      canvas: $('#carCanvas'), stage, hotspotLayer: $('#hotspots'), onZone: showZone,
      onReady: () => { $('#carLoader')?.classList.add('done'); },
    });
  });
} else {
  $('#carLoader').textContent = 'The 3D view needs WebGL. Use the symptom check below.';
}

// ---------- Symptom triage: one panel, two states ----------
const chipWrap = $('#symptomChips');
chipWrap.innerHTML = CHIP_SYMPTOMS.map((c) => `<button type="button" class="chip" aria-pressed="false">${esc(c)}</button>`).join('');
chipWrap.addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return;
  b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
  $('#triageError').hidden = true;
});
$('#triageForm').addEventListener('submit', (e) => { e.preventDefault(); runTriage(); });
$('#symptomInput').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); runTriage(); } });
$('#symptomInput').addEventListener('input', () => { $('#triageError').hidden = true; });
$('#triageEdit').addEventListener('click', () => {
  showTriageState('form');
  $('#symptomInput').focus({ preventScroll: true });
  keepPanelInView();
});

function triage(text) {
  const q = ` ${text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ')} `;
  const scored = CONDITIONS.map((c) => {
    let s = 0;
    for (const k of c.kw) if (q.includes(k)) s += k.includes(' ') ? 2.2 : 1;
    return { ...c, s };
  }).filter((c) => c.s > 0).sort((a, b) => b.s - a.s);
  if (!scored.length) return [];
  const top = scored[0].s;
  return scored.filter((c) => c.s >= Math.max(1, top * 0.34)).slice(0, 3);
}

function showTriageState(which) {
  const form = $('#triageForm'); const result = $('#triageResult');
  const show = which === 'result' ? result : form;
  form.hidden = which === 'result';
  result.hidden = which !== 'result';
  show.classList.remove('enter'); void show.offsetWidth; show.classList.add('enter');
}
function keepPanelInView() {
  const r = $('#triagePanel').getBoundingClientRect();
  if (r.top < 64 || r.top > window.innerHeight * 0.55) scrollToEl($('#triagePanel'), -84);
}

const TIER = {
  stop: { badge: 'Safety first', head: 'Get advice before driving further' },
  soon: { badge: 'Check soon', head: 'Worth having checked soon' },
  ok: { badge: 'Routine', head: 'Routine. Book when it suits you' },
  none: { badge: 'Not matched', head: 'We couldn\u2019t match that description' },
};
const SOON_NEXT = 'Usually not an emergency, but worth having checked soon. If it gets worse (new noises, warning lights, or changes in braking or steering), stop somewhere safe and call the shop for advice.';

function runTriage({ scroll = true } = {}) {
  const picked = $$('.chip', chipWrap).filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent);
  const typed = $('#symptomInput').value.trim();
  if (!picked.length && typed.replace(/[^a-z0-9]/gi, '').length < 3) {
    const err = $('#triageError');
    err.textContent = 'Pick a symptom above, or describe what the car is doing in a few words.';
    err.hidden = false;
    $('#symptomInput').focus();
    return;
  }
  const text = [...picked, typed].filter(Boolean).join('. ');
  const res = triage(text);
  const stopHit = res.find((c) => c.urg === 'stop' && c.s >= 2);
  const tier = !res.length ? 'none' : stopHit ? 'stop' : res[0].urg;
  const lead = stopHit || res[0];
  const svc = lead?.svc ?? 'diag';
  const notes = text.slice(0, 400);

  $('#triageBadge').className = `urg ${tier}`;
  $('#triageBadge').textContent = TIER[tier].badge;
  $('#triageHeading').textContent = tier === 'stop' ? `${TIER.stop.head}: ${lead.title.toLowerCase()}` : TIER[tier].head;

  let next; let actions;
  const tel = `<a href="tel:${PHONE}" class="btn btn-ghost">Call the shop · <span class="mono">${PHONE_PRETTY}</span></a>`;
  if (tier === 'stop') {
    next = lead.next;
    actions = `<a href="tel:${PHONE}" class="btn btn-amber">Call the shop for advice</a>
      <a href="#book" class="btn btn-ghost" data-svc="${svc}" data-notes="${esc(`${notes} (may need a tow)`)}"><span class="ico">${icon('calendar')}</span>Request a booking</a>`;
  } else if (tier === 'none') {
    next = 'Nothing in this demo matched those words. Try picking one of the common symptoms, call the shop, or send a booking request for a diagnostic with your description attached. If the car feels unsafe to drive, stop somewhere safe and get help.';
    actions = `<button type="button" class="btn btn-aurora" data-edit>Try common symptoms</button>
      ${tel}
      <a href="#book" class="btn btn-ghost" data-svc="diag" data-notes="${esc(notes)}"><span class="ico">${icon('calendar')}</span>Request a diagnostic</a>`;
  } else {
    next = lead.next || (tier === 'ok' ? 'Nothing here sounds urgent. Book a visit when it suits you.' : SOON_NEXT);
    actions = `<a href="#book" class="btn btn-amber" data-svc="${svc}" data-notes="${esc(notes)}"><span class="ico">${icon('calendar')}</span>Request a booking: ${esc(svcName(svc))}</a>${tel}`;
  }
  $('#triageNext').textContent = next;
  $('#triageActions').innerHTML = actions;
  $('[data-edit]', $('#triageActions'))?.addEventListener('click', () => $('#triageEdit').click());

  $('#triageCauses').innerHTML = res.length ? `<h4>Possible causes</h4><ul class="causes">${res.map((c) => `
    <li><span class="urg-dot ${c.urg}" aria-hidden="true"></span><div><b>${esc(c.title)}</b><p>${esc(c.body)}</p></div></li>`).join('')}</ul>` : '';
  $('#triageEcho').textContent = `Based on: \u201C${text}\u201D. General guidance, not a diagnosis. The shop inspects the vehicle before recommending any work.`;

  showTriageState('result');
  $('#triageHeading').focus({ preventScroll: true });
  if (scroll) keepPanelInView();
}

// ---------- Prairie Cold Index ----------
const setGauge = (id, frac) => { $(id).style.strokeDashoffset = String(314 * (1 - Math.max(0, Math.min(1, frac)))); };
function batteryPower(t) {
  // Rule-of-thumb cranking power vs temperature (100% @ 27°C, ~65% @ 0°C, ~40% @ -18°C)
  const pts = [[27, 100], [0, 65], [-18, 40], [-30, 30], [-40, 22]];
  if (t >= 27) return 100;
  for (let i = 1; i < pts.length; i++) {
    const [t1, p1] = pts[i - 1]; const [t2, p2] = pts[i];
    if (t >= t2) return p1 + ((t - t1) / (t2 - t1)) * (p2 - p1);
  }
  return 22;
}
async function loadWeather() {
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=52.1332&longitude=-106.67&current=temperature_2m,apparent_temperature,wind_speed_10m&daily=temperature_2m_min,temperature_2m_max&timezone=America%2FRegina&forecast_days=7');
    const w = await r.json();
    const t = Math.round(w.current.temperature_2m);
    const feels = Math.round(w.current.apparent_temperature);
    const tonight = Math.round(w.daily.temperature_2m_min[0]);
    $('#tempVal').textContent = `${t}°C`;
    $('#coldTemp').innerHTML = `${t}<sup>°C</sup>`;
    $('#coldFeels').textContent = `Feels like ${feels}°C · wind ${Math.round(w.current.wind_speed_10m)} km/h · tonight ${tonight}°C`;
    const bp = Math.round(batteryPower(t));
    const psi = Math.max(0, (20 - t) / 5.6);
    const plug = tonight <= -15;
    $('#gBatteryVal').textContent = `${bp}%`;
    $('#gTireVal').textContent = `−${psi.toFixed(1)} PSI`;
    $('#gPlugVal').textContent = plug ? 'Plug in' : 'Not yet';
    const animate = () => { setGauge('#gBattery', bp / 100); setGauge('#gTire', psi / 12); setGauge('#gPlug', plug ? 1 : (5 - tonight) / 20); };
    if (reduced) animate(); else ScrollTrigger.create({ trigger: '.gauges', start: 'top 80%', once: true, onEnter: animate });
    let verdict;
    if (t <= -25) verdict = `<b>Deep cold.</b> A battery has roughly ${bp}% of its summer cranking power. If yours is more than four years old, consider having it tested before the next cold snap.`;
    else if (t <= -10) verdict = `<b>Battery weather.</b> Thick cold oil and a weak battery are a common no-start combination. Tires are down roughly ${psi.toFixed(0)} PSI from a warm garage, so check the pressures.`;
    else if (t <= 7) verdict = '<b>Below 7°C</b>, all-season tires harden and lose grip. If your winter tires aren\u2019t on yet, it may be time.';
    else verdict = '<b>Mild weather.</b> A good time for an alignment or a pre-trip inspection before the next cold snap.';
    $('#coldVerdict').innerHTML = verdict;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const mins = w.daily.temperature_2m_min;
    const lo = Math.min(...mins); const hi = Math.max(...w.daily.temperature_2m_max);
    $('#forecast').innerHTML = w.daily.time.map((d, i) => {
      const mn = Math.round(mins[i]);
      return `<div class="fc ${mn <= -25 ? 'brutal' : ''}">${i === 0 ? 'Today' : days[dowOf(d)]}<b class="mono">${mn}°</b><span class="mono">hi ${Math.round(w.daily.temperature_2m_max[i])}°</span><div class="bar" style="width:${20 + 80 * ((hi - mn) / Math.max(1, hi - lo))}%;margin-inline:auto"></div></div>`;
    }).join('');
  } catch {
    $('#coldVerdict').textContent = 'Live weather is unavailable right now.';
  }
}
ScrollTrigger.create({ trigger: '#cold', start: 'top bottom+=400', once: true, onEnter: loadWeather });
fetch('https://api.open-meteo.com/v1/forecast?latitude=52.1332&longitude=-106.67&current=temperature_2m')
  .then((r) => r.json()).then((w) => { $('#tempVal').textContent = `${Math.round(w.current.temperature_2m)}°C`; }).catch(() => {});

// ---------- My Garage ----------
const MAKES = ['Acura', 'Audi', 'BMW', 'Buick', 'Cadillac', 'Chevrolet', 'Chrysler', 'Dodge', 'Ford', 'GMC', 'Honda', 'Hyundai', 'Infiniti', 'Jeep', 'Kia', 'Lexus', 'Lincoln', 'Mazda', 'Mercedes-Benz', 'Mitsubishi', 'Nissan', 'Ram', 'Subaru', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo'];
$('#makeList').innerHTML = MAKES.map((m) => `<option value="${m}">`).join('');
const thisYear = new Date().getFullYear();
$('#ymmYear').innerHTML = Array.from({ length: 30 }, (_, i) => `<option>${thisYear + 1 - i}</option>`).join('');
$('#ymmYear').value = String(thisYear - 8);
let garageTab = 'vin';
$$('.tab').forEach((t) => t.addEventListener('click', () => {
  garageTab = t.dataset.tab;
  $$('.tab').forEach((x) => { x.classList.toggle('active', x === t); x.setAttribute('aria-selected', String(x === t)); });
  $$('.tab-pane').forEach((p) => { p.hidden = p.dataset.pane !== garageTab; });
}));
const loadModels = async () => {
  const make = $('#ymmMake').value.trim(); const year = $('#ymmYear').value;
  if (!make) return;
  try {
    const r = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/${encodeURIComponent(make)}/modelyear/${year}?format=json`);
    const j = await r.json();
    $('#modelList').innerHTML = [...new Set(j.Results.map((m) => m.Model_Name))].sort().map((m) => `<option value="${esc(m)}">`).join('');
  } catch { /* datalist stays empty */ }
};
$('#ymmMake').addEventListener('change', loadModels);
$('#ymmYear').addEventListener('change', loadModels);
// Public NHTSA test VIN (2003 Honda Accord), not a real customer vehicle.
$('#vinDemo').addEventListener('click', () => { $('#vinInput').value = '1HGCM82633A004352'; $('#kmInput').value = '231000'; });
$('#vinInput').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, ''); });

const MAINT = [
  { n: 'Oil & filter', every: 8000 },
  { n: 'Tire rotation', every: 10000 },
  { n: 'Cabin air filter', every: 24000 },
  { n: 'Engine air filter', every: 32000 },
  { n: 'Brake fluid', every: 48000 },
  { n: 'Transmission fluid', every: 80000 },
  { n: 'Coolant', every: 100000 },
  { n: 'Spark plugs', every: 160000 },
];

$('#garageForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const out = $('#garageOut');
  const km = Math.max(0, parseInt($('#kmInput').value, 10) || 0);
  out.innerHTML = '<p class="hint">Looking up your vehicle…</p>';
  let v;
  try {
    if (garageTab === 'vin') {
      const vin = $('#vinInput').value.trim();
      if (vin.length !== 17) throw new Error('A VIN is exactly 17 characters (no I, O or Q). You\u2019ll find it at the base of the windshield or on your registration.');
      const r = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${vin}?format=json`);
      const d = (await r.json()).Results[0];
      if (!d.Make) throw new Error('That VIN couldn\u2019t be decoded. Double-check it, or use Year / Make / Model.');
      v = { vin, year: d.ModelYear, make: d.Make, model: d.Model, trim: d.Trim, engine: [d.DisplacementL && `${(+d.DisplacementL).toFixed(1)}L`, d.EngineCylinders && `${d.EngineCylinders}-cyl`].filter(Boolean).join(' '), fuel: d.FuelTypePrimary, drive: d.DriveType, body: d.BodyClass };
    } else {
      const make = $('#ymmMake').value.trim(); const model = $('#ymmModel').value.trim();
      if (!make || !model) throw new Error('Pick a make and model.');
      v = { year: $('#ymmYear').value, make, model };
    }
    v.km = km;
    store.set('vehicle', v);
    await renderGarage(v);
  } catch (err) {
    out.innerHTML = `<p class="hint err">${esc(err.message || 'The lookup failed. Try again in a moment.')}</p>`;
  }
});

async function renderGarage(v) {
  const out = $('#garageOut');
  const title = `${v.year} ${v.make} ${v.model}`;
  const specs = [['Trim', v.trim], ['Engine', v.engine], ['Fuel', v.fuel], ['Drive', v.drive], ['Body', v.body], ['Odometer', v.km ? `${v.km.toLocaleString()} km` : '']].filter(([, x]) => x);
  out.innerHTML = `
    <div class="vehicle-card">
      <p class="eyebrow">Vehicle${v.vin ? ` · <span class="mono">${esc(v.vin)}</span>` : ''}</p>
      <h3>${esc(title.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()))}</h3>
      <div class="spec">${specs.map(([k, x]) => `<div><span>${k}</span>${esc(x)}</div>`).join('')}</div>
    </div>
    <div class="recall" id="recallBox"><p>Checking recall campaigns…</p></div>
    ${v.km ? renderTimeline(v.km) : ''}`;
  const caNote = `<p class="fineprint">This lookup uses US (NHTSA) data only. It is not a Canadian recall check and can't confirm a Canadian vehicle is clear. Recall repairs are normally handled by a dealer for the brand.</p>
    <a class="btn btn-ghost" href="${TC_RECALLS}" target="_blank" rel="noopener">Check Canadian recalls with Transport Canada ↗</a>`;
  try {
    const r = await fetch(`https://api.nhtsa.gov/recalls/recallsByVehicle?make=${encodeURIComponent(v.make)}&model=${encodeURIComponent(v.model)}&modelYear=${encodeURIComponent(v.year)}`);
    if (!r.ok) throw new Error('feed');
    const j = await r.json();
    if (!Array.isArray(j.results)) throw new Error('feed');
    const list = j.results;
    const box = $('#recallBox');
    if (!list.length) {
      box.className = 'recall none';
      box.innerHTML = `<h4>US data: no campaigns listed for this model</h4><p class="fineprint">That is not a Canadian all-clear.</p>${caNote}`;
    } else {
      box.className = 'recall has';
      box.innerHTML = `<h4>${list.length} US recall campaign${list.length > 1 ? 's' : ''} on record for this model</h4>
        <p class="fineprint">Some may not apply to your vehicle, or may already be done.</p>${caNote}
        <details><summary>View US campaigns</summary><ul>${list.slice(0, 8).map((x) => `<li><b>${esc(x.Component)}</b>: ${esc((x.Summary || '').slice(0, 220))}${(x.Summary || '').length > 220 ? '…' : ''}</li>`).join('')}</ul></details>`;
    }
  } catch {
    const box = $('#recallBox');
    box.className = 'recall none';
    box.innerHTML = `<h4>Recall check unavailable</h4><p class="fineprint">Recall data didn't load, so nothing has been checked.</p>${caNote}`;
  }
  const bar = $('#bVehicle'); if (bar && !bar.value) bar.value = `${v.year} ${v.make} ${v.model}`;
}

function renderTimeline(km) {
  const rows = MAINT.map((m) => {
    const since = km % m.every; const left = m.every - since; const frac = since / m.every;
    const state = left <= 1000 ? 'over' : frac > 0.75 ? 'soon' : 'good';
    const col = { over: 'var(--red)', soon: 'var(--amber)', good: 'var(--aurora)' }[state];
    const label = state === 'over' ? 'Due now' : `in ${left.toLocaleString()} km`;
    return `<div class="tl-row"><span>${m.n}</span><div class="tl-bar"><i style="width:${Math.round(frac * 100)}%;background:${col}"></i></div><span class="tl-due ${state}">${label}</span></div>`;
  }).join('');
  return `<div class="timeline"><h4><span class="ico">${icon('wrench')}</span>Maintenance roadmap</h4>${rows}<p class="fineprint">Typical intervals only. Check your owner\u2019s manual or ask the shop.</p></div>`;
}
const savedVehicle = store.get('vehicle');
if (savedVehicle?.make) {
  if (savedVehicle.vin) $('#vinInput').value = savedVehicle.vin;
  if (savedVehicle.km) $('#kmInput').value = savedVehicle.km;
  $('#garageOut').innerHTML = `<p class="hint">Welcome back. <button class="linkish" id="reloadGarage">Show my ${esc(savedVehicle.make)}</button></p>`;
  $('#reloadGarage').addEventListener('click', () => renderGarage(savedVehicle));
}

// ---------- Repair tracker (sample visit) ----------
const approvals = {};
function renderInspection() {
  $('#inspList').innerHTML = INSPECTION.map((it) => `
    <li class="insp-item" data-id="${it.id}">
      <div class="insp-photo">${it.img}<span class="ph-tag"><span class="ico">${icon('camera')}</span>Sample photo</span></div>
      <div class="insp-info"><h4><i class="light ${it.light}" aria-hidden="true"></i>${esc(it.name)}</h4><p>${esc(it.note)}</p></div>
      <div class="insp-act">
        <b class="mono">${it.price ? `$${it.price.toFixed(2)}` : 'No charge'}</b>
        ${it.price ? `<div class="toggle" role="group" aria-label="${esc(it.name)}"><button type="button" data-v="yes" aria-pressed="false">Approve</button><button type="button" data-v="no" aria-pressed="false">Decline</button></div>` : '<span class="passed">✓ Passed</span>'}
      </div>
    </li>`).join('');
}
renderInspection();
$('#inspList').addEventListener('click', (e) => {
  const b = e.target.closest('.toggle button'); if (!b) return;
  const li = b.closest('.insp-item'); const id = li.dataset.id;
  approvals[id] = b.dataset.v === 'yes';
  li.classList.toggle('approved', approvals[id]);
  li.classList.toggle('declined', !approvals[id]);
  $$('.toggle button', li).forEach((x) => { x.className = x === b ? (approvals[id] ? 'on-yes' : 'on-no') : ''; x.setAttribute('aria-pressed', String(x === b)); });
  const total = INSPECTION.filter((x) => approvals[x.id]).reduce((a, x) => a + x.price, 0);
  $('#inspTotal').textContent = `$${total.toFixed(2)}`;
});

let stage_ = -1; let trackerTimer = null;
function setStage(n) {
  stage_ = n;
  $$('#stages li').forEach((li, i) => { li.className = i < n ? 'done' : i === n ? 'now' : ''; });
  if (n >= 5) $$('#stages li')[5].className = 'done';
  const msg = $('#phMsg');
  if (!reduced) gsap.fromTo(msg, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3 });
  msg.textContent = TRACKER_MSGS[Math.min(n, TRACKER_MSGS.length - 1)];
  const d = new Date(Date.UTC(2026, 0, 1, 10, 42 + n * 23));
  $('#phClock').textContent = `${d.getUTCHours()}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}
function playTracker(from = 0, to = 2) {
  clearInterval(trackerTimer);
  setStage(from);
  trackerTimer = setInterval(() => { if (stage_ >= to) { clearInterval(trackerTimer); return; } setStage(stage_ + 1); }, reduced ? 50 : 1500);
}
ScrollTrigger.create({ trigger: '.tracker-shell', start: 'top 70%', once: true, onEnter: () => playTracker(0, 2) });
$('#inspSend').addEventListener('click', () => {
  playTracker(Math.max(stage_, 3), 5);
  if (!Object.values(approvals).some(Boolean)) {
    clearInterval(trackerTimer);
    $('#phMsg').textContent = 'Service desk: nothing extra approved. We\u2019ll finish only the work you booked.';
  }
  $('#inspSend').textContent = 'Approvals recorded (demo) ✓';
  $('#inspSend').disabled = true;
});
$('#trackerReplay').addEventListener('click', () => {
  Object.keys(approvals).forEach((k) => delete approvals[k]);
  renderInspection(); $('#inspTotal').textContent = '$0.00';
  $('#inspSend').textContent = 'Send approvals (demo)'; $('#inspSend').disabled = false;
  playTracker(0, 2);
});

// ---------- Services ----------
$('#bento').innerHTML = SERVICES.map((s) => `
  <button type="button" class="svc" data-id="${s.id}">
    ${s.icon ? `<span class="svc-ico">${icon(s.icon)}</span>` : ''}
    <h3>${esc(s.name)}</h3>
    <p>${esc(s.blurb)}</p>
  </button>`).join('');
$('#bento').addEventListener('click', (e) => {
  const c = e.target.closest('.svc'); if (!c) return;
  openBooking(c.dataset.id);
  scrollToEl($('#book'));
});

// ---------- Booking request walkthrough (demo, nothing is sent) ----------
const booking = { svc: null, day: null, slot: null };
let step = 0;
$('#svcPick').innerHTML = SERVICES.map((s) => `<button type="button" class="svc-opt" data-id="${s.id}" aria-pressed="false">${esc(s.name)}<small>~${s.mins < 60 ? `${s.mins} min` : `${(s.mins / 60).toFixed(s.mins % 60 ? 1 : 0)} hr`}</small></button>`).join('');
function selectService(id) {
  if (!id) return;
  booking.svc = id;
  $$('.svc-opt').forEach((b) => { b.classList.toggle('on', b.dataset.id === id); b.setAttribute('aria-pressed', String(b.dataset.id === id)); });
  $('#bError').hidden = true;
}
function openBooking(id, notes) {
  if (!$('#ticket').hidden) resetBooking();
  selectService(id);
  if (notes) $('#bNotes').value = notes;
}
$('#svcPick').addEventListener('click', (e) => { const b = e.target.closest('.svc-opt'); if (b) selectService(b.dataset.id); });
$('#footHours').innerHTML = HOURS_ROWS.map(([d, h]) => `<div><dt>${d}</dt><dd>${h}</dd></div>`).join('');

const today = skNow();
const days = [];
for (let i = 0; days.length < 10 && i < 20; i++) {
  const iso = addDaysISO(today.iso, i);
  if (STAT_HOLIDAYS.has(iso)) continue;
  if (i === 0 && today.mins > SHOP_HOURS[today.dow][1] - 90) continue;
  days.push(iso);
}
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
$('#bDays').innerHTML = days.map((iso) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return `<button type="button" class="day" data-iso="${iso}"><span>${d.toLocaleDateString('en-CA', { weekday: 'short', timeZone: 'UTC' })}</span><b>${d.getUTCDate()}</b><span>${d.toLocaleDateString('en-CA', { month: 'short', timeZone: 'UTC' })}</span></button>`;
}).join('');
function renderSlots(iso) {
  booking.day = iso; booking.slot = null;
  $$('.day').forEach((b) => { b.classList.toggle('on', b.dataset.iso === iso); b.setAttribute('aria-pressed', String(b.dataset.iso === iso)); });
  const [o, c] = SHOP_HOURS[dowOf(iso)];
  const slots = [];
  for (let m = o; m <= c - 60; m += 30) slots.push(m);
  $('#bSlots').innerHTML = slots.map((m) => {
    const past = iso === today.iso && m < today.mins + 45;
    const taken = hash(iso + m) % 4 === 0;
    return `<button type="button" class="slot mono" data-m="${m}" ${past || taken ? 'disabled' : ''}>${fmtMins(m)}</button>`;
  }).join('');
}
$('#bDays').addEventListener('click', (e) => { const b = e.target.closest('.day'); if (b) renderSlots(b.dataset.iso); });
$('#bSlots').addEventListener('click', (e) => {
  const b = e.target.closest('.slot'); if (!b || b.disabled) return;
  booking.slot = +b.dataset.m;
  $$('.slot').forEach((x) => x.classList.toggle('on', x === b));
  $('#bError').hidden = true;
});
if (days.length) renderSlots(days[0]);

const steps = $$('.bstep');
function goStep(n) {
  step = n;
  steps.forEach((s, i) => { s.hidden = i !== n; });
  $$('#bookSteps li').forEach((li, i) => { li.className = i < n ? 'done' : i === n ? 'active' : ''; li.toggleAttribute('aria-current', i === n); });
  $('#bBack').disabled = n === 0;
  $('#bNext').textContent = n === steps.length - 1 ? 'Create request preview' : 'Next →';
  $('#bError').hidden = true;
}
const fail = (msg, el) => {
  const e = $('#bError'); e.textContent = msg; e.hidden = false;
  if (el) el.focus();
};
$('#bBack').addEventListener('click', () => goStep(Math.max(0, step - 1)));
$('#bNext').addEventListener('click', () => {
  if (step === 0 && !booking.svc) return fail('Pick a service to continue.', $('.svc-opt'));
  if (step === 1 && !$('#bVehicle').value.trim()) return fail('Add the vehicle, e.g. 2016 Honda Civic.', $('#bVehicle'));
  if (step === 2 && booking.slot == null) return fail('Pick a preferred time.', $('.slot:not([disabled])'));
  if (step === 3) {
    if (!$('#bName').value.trim()) return fail('Add a name so the shop knows who to ask for.', $('#bName'));
    if ($('#bPhone').value.replace(/\D/g, '').length < 10) return fail('Add a 10-digit mobile number.', $('#bPhone'));
    return finishBooking();
  }
  goStep(step + 1);
});

let requestText = '';
function finishBooking() {
  const svc = SERVICES.find((s) => s.id === booking.svc);
  const code = `DEMO-${(hash(Date.now() + $('#bName').value) % 9000) + 1000}`;
  const d = new Date(`${booking.day}T12:00:00Z`);
  const when = `${d.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })} · ${fmtMins(booking.slot)} (preferred, not confirmed)`;
  const details = [['Service', svc.name], ['Vehicle', $('#bVehicle').value], ['Preferred time', when], ['Name', $('#bName').value], ['Mobile', $('#bPhone').value]];
  if ($('#bNotes').value.trim()) details.push(['Notes', $('#bNotes').value.trim()]);
  $('#tCode').textContent = code;
  $('#tDetails').innerHTML = details.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  requestText = `Booking request (not confirmed): ${svc.name} for a ${$('#bVehicle').value}. Preferred time: ${when}.${$('#bNotes').value.trim() ? ` Notes: ${$('#bNotes').value.trim()}.` : ''}`;
  $('#bookForm').hidden = true;
  $('#ticket').hidden = false;
  $('#ticket').focus({ preventScroll: true });
  $$('#bookSteps li').forEach((li) => { li.className = 'done'; li.removeAttribute('aria-current'); });
}
$('#tCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(requestText); $('#tCopy').textContent = 'Copied ✓'; } catch { $('#tCopy').textContent = 'Copy not available'; }
});
function resetBooking() {
  $('#ticket').hidden = true; $('#bookForm').hidden = false;
  $('#tCopy').textContent = 'Copy request text';
  goStep(0);
}
$('#tRestart').addEventListener('click', () => { resetBooking(); $('.svc-opt').focus({ preventScroll: true }); });

// ---------- Punch card (demo) ----------
function renderPunch() {
  const n = store.get('punches', 3);
  $('#holes').innerHTML = Array.from({ length: 6 }, (_, i) => `<span class="hole ${i < n ? 'punched' : ''} ${i === 5 ? 'reward' : ''}">${i === 5 ? 'Reward' : i < n ? '✓' : i + 1}</span>`).join('');
  $('#holes').setAttribute('aria-label', `${Math.min(n, 6)} of 6 visits punched`);
}
renderPunch();
$('#punchDemo').addEventListener('click', () => {
  const n = store.get('punches', 3);
  store.set('punches', n >= 6 ? 0 : n + 1);
  renderPunch();
  $('#punchDemo').textContent = n + 1 === 6 ? 'Card full (demo). Tap to reset' : 'Tap to simulate a visit';
});

// ---------- PWA ----------
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
