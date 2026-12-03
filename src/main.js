import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  HOURS, STAT_HOLIDAYS, SERVICES, CONDITIONS, CHIP_SYMPTOMS, ZONES, REVIEWS, INSPECTION, TRACKER_MSGS, PHONE, icon,
} from './data.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const money = (n) => `$${n.toLocaleString('en-CA', { minimumFractionDigits: 0 })}`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(`mma:${k}`)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(`mma:${k}`, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};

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

// ---------- open status ----------
function updateOpen() {
  const { iso, dow, mins } = skNow();
  const pill = $('#openPill'); const txt = $('#openText');
  const [o, c] = HOURS[dow];
  if (!STAT_HOLIDAYS.has(iso) && mins >= o && mins < c) {
    pill.className = 'pill open'; txt.textContent = `Open now · until ${fmtMins(c)}`;
    return;
  }
  pill.className = 'pill closed';
  for (let i = 0; i < 8; i++) {
    const d = addDaysISO(iso, i); const w = dowOf(d);
    if (STAT_HOLIDAYS.has(d)) continue;
    if (i === 0 && mins >= HOURS[w][0]) continue;
    txt.textContent = `Closed · opens ${i === 0 ? '' : i === 1 ? 'tmrw ' : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][w] + ' '}${fmtMins(HOURS[w][0])}`;
    return;
  }
}
updateOpen();
setInterval(updateOpen, 60_000);

// ---------- smooth scroll + reveals ----------
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const target = a.getAttribute('href') === '#top' ? 0 : $(a.getAttribute('href'));
  if (target === null) return;
  e.preventDefault();
  if (a.dataset.service) selectService(SERVICES.find((s) => s.name.includes(a.dataset.service.split(' ')[0]))?.id);
  if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.4 });
  else if (target === 0) window.scrollTo(0, 0);
  else target.scrollIntoView();
});

if (reduced) document.documentElement.classList.add('reduced');
else {
  gsap.to('.hero .reveal', { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, delay: 0.25 });
  $$('.section-head, .reviews-head').forEach((el) => {
    gsap.from(el.children, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 82%' } });
  });
  gsap.from('.foot-big', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });
}

// ---------- 3D car ----------
const stage = $('#carStage');
let car = null;
const showZone = (key) => {
  const z = ZONES[key];
  $('#zoneCode').textContent = `${z.code} · SCAN ZONE`;
  $('#zoneTitle').textContent = z.title;
  $('#zoneBody').textContent = z.body;
  $('#zoneChips').innerHTML = z.chips.map((c) => `<button class="chip" type="button">${esc(c)}</button>`).join('');
  $$('#zoneChips .chip').forEach((b) => b.addEventListener('click', () => {
    $('#symptomInput').value = b.textContent;
    runTriage();
    $('#zonePanel').hidden = true; car?.resume();
    lenis ? lenis.scrollTo('#decoder', { offset: -70 }) : $('#decoder').scrollIntoView();
  }));
  $('#zoneBook').onclick = () => selectService(z.svc);
  $('#zonePanel').hidden = false;
};
$('#zoneClose').addEventListener('click', () => { $('#zonePanel').hidden = true; car?.resume(); });

const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (webgl) {
  import('./car.js').then(({ initCar }) => {
    const pct = $('#scanPct');
    car = initCar({
      canvas: $('#carCanvas'), stage, hotspotLayer: $('#hotspots'), onZone: showZone,
      onProgress: (p) => { pct.textContent = String(Math.round(p * 100)).padStart(3, '0'); },
      onReady: (failed) => {
        $('#carLoader')?.classList.add('done');
        if (failed) return;
        const o = { v: 0 };
        gsap.to(o, { v: 100, duration: 2.2, ease: 'power2.out', onUpdate: () => { pct.textContent = String(Math.round(o.v)).padStart(3, '0'); } });
      },
    });
  });
} else {
  $('#carLoader').textContent = 'Scan bay needs WebGL — tap Diagnose below';
}

// ---------- Symptom decoder ----------
const chipWrap = $('#symptomChips');
chipWrap.innerHTML = CHIP_SYMPTOMS.map((c) => `<button type="button" class="chip">${esc(c)}</button>`).join('');
chipWrap.addEventListener('click', (e) => {
  const b = e.target.closest('.chip'); if (!b) return;
  b.classList.toggle('on');
  const picked = $$('.chip.on', chipWrap).map((x) => x.textContent);
  $('#symptomInput').value = picked.join(', ');
});
$('#decodeBtn').addEventListener('click', runTriage);
$('#symptomInput').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); runTriage(); } });

