import { draftPackages, people, seed, stages, statuses, weeks } from './data.js';
import { addHistory, bookingOptions, confirmDraft, decisionMandate, isConfirmed, loadState, makeProject, moveBooking, moveStage, occupancy, person, project, storageKey } from './model.js';
import { actionAttrs, button, esc, icon, notice, stageName } from './ui.js';
import { calendar, dashboard, decisionsView, layout, projectView, projectsView, whiteboard } from './views.js';
import { acceptDialog, briefDialog, cellDialog, conflictDialog, decisionDialog, draftDialog, inquiryDialog, offerDialog, resetDialog, rolesDialog, simulationDialog, taskDialog } from './dialogs.js';

const root = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const pageTitles = {
  kalender: 'Projektkalender', dashboard: 'Dashboard', projekte: 'Projekte',
  projekt: 'Projekte', whiteboard: 'Whiteboard', entscheidungen: 'Entscheidungen',
};
const freshPrefs = () => ({ showTentative: true, expanded: new Set(), boardProject: '', mine: false });
let state = loadState();
let prefs = freshPrefs();
let toastTimer;
let dialogSource;

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 4500);
}

function showDialog([title, html]) {
  if (!dialog.open) dialogSource = document.activeElement;
  dialog.innerHTML = `<header class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>${button(icon('x'), 'close', 'aria-label="Dialog schließen"', 'icon')}</header><div class="dialog-inner">${html}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('.dialog-head button').focus();
  dialog.scrollTop = 0;
}

function render() {
  const horizontal = root.querySelector('.timeline-scroll')?.scrollLeft || 0;
  let [route, id] = (location.hash.slice(1) || 'kalender').split('/');
  if (!Object.hasOwn(pageTitles, route)) route = 'kalender';
  const p = project(state, id);
  const views = {
    kalender: () => calendar(state, prefs), dashboard: () => dashboard(state), projekte: () => projectsView(state),
    projekt: () => p ? projectView(state, p) : projectsView(state), whiteboard: () => whiteboard(state, prefs),
    entscheidungen: () => decisionsView(state),
  };
  document.title = 'DRS · ' + (route === 'projekt' && p ? p.name : pageTitles[route]);
  root.innerHTML = layout(state, route, views[route]());
  const timeline = root.querySelector('.timeline-scroll');
  if (timeline) timeline.scrollLeft = horizontal;
}

function save(message, { close = true } = {}) {
  let stored = true;
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { stored = false; }
  if (close && dialog.open) dialog.close();
  render();
  if (message) showToast(stored ? message : message + ' Dieser Browser blockiert die Speicherung.');
}

function go(route) {
  if (dialog.open) dialog.close();
  if (location.hash === '#' + route) render();
  else location.hash = route;
}

function manage(p) {
  return p && state.role === 'project' && state.actor === p.owner;
}

function projectAction(p, contract, fn) {
  if (manage(p) && (!contract || p.contract === contract)) fn();
}

function taskById(id) { return state.tasks.find((item) => item.id === id); }
function decisionById(id) { return state.decisions.find((item) => item.id === id); }

const clickActions = {
  role: () => showDialog(rolesDialog(state)),
  'pick-role': (node) => {
    const next = person(node.dataset.id);
    if (!next) return;
    state.actor = next.id;
    state.role = next.role;
    prefs.mine = false;
    save('Perspektive gewechselt · ' + next.name);
  },
  reset: () => showDialog(resetDialog()),
  'confirm-reset': () => {
    state = structuredClone(seed);
    prefs = freshPrefs();
    save('Ausgangsdaten wiederhergestellt.');
    go('kalender');
    const timeline = root.querySelector('.timeline-scroll');
    if (timeline) timeline.scrollLeft = 0;
    window.scrollTo(0, 0);
  },
  close: () => dialog.close(),
  'go-calendar': () => go('kalender'),
  'go-projects': () => go('projekte'),
  'go-project': (node) => go('projekt/' + node.dataset.id),
  'go-decisions': () => go('entscheidungen'),
  'go-board': () => { prefs.boardProject = ''; go('whiteboard'); },
  'project-board': (node) => { prefs.boardProject = node.dataset.id; go('whiteboard'); },
  expand: (node) => {
    const key = node.dataset.id;
    if (prefs.expanded.has(key)) prefs.expanded.delete(key);
    else prefs.expanded.add(key);
    render();
    root.querySelector(`[data-action="expand"][data-id="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  },
  inquiry: () => { if (state.role === 'project') showDialog(inquiryDialog(state.projects.some((item) => item.fromSample))); },
  'use-inquiry': () => { if (state.role === 'project') showDialog(inquiryDialog(false, true)); },
  'custom-inquiry': () => { if (state.role === 'project') showDialog(inquiryDialog(true)); },
  draft: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'inquiry', () => showDialog(draftDialog(p)));
  },
  brief: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, '', () => showDialog(briefDialog(p)));
  },
  offer: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'draft', () => showDialog(offerDialog(state, p)));
  },
  accept: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'sent', () => showDialog(acceptDialog(state, p)));
  },
  'confirm-accept': (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'sent', () => {
      p.contract = 'confirmed';
      p.stage = 3;
      p.events.push('Angebot angenommen und Kapazitäten bestätigt');
      save('Auftrag und Kapazitäten bestätigt.');
    });
  },
  stage: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'confirmed', () => {
      if (p.stage >= 7) return;
      showDialog(['Projektphase wechseln', notice('Nächste Phase: ' + stageName(p.stage + 1)) + button('Phase bestätigen', 'confirm-stage', actionAttrs(p.id), 'primary')]);
    });
  },
  'confirm-stage': (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'confirmed', () => {
      if (p.stage >= 7) return;
      moveStage(p);
      save('Projektphase aktualisiert.');
    });
  },
  task: (node) => {
    const task = taskById(node.dataset.id);
    if (task) showDialog(taskDialog(state, task));
  },
  claim: (node) => {
    const task = taskById(node.dataset.id);
    if (state.role !== 'employee' || !task || task.owner || task.status !== 'Offen' || task.department !== person(state.actor).department) return;
    task.owner = state.actor;
    task.status = 'Übernommen';
    save('Aufgabe übernommen.', { close: false });
    showDialog(taskDialog(state, task));
  },
  decision: (node) => {
    const decision = decisionById(node.dataset.id);
    if (decision) showDialog(decisionDialog(state, decision));
  },
  cell: (node) => showDialog(cellDialog(state, node.dataset.id, Number(node.dataset.week), prefs.showTentative)),
  simulate: () => { if (state.role === 'project') showDialog(simulationDialog(state)); },
  'confirm-simulate': () => {
    if (state.role !== 'project') return;
    const item = state.bookings.find((booking) => booking.id === 'vega-site');
    if (item.week !== 7) return;
    moveBooking(state, item, 6);
    addHistory(state, { project: 'p2', title: 'Vega-Einsatz für die Vorführung vorgezogen', reason: 'Einsatz aus KW 09 in KW 08 verschoben, um die Überlast aus zwei bestätigten Aufträgen zu zeigen.', authority: 'Demo-Szenario' });
    save('Beispielüberlast eingeplant.');
  },
  conflict: (node) => showDialog(conflictDialog(state, node.dataset.id, Number(node.dataset.week))),
  agreement: (node) => showDialog(conflictDialog(state, node.dataset.id, Number(node.dataset.week), 'agreement')),
  committee: (node) => {
    if (state.role === 'project' && person(state.actor).committee) showDialog(conflictDialog(state, node.dataset.id, Number(node.dataset.week), 'committee'));
  },
};

