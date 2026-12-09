import { weeks, stages, roles, statuses } from './data.js?v=9';
import { person } from './model.js?v=9';

const symbols = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 5h2m4 0h2"/>',
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10H3z"/>',
  board: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 8v8m6-8v5"/>',
  decision: '<path d="M4 20v-3a5 5 0 0 1 5-5h10M4 4v3a5 5 0 0 0 5 5m6-4 4 4-4 4"/>',
  reset: '<path d="M4 12a8 8 0 1 1 2.4 5.7M4 5v7h7"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2m1-15a3 3 0 0 1 0 6m5 9v-2a5 5 0 0 0-3-4.6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  warn: '<path d="m12 4 9 16H3L12 4Zm0 6v4m0 3h.01"/>',
  sparkle: '<path d="M12 2c1 6 3.5 8.5 10 10-6.5 1.5-9 4-10 10-1-6-3.5-8.5-10-10 6.5-1.5 9-4 10-10Z"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
};
export const icon = (name, size = 17) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export const button = (label, action, attrs = '', kind = '') => `<button type="button" class="btn ${kind}" data-action="${action}" ${attrs}>${label}</button>`;
export const textButton = (label, action, attrs = '') => `<button type="button" class="text-btn" data-action="${action}" ${attrs}>${label}</button>`;
export const badge = (label, color = '') => `<span class="badge ${color}">${label}</span>`;
export const badgeContract = (p) => ({
  inquiry: badge('Anfrage'),
  draft: badge('In Vorbereitung', 'yellow'),
  sent: badge('Angebot versandt', 'yellow'),
  confirmed: badge('Auftrag bestätigt', 'green'),
})[p.contract];
export const avatar = (id) => `<span class="avatar" aria-hidden="true">${person(id)?.initials ?? '–'}</span>`;
export const roleLabel = (id) => roles.find((item) => item.id === id)?.label;
export const projectLink = (p) => `<a class="text-btn" href="#projekt/${p.id}">${esc(p.name)}</a>`;
export const date = (value) => value ? new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(value)) : 'Offen';
export const money = (value) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
export const kw = (index) => 'KW ' + String(weeks[index].number).padStart(2, '0');
export const hero = (title, description, actions = '') => `<header class="hero"><div><h1>${title}</h1><p>${description}</p></div>${actions && `<div class="actions">${actions}</div>`}</header>`;
export const panel = (title, body, actions = '', className = '') => `<section class="panel ${className}"><header class="panel-head"><h2>${title}</h2>${actions}</header>${body}</section>`;
export const details = (entries) => `<dl class="details">${entries.map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
export const empty = (message) => `<p class="empty-message">${message}</p>`;
export const option = (value, label, chosen) => `<option value="${esc(value)}"${value === chosen ? ' selected' : ''}>${esc(label)}</option>`;
export const options = (values, chosen) => values.map((value) => option(value, value, chosen)).join('');
export const newRequest = () => button(icon('plus') + ' Neues Projekt anlegen', 'inquiry', '', 'primary');
export const notice = (body, color = '') => `<p class="notice ${color}">${body}</p>`;
export const taskStatus = (task) => badge(task.status, ['', 'blue', 'blue', 'yellow', 'green'][statuses.indexOf(task.status)]);
export const stageName = (index) => stages[index];
export const actionAttrs = (id) => `data-id="${id}"`;