function triage(text) {
  const q = ` ${text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ')} `;
  const scored = CONDITIONS.map((c) => {
    let s = 0;
    for (const k of c.kw) if (q.includes(k)) s += k.includes(' ') ? 2.2 : 1;
    return { ...c, s };
  }).filter((c) => c.s > 0).sort((a, b) => b.s - a.s).slice(0, 3);
  const total = scored.reduce((a, c) => a + c.s, 0);
  return scored.map((c, i) => ({ ...c, conf: Math.min(0.94, (c.s / total) * (i === 0 ? 1.15 : 0.95)) }));
}

let typing = null;
function runTriage() {
  const text = $('#symptomInput').value.trim();
  const out = $('#decoderResults');
  if (!text) { $('#symptomInput').focus(); return; }
  const res = triage(text);
  const urgWord = { stop: 'BOOK ASAP', soon: 'BOOK SOON', ok: 'ROUTINE' };
  out.innerHTML = `<div class="dx-summary" id="dxSummary"></div>`;
  const summary = res.length
    ? `> ${res.length} likely cause${res.length > 1 ? 's' : ''} found. Top match: ${res[0].title.toLowerCase()}. ${res.some((r) => r.urg === 'stop') ? 'One flag needs attention quickly.' : 'Nothing that needs a tow — but don\u2019t let it ride.'}`
    : '> Not enough to pattern-match. Sounds like a job for a tech\u2019s ears — book a diagnostic and describe it in person.';
  clearInterval(typing);
  let i = 0;
  const el = $('#dxSummary');
  typing = setInterval(() => {
    el.textContent = summary.slice(0, ++i) + (i < summary.length ? '▍' : '');
    if (i >= summary.length) { clearInterval(typing); renderCards(); }
  }, reduced ? 0 : 14);

  function renderCards() {
    const list = res.length ? res : [CONDITIONS.find((c) => c.id === 'cel')];
    out.insertAdjacentHTML('beforeend', list.map((c, idx) => `
      <article class="dx-card" style="animation-delay:${idx * 0.12}s">
        <h4>${esc(c.title)}</h4>
        <span class="urg ${c.urg}">${urgWord[c.urg]}</span>
        <p>${esc(c.body)}</p>
        <div class="conf"><i data-w="${Math.round((c.conf ?? 0.5) * 100)}"></i></div>
        <div class="dx-meta"><span>MATCH <b>${Math.round((c.conf ?? 0.5) * 100)}%</b></span><span>TYPICAL RANGE <b>${money(c.price[0])}–${money(c.price[1])}</b> ${esc(c.unit)}</span></div>
      </article>`).join('') + `
      <div class="dx-actions">
        <a href="#book" class="btn btn-amber" data-svc="${list[0].svc}">Book a ${esc(SERVICES.find((s) => s.id === list[0].svc)?.name ?? 'diagnostic')} →</a>
        <a href="tel:${PHONE}" class="btn btn-ghost">Talk to a tech</a>
      </div>
      <p class="fineprint">Ranges are typical for Saskatoon and confirmed after inspection. Nothing is done without your OK.</p>`);
    requestAnimationFrame(() => $$('.conf i', out).forEach((b) => { b.style.width = `${b.dataset.w}%`; }));
    $('.dx-actions a[data-svc]', out).addEventListener('click', (e) => {
      selectService(e.currentTarget.dataset.svc);
      $('#bNotes').value = text;
    });
  }
}