const required = (values) => values.every((value) => typeof value === 'string' && value.trim().length > 0);
const trim = (data, key) => String(data.get(key) || '').trim();

const submitActions = {
  'create-inquiry': (form, data) => {
    if (state.role !== 'project') return;
    const [name, client, goal, due] = ['name', 'client', 'goal', 'due'].map((key) => trim(data, key));
    if (!required([name, client, goal, due])) return 'Bitte alle Angaben ausfüllen.';
    const fromSample = form.dataset.sample === 'true';
    if (fromSample && state.projects.some((item) => item.fromSample)) return 'Die vorbereitete Anfrage ist bereits erfasst.';
    const p = makeProject(state.actor, { name, client, goal, due, fromSample });
    state.projects.push(p);
    save('Kundenanfrage erfasst.');
    go('projekt/' + p.id);
  },
  draft: (form, data) => {
    const p = project(state, form.dataset.id);
    if (!manage(p) || p.contract !== 'inquiry') return;
    const brief = trim(data, 'brief');
    const packages = draftPackages.map(({ stage }, index) => ({
      stage, title: trim(data, 'title-' + index), result: trim(data, 'result-' + index),
      person: trim(data, 'person-' + index), week: Number(data.get('week-' + index)), hours: Number(data.get('hours-' + index)),
    }));
    if (!brief || packages.some((item) => !required([item.title, item.result]))) return 'Bitte Lastenheft, Arbeitspakete und Ergebnisse ausfüllen.';
    if (packages.some((item, index) => index > 0 && item.week < packages[index - 1].week)) return 'Die Einsatzwochen müssen der Reihenfolge der Projektphasen folgen.';
    confirmDraft(state, p, brief, packages);
    save('Lastenheft bestätigt und Arbeitspakete angelegt.');
  },
  brief: (form, data) => {
    const p = project(state, form.dataset.id);
    if (!manage(p) || p.contract === 'inquiry') return;
    const brief = trim(data, 'brief');
    if (!brief) return 'Bitte ein Lastenheft eingeben.';
    p.brief = brief;
    p.events.push('Lastenheft bearbeitet');
    save('Lastenheft gespeichert.');
  },
  offer: (form, data) => {
    const p = project(state, form.dataset.id);
    if (!manage(p) || p.contract !== 'draft') return;
    p.planned = Number(data.get('planned'));
    p.limit = Number(data.get('limit'));
    for (const item of state.bookings.filter((booking) => booking.project === p.id)) {
      item.hours = Number(data.get('booking-' + item.id));
      const task = taskById(item.task);
      if (task) task.hours = item.hours;
    }
    p.stage = 2;
    p.contract = 'sent';
    p.events.push('Angebot als versandt markiert und vorläufige Kapazitäten hinterlegt');
    save('Angebotsversand vermerkt.');
  },
  task: (form, data) => {
    const task = taskById(form.dataset.id);
    if (!task) return;
    const manager = manage(project(state, task.project));
    if (!manager && (task.owner !== state.actor || state.role === 'executive')) return;
    let status = trim(data, 'status');
    let owner = manager ? trim(data, 'owner') : task.owner;
    if (!statuses.includes(status)) return 'Bitte einen Status auswählen.';
    if (status === 'Offen' && manager && owner && !task.owner) status = 'Übernommen';
    if (status === 'Offen') owner = '';
    if (status !== 'Offen' && (!owner || person(owner)?.department !== task.department)) return 'Bitte eine verantwortliche Person aus dem Fachbereich auswählen.';
    if (status === 'Abgeschlossen' && state.decisions.some((item) => item.task === task.id && item.status !== 'approved')) return 'Für den Abschluss ist die fachliche Freigabe erforderlich.';
    task.owner = owner;
    task.status = status;
    save('Aufgabe gespeichert.');
  },
  move: (form, data) => {
    const [id, target] = trim(data, 'move').split('|');
    const item = state.bookings.find((booking) => booking.id === id);
    const week = Number(form.dataset.week);
    const reason = trim(data, 'reason');
    const committee = form.dataset.mode === 'committee';
    if (state.role !== 'project' || (committee && !person(state.actor).committee) ||
      (!committee && !manage(project(state, item?.project)))) return;
    if (!reason || !data.has('authorized')) return 'Begründung und gemeinsame Bestätigung sind erforderlich.';
    if (!item || !item.flexible || !isConfirmed(state, item) || item.person !== form.dataset.id || item.week !== week) return 'Der Einsatz gehört inzwischen zu einer anderen Planung.';
    const load = occupancy(state, week, [item.person], false);
    const destination = bookingOptions(state, item).find((candidate) => candidate.index === Number(target));
    if (load.hours <= load.capacity || !destination) return 'Der Konflikt oder die Zielkapazität hat sich geändert. Bitte öffne den aktuellen Kalender.';
    moveBooking(state, item, destination.index);
    addHistory(state, {
      project: item.project, title: item.label + ' umgeplant',
      reason: `KW ${weeks[week].number} → KW ${destination.number}. ${reason}`,
      authority: committee ? 'Koordinationsgremium' : 'Projektverantwortliche im Einvernehmen',
    });
    save('Umplanung übernommen und Entscheidung dokumentiert.');
    showDialog(cellDialog(state, item.person, week, prefs.showTentative));
  },
  decision: (form, data) => {
    const decision = decisionById(form.dataset.id);
    if (!decision || decision.status !== 'open') return;
    const rule = decisionMandate(state, decision);
    const reason = trim(data, 'reason');
    const outcome = trim(data, 'outcome');
    if (!rule.allowed) return;
    if (!reason || !['approved', 'rejected'].includes(outcome)) return 'Bitte begründe den Beschluss.';
    decision.reason = reason;
    decision.status = outcome;
    decision.actor = state.actor;
    const p = project(state, decision.project);
    if (outcome === 'approved' && decision.kind === 'budget') p.planned += decision.amount;
    if (outcome === 'approved' && decision.kind === 'customer') p.due = decision.proposedDue;
    if (outcome === 'approved' && decision.kind === 'technical') taskById(decision.task).status = 'Abgeschlossen';
    addHistory(state, { project: p.id, title: decision.title + ' · ' + (outcome === 'approved' ? 'bestätigt' : 'abgelehnt'), reason, authority: rule.role });
    save('Beschluss dokumentiert.');
  },
};

