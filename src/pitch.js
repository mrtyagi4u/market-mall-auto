import './style.css';
import './pitch.css';
import { icon } from './data.js';

document.querySelectorAll('[data-icon]').forEach((el) => {
  el.innerHTML = icon(el.dataset.icon);
  el.classList.add('ico');
});

const cad = { format: (n) => 'C$' + Math.round(n).toLocaleString('en-CA') };
const num = (id) => {
  const v = parseFloat(document.getElementById(id).value);
  return Number.isFinite(v) && v > 0 ? v : 0;
};

function calc() {
  const time = (num('cHours') * num('cRate') * 52) / 12;
  const gross = num('cJobs') * num('cTicket');
  const contrib = (gross * Math.min(num('cMargin'), 100)) / 100;
  document.getElementById('oTime').textContent = cad.format(time);
  document.getElementById('oGross').textContent = cad.format(gross);
  document.getElementById('oContrib').textContent = cad.format(contrib);
}

document.querySelectorAll('#calc input').forEach((i) => i.addEventListener('input', calc));
calc();