// ---------- Prairie Cold Index ----------
const setGauge = (id, frac) => { $(id).style.strokeDashoffset = String(314 * (1 - Math.max(0, Math.min(1, frac)))); };
function batteryPower(t) {
  // Approximate cranking power vs temperature (100% @ 27°C, ~65% @ 0°C, ~40% @ -18°C)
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
    $('#tempPill').textContent = `YXE ${t}°C`;
    $('#coldTemp').innerHTML = `${t}<sup>°C</sup>`;
    $('#coldFeels').textContent = `Feels like ${feels}°C · wind ${Math.round(w.current.wind_speed_10m)} km/h · tonight ${tonight}°C`;
    const bp = Math.round(batteryPower(t));
    const psi = Math.max(0, (20 - t) / 5.6);
    const plug = tonight <= -15;
    $('#gBatteryVal').textContent = `${bp}%`;
    $('#gTireVal').textContent = `−${psi.toFixed(1)} PSI`;
    $('#gPlugVal').textContent = plug ? 'PLUG IN' : 'Not yet';
    const animate = () => { setGauge('#gBattery', bp / 100); setGauge('#gTire', psi / 12); setGauge('#gPlug', plug ? 1 : (5 - tonight) / 20); };
    if (reduced) animate(); else ScrollTrigger.create({ trigger: '.gauges', start: 'top 80%', once: true, onEnter: animate });
    let verdict;
    if (t <= -25) verdict = `<b>Brutal cold.</b> Your battery has about ${bp}% of its summer cranking power. If it\u2019s over 4 years old, test it today — not in a parking lot at -35°C.`;
    else if (t <= -10) verdict = `<b>Battery season.</b> Cold-thickened oil and a weak battery are the #1 no-start combo in Saskatoon. Tires are down ~${psi.toFixed(0)} PSI from fall — top them up.`;
    else if (t <= 7) verdict = '<b>Below 7°C:</b> all-season rubber hardens and loses grip. If your winters aren\u2019t on yet, now\u2019s the time.';
    else verdict = '<b>Easy driving.</b> Perfect weather for an alignment and a pre-trip inspection before the next cold snap.';
    $('#coldVerdict').innerHTML = verdict;
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const mins = w.daily.temperature_2m_min;
    const lo = Math.min(...mins); const hi = Math.max(...w.daily.temperature_2m_max);
    $('#forecast').innerHTML = w.daily.time.map((d, i) => {
      const mn = Math.round(mins[i]);
      return `<div class="fc ${mn <= -25 ? 'brutal' : ''}">${i === 0 ? 'TODAY' : days[dowOf(d)].toUpperCase()}<b>${mn}°</b>hi ${Math.round(w.daily.temperature_2m_max[i])}°<div class="bar" style="width:${20 + 80 * ((hi - mn) / Math.max(1, hi - lo))}%;margin-inline:auto"></div></div>`;
    }).join('');
  } catch {
    $('#coldVerdict').textContent = 'Live weather unavailable right now — but if it\u2019s winter in Saskatoon, test that battery.';
  }
}
ScrollTrigger.create({ trigger: '#cold', start: 'top bottom+=400', once: true, onEnter: loadWeather });
// Header pill wants the temperature immediately
fetch('https://api.open-meteo.com/v1/forecast?latitude=52.1332&longitude=-106.67&current=temperature_2m')
  .then((r) => r.json()).then((w) => { $('#tempPill').textContent = `YXE ${Math.round(w.current.temperature_2m)}°C`; }).catch(() => {});

