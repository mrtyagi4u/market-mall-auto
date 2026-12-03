import './style.css';
import './pitch.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cad = (n) => `$${Math.round(n).toLocaleString('en-CA')}`;
const fmt = { cars: (v) => v, found: (v) => `${v}%`, recAvg: cad, appNow: (v) => `${v}%`, appNew: (v) => `${v}%`, newBook: (v) => v, ticket: cad };

const shown = { m: 0, d: 0, n: 0, y: 0 };
function calc() {
  const v = Object.fromEntries(Object.keys(fmt).map((k) => [k, +$(`#${k}`).value]));
  if (v.appNew < v.appNow) { v.appNew = v.appNow; $('#appNew').value = v.appNow; }
  for (const k of Object.keys(fmt)) document.querySelector(`[data-for="${k}"]`).textContent = fmt[k](v[k]);
  const weeks = 52 / 12;
  const dvi = v.cars * (v.found / 100) * v.recAvg * ((v.appNew - v.appNow) / 100) * weeks;
  const fresh = v.newBook * v.ticket * weeks;
  const target = { m: dvi + fresh, d: dvi, n: fresh, y: (dvi + fresh) * 12 };
  gsap.to(shown, {
    ...target, duration: reduced ? 0 : 0.6, ease: 'power3.out', overwrite: true,
    onUpdate: () => { $('#roiMonth').textContent = cad(shown.m); $('#roiDvi').textContent = cad(shown.d); $('#roiNew').textContent = cad(shown.n); $('#roiYear').textContent = cad(shown.y); },
  });
}
$('#roiForm').addEventListener('input', calc);
calc();

if (!reduced) {
  gsap.from('.p-hero > *', { opacity: 0, y: 40, duration: 1.1, ease: 'expo.out', stagger: 0.1 });
  document.querySelectorAll('.section').forEach((s) => {
    gsap.from(s.children, { opacity: 0, y: 40, duration: 0.9, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: s, start: 'top 80%' } });
  });
}