document.addEventListener('click', (event) => {
  const node = event.target.closest('[data-action]');
  if (node) clickActions[node.dataset.action]?.(node);
  if (dialog.open && event.target.closest('a[href^="#"]')) dialog.close();
  if (event.target.closest('.skip')) {
    event.preventDefault();
    root.querySelector('main').setAttribute('tabindex', '-1');
    root.querySelector('main').focus();
  }
});

document.addEventListener('submit', (event) => {
  const { target } = event;
  if (!target.dataset.form) return;
  event.preventDefault();
  const error = submitActions[target.dataset.form]?.(target, new FormData(target));
  if (error) {
    const message = target.querySelector('.form-error');
    message.textContent = error;
    message.hidden = false;
    message.scrollIntoView({ block: 'nearest' });
  }
});

document.addEventListener('change', (event) => {
  const field = event.target.dataset.field;
  if (!field) return;
  if (field === 'tentative') prefs.showTentative = event.target.checked;
  if (field === 'mine') prefs.mine = event.target.checked;
  if (field === 'boardProject') prefs.boardProject = event.target.value;
  render();
  root.querySelector(`[data-field="${field}"]`)?.focus({ preventScroll: true });
});

dialog.addEventListener('close', () => {
  if (!dialog.open && dialogSource?.isConnected) dialogSource.focus();
});
window.addEventListener('hashchange', () => {
  if (dialog.open) dialog.close();
  window.scrollTo(0, 0);
  render();
});
window.addEventListener('storage', (event) => {
  if (event.key !== storageKey) return;
  state = loadState();
  if (dialog.open) dialog.close();
  render();
});
render();