// ---------- My Garage ----------
const MAKES = ['Acura', 'Audi', 'BMW', 'Buick', 'Cadillac', 'Chevrolet', 'Chrysler', 'Dodge', 'Ford', 'GMC', 'Honda', 'Hyundai', 'Infiniti', 'Jeep', 'Kia', 'Lexus', 'Lincoln', 'Mazda', 'Mercedes-Benz', 'Mitsubishi', 'Nissan', 'Ram', 'Subaru', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo'];
$('#makeList').innerHTML = MAKES.map((m) => `<option value="${m}">`).join('');
const thisYear = new Date().getFullYear();
$('#ymmYear').innerHTML = Array.from({ length: 30 }, (_, i) => `<option>${thisYear + 1 - i}</option>`).join('');
$('#ymmYear').value = String(thisYear - 8);
let garageTab = 'vin';
$$('.tab').forEach((t) => t.addEventListener('click', () => {
  garageTab = t.dataset.tab;
  $$('.tab').forEach((x) => x.classList.toggle('active', x === t));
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
$('#vinDemo').addEventListener('click', () => { $('#vinInput').value = '1HGCM82633A004352'; $('#kmInput').value = '231000'; });
$('#vinInput').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, ''); });

const MAINT = [
  { n: 'Oil & filter', every: 8000 },
  { n: 'Tire rotation', every: 10000 },
  { n: 'Cabin air filter', every: 24000 },
  { n: 'Engine air filter', every: 32000 },
  { n: 'Brake fluid flush', every: 48000 },
  { n: 'Transmission fluid', every: 80000 },
  { n: 'Coolant flush', every: 100000 },
  { n: 'Spark plugs', every: 160000 },
];

$('#garageForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const out = $('#garageOut');
  const km = Math.max(0, parseInt($('#kmInput').value, 10) || 0);
  out.innerHTML = '<div class="results-empty mono"><div class="radar"><span></span></div>DECODING…</div>';
  let v;
  try {
    if (garageTab === 'vin') {
      const vin = $('#vinInput').value.trim();
      if (vin.length !== 17) throw new Error('A VIN is exactly 17 characters (no I, O or Q). Find it at the base of your windshield.');
      const r = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${vin}?format=json`);
      const d = (await r.json()).Results[0];
      if (!d.Make) throw new Error('We couldn\u2019t decode that VIN. Double-check it, or use Year / Make / Model.');
      v = { vin, year: d.ModelYear, make: d.Make, model: d.Model, trim: d.Trim, engine: [d.DisplacementL && `${(+d.DisplacementL).toFixed(1)}L`, d.EngineCylinders && `${d.EngineCylinders}-cyl`].filter(Boolean).join(' '), fuel: d.FuelTypePrimary, drive: d.DriveType, body: d.BodyClass, plant: d.PlantCountry };
    } else {
      const make = $('#ymmMake').value.trim(); const model = $('#ymmModel').value.trim();
      if (!make || !model) throw new Error('Pick a make and model.');
      v = { year: $('#ymmYear').value, make, model };
    }
    v.km = km;
    store.set('vehicle', v);
    await renderGarage(v);
  } catch (err) {
    out.innerHTML = `<div class="results-empty"><p class="err">${esc(err.message || 'Lookup failed — try again in a moment.')}</p></div>`;
  }
});

async function renderGarage(v) {
  const out = $('#garageOut');
  const title = `${v.year} ${v.make} ${v.model}`;
  const specs = [['Trim', v.trim], ['Engine', v.engine], ['Fuel', v.fuel], ['Drive', v.drive], ['Body', v.body], ['Built in', v.plant], ['Odometer', v.km ? `${v.km.toLocaleString()} km` : '']].filter(([, x]) => x);
  out.innerHTML = `
    <div class="vehicle-card">
      <p class="eyebrow mono">ON THE LIFT${v.vin ? ` · ${esc(v.vin)}` : ''}</p>
      <h3>${esc(title.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()))}</h3>
      <div class="spec">${specs.map(([k, x]) => `<div><span>${k.toUpperCase()}</span>${esc(x)}</div>`).join('')}</div>
    </div>
    <div class="recall" id="recallBox"><p class="mono">CHECKING SAFETY RECALLS…</p></div>
    ${v.km ? renderTimeline(v.km) : ''}`;
  try {
    const r = await fetch(`https://api.nhtsa.gov/recalls/recallsByVehicle?make=${encodeURIComponent(v.make)}&model=${encodeURIComponent(v.model)}&modelYear=${encodeURIComponent(v.year)}`);
    const j = await r.json();
    const list = j.results || [];
    const box = $('#recallBox');
    if (!list.length) {
      box.className = 'recall none';
      box.innerHTML = '<h4>No open recall campaigns found</h4><p class="fineprint">We\u2019ll confirm against Transport Canada at your next visit.</p>';
    } else {
      box.className = 'recall has';
      box.innerHTML = `<h4>${list.length} recall campaign${list.length > 1 ? 's' : ''} on record</h4>
        <p class="fineprint" style="color:#e8c9c6">Some may already be completed on your vehicle. We\u2019ll check yours and point you to the dealer for free recall work.</p>
        <details><summary>VIEW CAMPAIGNS</summary><ul>${list.slice(0, 8).map((x) => `<li><b>${esc(x.Component)}</b> — ${esc((x.Summary || '').slice(0, 220))}${(x.Summary || '').length > 220 ? '…' : ''}</li>`).join('')}</ul></details>`;
    }
  } catch {
    $('#recallBox').innerHTML = '<p class="fineprint">Recall service is unavailable right now — we\u2019ll check at your visit.</p>';
  }
  const bar = $('#bVehicle'); if (bar && !bar.value) bar.value = `${v.year} ${v.make} ${v.model}`;
}

function renderTimeline(km) {
  const rows = MAINT.map((m) => {
    const since = km % m.every; const left = m.every - since; const frac = since / m.every;
    const state = left <= 1000 ? 'over' : frac > 0.75 ? 'soon' : 'good';
    const col = { over: 'var(--red)', soon: 'var(--amber)', good: 'var(--aurora)' }[state];
    const label = state === 'over' ? 'DUE NOW' : `in ${left.toLocaleString()} km`;
    return `<div class="tl-row"><span>${m.n}</span><div class="tl-bar"><i style="width:${Math.round(frac * 100)}%;background:${col}"></i></div><span class="tl-due ${state}">${label}</span></div>`;
  }).join('');
  return `<div class="timeline"><h4>Maintenance roadmap</h4>${rows}<p class="fineprint">Estimated from typical intervals. At your first visit we set your real schedule from your service history.</p></div>`;
}
const savedVehicle = store.get('vehicle');
if (savedVehicle) {
  if (savedVehicle.vin) $('#vinInput').value = savedVehicle.vin;
  if (savedVehicle.km) $('#kmInput').value = savedVehicle.km;
  $('#garageOut').innerHTML = `<div class="results-empty mono" style="gap:1rem">WELCOME BACK<br><button class="btn btn-aurora" id="reloadGarage">Reload my ${esc(savedVehicle.make)}</button></div>`;
  $('#reloadGarage').addEventListener('click', () => renderGarage(savedVehicle));
}

// ---------- Live repair tracker ----------
const approvals = {};
function renderInspection() {
  $('#inspList').innerHTML = INSPECTION.map((it) => `
    <li class="insp-item" data-id="${it.id}">
      <div class="insp-photo">${it.img}</div>
      <div class="insp-info"><h4><i class="light ${it.light}"></i>${esc(it.name)}</h4><p>${esc(it.note)}</p></div>
      <div class="insp-act">
        <b>${it.price ? `$${it.price.toFixed(2)}` : 'No charge'}</b>
        ${it.price ? `<div class="toggle"><button type="button" data-v="yes">Approve</button><button type="button" data-v="no">Decline</button></div>` : '<span class="mono" style="font-size:.7rem;color:var(--aurora)">✓ PASSED</span>'}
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
  $$('.toggle button', li).forEach((x) => { x.className = x === b ? (approvals[id] ? 'on-yes' : 'on-no') : ''; });
  const total = INSPECTION.filter((x) => approvals[x.id]).reduce((a, x) => a + x.price, 0);
  const o = { v: parseFloat($('#inspTotal').textContent.replace(/[^0-9.]/g, '')) || 0 };
  gsap.to(o, { v: total, duration: 0.6, ease: 'power2.out', onUpdate: () => { $('#inspTotal').textContent = `$${o.v.toFixed(2)}`; } });
});

let stage_ = -1; let trackerTimer = null;
function setStage(n) {
  stage_ = n;
  $$('#stages li').forEach((li, i) => { li.className = i < n ? 'done' : i === n ? 'now' : ''; });
  if (n >= 5) $$('#stages li')[5].className = 'done';
  const msg = $('#phMsg');
  gsap.fromTo(msg, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 });
  msg.textContent = TRACKER_MSGS[Math.min(n, TRACKER_MSGS.length - 1)];
  const d = new Date(Date.UTC(2026, 0, 1, 10, 42 + n * 23));
  $('#phClock').textContent = `${d.getUTCHours()}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}
function playTracker(from = 0, to = 2) {
  clearInterval(trackerTimer);
  setStage(from);
  trackerTimer = setInterval(() => { if (stage_ >= to) { clearInterval(trackerTimer); return; } setStage(stage_ + 1); }, reduced ? 50 : 1700);
}
ScrollTrigger.create({ trigger: '.tracker-shell', start: 'top 70%', once: true, onEnter: () => playTracker(0, 2) });
$('#inspSend').addEventListener('click', () => {
  if (!Object.values(approvals).some(Boolean)) {
    $('#phMsg').textContent = 'No worries — nothing approved, nothing charged. We\u2019ll just finish what you booked.';
  }
  playTracker(Math.max(stage_, 3), 5);
  $('#inspSend').textContent = 'Sent ✓';
  $('#inspSend').disabled = true;
});
$('#trackerReplay').addEventListener('click', () => {
  Object.keys(approvals).forEach((k) => delete approvals[k]);
  renderInspection(); $('#inspTotal').textContent = '$0.00';
  $('#inspSend').textContent = 'Send approval to shop'; $('#inspSend').disabled = false;
  playTracker(0, 2);
});

// ---------- Services bento ----------
$('#bento').innerHTML = SERVICES.map((s, i) => `
  <button type="button" class="svc ${s.cls}" data-id="${s.id}">
    <div>${icon(s.icon)}</div>
    <div>
      <span class="num">${String(i + 1).padStart(2, '0')} / ${String(SERVICES.length).padStart(2, '0')}</span>
      ${s.id === 'seasonal' ? '<div class="price">FREE<br>WASH</div>' : ''}
      <h3>${esc(s.name)}</h3>
      <p>${esc(s.blurb)}</p>
    </div>
  </button>`).join('');
$('#bento').addEventListener('pointermove', (e) => {
  const c = e.target.closest('.svc'); if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
});
$('#bento').addEventListener('click', (e) => {
  const c = e.target.closest('.svc'); if (!c) return;
  selectService(c.dataset.id);
  lenis ? lenis.scrollTo('#book', { offset: -70 }) : $('#book').scrollIntoView();
});
if (!reduced) gsap.from('.svc', { opacity: 0, y: 60, duration: 0.9, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '#bento', start: 'top 85%' } });

// ---------- Reviews ----------
const reviewHTML = REVIEWS.map((r) => `<figure class="review"><div class="stars">★★★★★</div><p>\u201C${esc(r.t)}\u201D</p><cite>— ${esc(r.n)} · Google</cite></figure>`).join('');
$('#reviewTrack').innerHTML = reviewHTML + reviewHTML;

// ---------- Booking ----------
const booking = { svc: null, day: null, slot: null };
let step = 0;
$('#svcPick').innerHTML = SERVICES.map((s) => `<button type="button" class="svc-opt" data-id="${s.id}">${esc(s.name)}<small>~${s.mins < 60 ? `${s.mins} min` : `${(s.mins / 60).toFixed(s.mins % 60 ? 1 : 0)} hr`}</small></button>`).join('');
function selectService(id) {
  if (!id) return;
  booking.svc = id;
  $$('.svc-opt').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
}
$('#svcPick').addEventListener('click', (e) => { const b = e.target.closest('.svc-opt'); if (b) selectService(b.dataset.id); });

const today = skNow();
const days = [];
for (let i = 0; days.length < 10 && i < 20; i++) {
  const iso = addDaysISO(today.iso, i);
  if (STAT_HOLIDAYS.has(iso)) continue;
  if (i === 0 && today.mins > HOURS[today.dow][1] - 90) continue;
  days.push(iso);
}
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
$('#bDays').innerHTML = days.map((iso) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return `<button type="button" class="day" data-iso="${iso}"><span>${d.toLocaleDateString('en-CA', { weekday: 'short', timeZone: 'UTC' }).toUpperCase()}</span><b>${d.getUTCDate()}</b><span>${d.toLocaleDateString('en-CA', { month: 'short', timeZone: 'UTC' }).toUpperCase()}</span></button>`;
}).join('');
function renderSlots(iso) {
  booking.day = iso; booking.slot = null;
  $$('.day').forEach((b) => b.classList.toggle('on', b.dataset.iso === iso));
  const [o, c] = HOURS[dowOf(iso)];
  const slots = [];
  for (let m = o; m <= c - 60; m += 30) slots.push(m);
  $('#bSlots').innerHTML = slots.map((m) => {
    const past = iso === today.iso && m < today.mins + 45;
    const taken = hash(iso + m) % 4 === 0;
    return `<button type="button" class="slot" data-m="${m}" ${past || taken ? 'disabled' : ''}>${fmtMins(m)}</button>`;
  }).join('');
}
$('#bDays').addEventListener('click', (e) => { const b = e.target.closest('.day'); if (b) renderSlots(b.dataset.iso); });
$('#bSlots').addEventListener('click', (e) => {
  const b = e.target.closest('.slot'); if (!b || b.disabled) return;
  booking.slot = +b.dataset.m;
  $$('.slot').forEach((x) => x.classList.toggle('on', x === b));
});
if (days.length) renderSlots(days[0]);

