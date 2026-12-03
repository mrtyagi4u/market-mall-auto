import './style.css';
import './pitch.css';
import { icon } from './data.js';

document.querySelectorAll('[data-icon]').forEach((el) => {
  el.innerHTML = icon(el.dataset.icon);
  el.classList.add('ico');
});