const steps = $$('.bstep');
function goStep(n) {
  step = n;
  steps.forEach((s, i) => { s.hidden = i !== n; });
  $$('#bookSteps li').forEach((li, i) => { li.className = i < n ? 'done' : i === n ? 'active' : ''; });
  $('#bBack').disabled = n === 0;
  $('#bNext').textContent = n === steps.length - 1 ? 'Reserve my bay ✓' : 'Next →';
}
const shake = (el) => gsap.fromTo(el, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.3)' });
$('#bBack').addEventListener('click', () => goStep(Math.max(0, step - 1)));
$('#bNext').addEventListener('click', () => {
  if (step === 0 && !booking.svc) return shake($('#svcPick'));
  if (step === 1 && !$('#bVehicle').value.trim()) { $('#bVehicle').focus(); return shake($('#bVehicle')); }
  if (step === 2 && booking.slot == null) return shake($('#bSlots'));
  if (step === 3) {
    if (!$('#bName').value.trim()) { $('#bName').focus(); return shake($('#bName')); }
    if ($('#bPhone').value.replace(/\D/g, '').length < 10) { $('#bPhone').focus(); return shake($('#bPhone')); }
    return finishBooking();
  }
  goStep(step + 1);
});

function finishBooking() {
  const svc = SERVICES.find((s) => s.id === booking.svc);
  const code = `MMA-${(hash(Date.now() + $('#bName').value) % 9000 + 1000)}`;
  const d = new Date(`${booking.day}T12:00:00Z`);
  const when = `${d.toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })} · ${fmtMins(booking.slot)}`;
  const shuttle = $('#bShuttle').checked;
  const details = [['Service', svc.name], ['Vehicle', $('#bVehicle').value], ['When', when], ['Shuttle', shuttle ? 'Yes please' : 'No'], ['Name', $('#bName').value], ['Mobile', $('#bPhone').value]];
  if ($('#bNotes').value.trim()) details.push(['Notes', $('#bNotes').value.trim()]);
  $('#tCode').textContent = code;
  $('#tDetails').innerHTML = details.map(([k, v]) => `<dt>${k.toUpperCase()}</dt><dd>${esc(v)}</dd>`).join('');
  const body = `Hi Market Mall Auto! Booking request ${code}: ${svc.name} for my ${$('#bVehicle').value} on ${when}.${shuttle ? ' Shuttle please.' : ''} ${$('#bNotes').value.trim() ? `Notes: ${$('#bNotes').value.trim()}. ` : ''}— ${$('#bName').value}`;
  $('#tSms').href = `sms:${PHONE}?&body=${encodeURIComponent(body)}`;
  const pad = (n) => String(n).padStart(2, '0');
  const startUTC = new Date(`${booking.day}T${pad(Math.floor(booking.slot / 60))}:${pad(booking.slot % 60)}:00-06:00`);
  const endUTC = new Date(startUTC.getTime() + svc.mins * 60000);
  const icsDate = (x) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Market Mall Auto//Service OS//EN', 'BEGIN:VEVENT', `UID:${code}@mmas.pro`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(startUTC)}`, `DTEND:${icsDate(endUTC)}`, `SUMMARY:${svc.name} · Market Mall Auto`, 'LOCATION:2355 Preston Ave S\\, Saskatoon SK S7J 2G1', `DESCRIPTION:Booking ${code}. Questions? 306.374.9022`, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Market Mall Auto appointment', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  $('#tIcs').href = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
  store.set('bookings', [...store.get('bookings', []), { code, svc: svc.id, day: booking.day, slot: booking.slot }]);
  $('#bookForm').hidden = true;
  $('#ticket').hidden = false;
  $$('#bookSteps li').forEach((li) => { li.className = 'done'; });
}

// ---------- Punch card ----------
function renderPunch() {
  const n = store.get('punches', 3);
  $('#holes').innerHTML = Array.from({ length: 6 }, (_, i) => `<span class="hole ${i < n ? 'punched' : ''} ${i === 5 && n < 6 ? 'free' : ''}">${i === 5 ? 'FREE' : i < n ? '✓' : i + 1}</span>`).join('');
}
renderPunch();
$('#punchDemo').addEventListener('click', () => {
  const n = store.get('punches', 3);
  store.set('punches', n >= 6 ? 0 : n + 1);
  renderPunch();
  if (n + 1 === 6) $('#punchDemo').textContent = 'Free oil change unlocked! Tap to reset';
  else $('#punchDemo').textContent = 'Tap to simulate a visit';
});

$('#yr').textContent = String(new Date().getFullYear());

// ---------- PWA ----------
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
