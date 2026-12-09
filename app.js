import { bindWork, workView, showUploads, clearProjectFiles } from './project-work.js?v=9';
import { bindIntake } from './project-intake.js?v=9';
import { bindFloor } from './floor-view.js?v=9';
import { afterSales, sourceDialog } from './project-sources.js?v=9';
import { projectTypes } from './project-types.js?v=9';
import { packagesFor } from './model.js?v=9';
import { canSign, canStaff, currentPhase, editPhase, phasePlan, signPhase } from './phase-plan.js?v=9';
import { mapHref, phaseSignDialog, phaseView, projectNav } from './phase-view.js?v=9';
import { changeTourPrice, freshTour, loadTour, storeTour, tourPages, tourView } from './tour.js?v=9';
import { archivedProjects, bioSteps, biopackId } from './biopack-data.js?v=9';
import { caseActor, caseData, caseLead, caseParticipants, casePerspective, caseProject, completeCaseStep, projectNumbers, rate, syncCaseBookings } from './biopack-model.js?v=9';
import { advancementDialog, archiveDialog, archiveDocumentDialog, archiveView, bioView, estimateDialog, timeDialog } from './biopack-views.js?v=9';
import { people, seed, statuses, weeks } from './data.js?v=9';
import { addHistory, areaOf, bookingOptions, canClaimTask, confirmDraft, decisionMandate, inCommittee, isConfirmed, loadState, makeProject, moveBooking, moveStage, nextId, occupancy, ownsProject, partnerCandidate, person, project, stepsFor, storageKey, taskCandidates, taskResponsibility, userRoles } from './model.js?v=9';
import { actionAttrs, button, esc, icon, notice } from './ui.js?v=9';
import { calendar, dashboard, decisionsView, layout, projectView, projectsView, whiteboard } from './views.js?v=9';
import { acceptDialog, briefDialog, cellDialog, conflictDialog, decisionDialog, draftDialog, inquiryDialog, newTaskDialog, offerDialog, resetDialog, rolesDialog, simulationDialog, taskDialog } from './dialogs.js?v=9';
import { editAreaDialog, editCommitteeDialog, editProjectOwnerDialog, guideView, internalDialog, organizationView, partnerDialog, processesView, processStepDialog, profileDialog, teamDialog } from './organization-views.js?v=9';

const root = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const pageTitles = {
  demo: 'Shared Leadership · Kurzführung', kalender: 'Projektkalender', dashboard: 'Dashboard', projekte: 'Projekte',
  projekt: 'Projekte', whiteboard: 'Whiteboard', entscheidungen: 'Entscheidungen',
  organisation: 'Organisation', prozesse: 'Prozesse & KI', fuehrung: 'Führung im Alltag', archiv: 'Projektarchiv',
};
const freshPrefs = () => ({ showTentative: true, expanded: new Set(), boardProject: '', boardType: '', boardResponsibility: '', calendarType: '', dashboardWeek: 5, capacityArea: 'cabinet', capacityCompare: false, dashboardTab: 'auslastung', mine: false, bioStep: null, bioTab: 'flow', archiveQuery: '' });
let state = loadState();
let tour = loadTour();
let mapEditor = '';
let dragPerson = null;
let tourReturn = tourPages[0];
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
  let [route, id, section, selectedPhase] = (location.hash.slice(1) || 'demo').split('/');
  if (!Object.hasOwn(pageTitles, route)) route = 'demo';
  if (route === 'demo') {
    document.title = 'Thomas Automation · ' + pageTitles.demo;
    tourReturn = tourPages.includes(id) || id === 'bilanz' ? id : tourPages[0];
    root.innerHTML = tourView(tourReturn, tour);
    return;
  }
  const p = project(state, id);
  function projectPage() {
    if (!p) return projectsView(state);
    if (!section || section==='arbeit' || (p.planSteps && section==='akte')) {
      const idx=/^\d+$/.test(selectedPhase||'')?Number(selectedPhase):undefined;
      return workView(state,p,idx,location.hash.split('/')[4]);
    }
    if (section === 'plan') {
      const picked = /^\d+$/.test(selectedPhase || '') ? Number(selectedPhase) : undefined;
      return phaseView(state,p,picked,mapEditor === p.id + '/' + (picked ?? Math.min(currentPhase(state,p),phasePlan(state,p).length-1)));
    }
    const nav = projectNav(p,p.id === biopackId && prefs.bioTab !== 'flow' ? prefs.bioTab : 'akte',currentPhase(state,p));
    return nav + afterSales(p) + (p.id === biopackId ? bioView(state,prefs) : projectView(state,p));
  }
  const views = {
    kalender: () => calendar(state, prefs), dashboard: () => dashboard(state, prefs), projekte: () => projectsView(state),
    projekt: projectPage, archiv: () => archiveView(state, prefs), whiteboard: () => whiteboard(state, prefs),
    entscheidungen: () => decisionsView(state), organisation: () => organizationView(state),
    prozesse: () => processesView(), fuehrung: () => guideView(state),
  };
  document.title = 'Thomas Automation · ' + (route === 'projekt' && p ? p.name : pageTitles[route]);
  root.innerHTML = layout(state, route, views[route](), tourReturn);
  showUploads(root);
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
  return ownsProject(state, p);
}

function projectAction(p, contract, fn) {
  if (manage(p) && (!contract || p.contract === contract)) fn();
}

function taskById(id) { return state.tasks.find((item) => item.id === id); }
function decisionById(id) { return state.decisions.find((item) => item.id === id); }

function switchRole(id, role) {
  const next = person(id);
  if (!next || !userRoles(state, next.id).includes(role)) return;
  state.actor = next.id;
  state.role = role;
  prefs.mine = false;
  save('Perspektive gewechselt · ' + next.name);
}

function phaseFrom(node) {
  const p = project(state,node.dataset.id);
  const row=p && phasePlan(state,p)[Number(node.dataset.index)];
  return [p,node.dataset.part ? row?.parts.find(item=>item.part===node.dataset.part) : row];
}

function readyForTransition(p) {
  const row = phasePlan(state,p)[currentPhase(state,p)];
  if (row?.signed) return true;
  if (row) {
    if (dialog.open) dialog.close();
    go(mapHref(p,row.index).slice(1));
    showToast('Vor dem Phasenwechsel ist die Freigabe für ' + row.title + ' erforderlich.');
  }
  return false;
}

function applyStaff(node,slot,id) {
  const [p,row] = phaseFrom(node);
  if (!p || !row || !editPhase(state,p,row,slot,id)) {
    showToast('Diese Zuordnung passt nicht zum Fachbereich, Mandat oder Freigabestand.');
    return;
  }
  save('Zuordnung für ' + row.title + ' gespeichert.');
}

const clickActions = {
  'project-source': node => {
    const p = project(state,node.dataset.id);
    const content = p && sourceDialog(state,p,Number(node.dataset.index),node.dataset.source);
    if (content) showDialog(content);
  },
  'after-sales': node => {
    const p = project(state,node.dataset.id);
    if (!p?.completed || p.afterSales) return;
    if (!manage(p) && state.role !== 'executive') {
      showDialog(['Übergabe an After Sales', button('Zur Projektleitung wechseln','pick-role',`data-id="${p.owner}" data-role="project"`)]);
      return;
    }
    p.afterSales = { actor: state.actor, at: new Date().toISOString() };
    p.events.push('Projektakte an After Sales übergeben');
    addHistory(state,{project:p.id,title:'An After Sales übergeben',reason:'Projektakte, Abnahmen und CRM-Vorgang an den Service übergeben.',authority:person(state.actor).name});
    save('Projekt an After Sales übergeben.');
  },
  'map-detail': node => {
    const [p,row] = phaseFrom(node);
    if (!row) return;
    go(mapHref(p,row.index).slice(1));
  },
  'map-edit': node => {
    const [p,row] = phaseFrom(node);
    if (!row || row.past || row.signed) return;
    const key=p.id+'/'+row.index;
    mapEditor=mapEditor===key ? '' : key;
    render();
    root.querySelector('.map-edit select, .map-edit button, [data-action="map-edit"]')?.focus({preventScroll:true});
  },
  'map-sign': node => {
    const [p,row] = phaseFrom(node);
    if (canSign(state,row)) showDialog(phaseSignDialog(p,row));
  },
  'tour-price': (node) => {
    changeTourPrice(tour, Number(node.dataset.price));
    storeTour(tour);
    render();
    root.querySelector('[data-action="tour-price"][aria-pressed="true"]')?.focus({ preventScroll: true });
  },
  'tour-confirm': (node) => {
    if (!tourPages.includes(node.dataset.id) || tour.done.includes(node.dataset.id)) return;
    tour.done.push(node.dataset.id);
    storeTour(tour);
    render();
    root.querySelector('.tour-controls a')?.focus({ preventScroll: true });
  },
  'tour-restart': () => {
    tour = freshTour();
    storeTour(tour);
    go('demo/anfrage');
  },
  'dashboard-tab': (node) => {
    if (!['auslastung', 'arbeit', 'ki'].includes(node.dataset.id)) return;
    prefs.dashboardTab = node.dataset.id;
    render();
    root.querySelector('.work-tabs [aria-pressed="true"]')?.focus({ preventScroll: true });
  },
  role: () => showDialog(rolesDialog(state)),
  'pick-role': (node) => {
    switchRole(node.dataset.id, node.dataset.role);
    if (node.dataset.partnerWeek) showDialog(partnerDialog(state, Number(node.dataset.partnerWeek)));
  },
  reset: () => showDialog(resetDialog()),
  'confirm-reset': async () => {
    let filesCleared=true;
    try{await clearProjectFiles();}catch{filesCleared=false;}
    state = structuredClone(seed);
    prefs = freshPrefs();
    save(filesCleared?'Ausgangsdaten wiederhergestellt.':'Ausgangsdaten wiederhergestellt. Lokale Dateianhänge konnten nicht zurückgesetzt werden.');
    go('dashboard');
    const timeline = root.querySelector('.timeline-scroll');
    if (timeline) timeline.scrollLeft = 0;
    window.scrollTo(0, 0);
  },
  close: () => dialog.close(),
  'go-calendar': () => go('kalender'),
  'go-dashboard': () => go('dashboard'),
  'go-archive': () => { prefs.archiveQuery = ''; go('archiv'); },
  'capacity-area': node => {
    if (!areaOf(node.dataset.id)) return;
    prefs.capacityArea=node.dataset.id;
    render();
    root.querySelector('.capacity-picker [aria-pressed="true"]')?.focus({preventScroll:true});
  },
  'capacity-compare': () => {
    prefs.capacityCompare=!prefs.capacityCompare;
    render();
    root.querySelector('[data-action="capacity-compare"]')?.focus({preventScroll:true});
  },
  'capacity-week': (node) => {
    const week = Number(node.dataset.week);
    if (!weeks[week]) return;
    prefs.dashboardWeek = week;
    render();
    root.querySelector(`[data-action="capacity-week"][data-week="${week}"]`)?.focus({ preventScroll: true });
  },
  'bio-select': (node) => {
    const step = Number(node.dataset.step);
    if (!bioSteps[step]) return;
    prefs.bioStep = step;
    render();
    root.querySelector(`.bio-step-option[data-step="${step}"]`)?.focus({ preventScroll: true });
  },
  'bio-tab': (node) => {
    if (!['flow', 'finance', 'team'].includes(node.dataset.id)) return;
    prefs.bioTab = node.dataset.id;
    render();
    root.querySelector(`[data-action="bio-tab"][data-id="${node.dataset.id}"]`)?.focus({ preventScroll: true });
  },
  'bio-advance': (node) => {
    const cursor = caseData(state).cursor;
    if (Number(node.dataset.step) !== cursor || !bioSteps[cursor]) return;
    if (cursor && (state.actor !== caseActor(state) || state.role !== casePerspective(state, cursor))) return;
    if (readyForTransition(caseProject(state))) showDialog(advancementDialog(state));
  },
  'bio-edit-estimate': () => {
    if (caseData(state).cursor === 4 && state.actor === 'daniel' && state.role === 'employee') showDialog(estimateDialog(state));
  },
  'bio-log': () => {
    const cursor = caseData(state).cursor;
    if (cursor > 0 && cursor < bioSteps.length) showDialog(timeDialog(state));
  },
  'archive-item': (node) => {
    const content = archiveDialog(state, node.dataset.id);
    if (content) showDialog(content);
  },
  'archive-doc': (node) => {
    const content = archiveDocumentDialog(state, node.dataset.id, Number(node.dataset.step));
    if (content) showDialog(content);
  },
  'go-organization': () => go('organisation'),
  'go-guide': () => go('fuehrung'),
  'go-processes': () => go('prozesse'),
  'process-step': (node) => {
    const content = processStepDialog(node.dataset.id, Number(node.dataset.step), state, node.dataset.project);
    if (content) showDialog(content);
  },
  profile: (node) => { if (person(node.dataset.id)) showDialog(profileDialog(state, node.dataset.id, node.dataset.week ? Number(node.dataset.week) : prefs.dashboardWeek)); },
  team: (node) => { if (areaOf(node.dataset.id)) showDialog(teamDialog(state, node.dataset.id)); },
  'edit-area': (node) => { if (state.role === 'executive' && areaOf(node.dataset.id)) showDialog(editAreaDialog(state, node.dataset.id)); },
  'edit-project-owner': (node) => { if (state.role === 'executive' && project(state, node.dataset.id)) showDialog(editProjectOwnerDialog(state, node.dataset.id)); },
  'edit-committee': () => { if (state.role === 'executive') showDialog(editCommitteeDialog(state)); },
  'new-internal': () => { if (state.role === 'project') showDialog(internalDialog()); },
  'show-partner-week': () => { prefs.capacityArea='cabinet'; prefs.dashboardWeek = 2; render(); },
  partner: (node) => showDialog(partnerDialog(state, Number(node.dataset.week))),
  'go-projects': () => go('projekte'),
  'go-project': (node) => go('projekt/' + node.dataset.id),
  'go-decisions': () => go('entscheidungen'),
  'go-board': () => { prefs.boardProject = ''; prefs.boardType = ''; prefs.boardResponsibility = ''; go('whiteboard'); },
  'project-board': (node) => { prefs.boardProject = node.dataset.id; prefs.boardType = ''; prefs.boardResponsibility = ''; go('whiteboard'); },
  expand: (node) => {
    const key = node.dataset.id;
    if (prefs.expanded.has(key)) prefs.expanded.delete(key);
    else prefs.expanded.add(key);
    render();
    root.querySelector(`[data-action="expand"][data-id="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  },
  inquiry: () => openIntake(),
  'use-inquiry': () => { if (state.role === 'project') showDialog(inquiryDialog(false, true)); },
  'custom-inquiry': () => { if (state.role === 'project') showDialog(inquiryDialog(true)); },
  draft: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'inquiry', () => readyForTransition(p) && showDialog(draftDialog(p)));
  },
  brief: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, '', () => showDialog(briefDialog(p)));
  },
  offer: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'draft', () => readyForTransition(p) && showDialog(offerDialog(state, p)));
  },
  accept: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'sent', () => readyForTransition(p) && showDialog(acceptDialog(state, p)));
  },
  'confirm-accept': (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'sent', () => {
      if (!readyForTransition(p)) return;
      p.contract = 'confirmed';
      p.stage = 3;
      p.events.push('Angebot angenommen und Kapazitäten bestätigt');
      save('Auftrag und Kapazitäten bestätigt.');
    });
  },
  stage: (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'confirmed', () => {
      if (p.stage >= stepsFor(p).length - 1 || !readyForTransition(p)) return;
      showDialog(['Projektphase wechseln', notice('Nächste Phase: ' + esc(stepsFor(p)[p.stage + 1].title)) + button('Phase bestätigen', 'confirm-stage', actionAttrs(p.id), 'primary')]);
    });
  },
  'confirm-stage': (node) => {
    const p = project(state, node.dataset.id);
    projectAction(p, 'confirmed', () => {
      if (p.stage >= stepsFor(p).length - 1 || !readyForTransition(p)) return;
      moveStage(p);
      save('Projektphase aktualisiert.');
    });
  },
  'new-task': (node) => {
    const p = project(state, node.dataset.id);
    if (manage(p)) showDialog(newTaskDialog(p));
  },
  task: (node) => {
    const task = taskById(node.dataset.id);
    if (task) showDialog(taskDialog(state, task));
  },
  claim: (node) => {
    const task = taskById(node.dataset.id);
    if (!canClaimTask(state, task)) return;
    task.owner = state.actor;
    task.status = 'Übernommen';
    save('Aufgabe übernommen.', { close: false });
    showDialog(taskDialog(state, task));
  },
  'request-review': (node) => {
    const task = taskById(node.dataset.id);
    if (!task || taskResponsibility(task) !== 'technical' || (task.owner !== state.actor && !manage(project(state, task.project)))) return;
    let review = state.decisions.find((item) => item.task === task.id);
    if (review && review.status !== 'rejected') return;
    if (review) {
      review.status = 'open';
      delete review.reason;
      delete review.actor;
    } else {
      review = { id: nextId(), project: task.project, task: task.id, kind: 'technical', title: 'Fachprüfung · ' + task.title, detail: task.result, status: 'open' };
      state.decisions.push(review);
    }
    task.status = 'Klärungsbedarf';
    save('Fachprüfung angefragt.', { close: false });
    showDialog(decisionDialog(state, review));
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
    if (inCommittee(state)) showDialog(conflictDialog(state, node.dataset.id, Number(node.dataset.week), 'committee'));
  },
};

const required = (values) => values.every((value) => typeof value === 'string' && value.trim().length > 0);
const trim = (data, key) => String(data.get(key) || '').trim();

const submitActions = {
  'map-assign': (form, data) => applyStaff(form,form.dataset.slot,trim(data,'person')),
  'map-sign': (form,data) => {
    const [p,row] = phaseFrom(form);
    if (!p || !row || !signPhase(state,p,row,trim(data,'note'))) return 'Prüfvermerk und Freigaberecht prüfen.';
    mapEditor='';
    save('Freigabe dokumentiert · ' + row.title);
  },
  'archive-search': (form, data) => {
    prefs.archiveQuery = trim(data, 'query');
    render();
    root.querySelector('.archive-search input')?.focus({ preventScroll: true });
  },
  'bio-estimate': (form, formData) => {
    const data = caseData(state);
    if (data.cursor !== 4 || state.actor !== 'daniel' || state.role !== 'employee') return;
    const refs = [...new Set(formData.getAll('ref'))].filter((id) => archivedProjects.some((item) => item.id === id));
    const price = Number(formData.get('price'));
    if (!refs.length || !Number.isFinite(price) || price <= 0) return 'Wähle mindestens eine Referenz und gib einen Preis ein.';
    data.refs = refs;
    data.price = price;
    syncCaseBookings(state);
    save('Kalkulation und Kapazitätsvorschau aktualisiert.');
  },
  'bio-advance': (form, formData) => {
    const cursor = caseData(state).cursor;
    if (cursor !== Number(form.dataset.step)) return;
    const note = trim(formData, 'note');
    const brief = trim(formData, 'brief');
    if ([9,13,16].includes(cursor) && !note) return 'Dokumentiere die Kundenbestätigung und den freigegebenen Stand.';
    if (cursor === 5 && !note) return 'Dokumentiere die Freigabe mit einem kurzen Vermerk.';
    if (cursor === 2 && !brief) return 'Erfasse das bestätigte Lastenheft.';
    if (!readyForTransition(caseProject(state))) return;
    if (!completeCaseStep(state, state.actor, state.role, trim(formData, 'lead'), note)) return 'Wechsle vor der Bestätigung zur zuständigen Perspektive.';
    if (cursor === 2) caseProject(state).brief = brief;
    prefs.bioStep = null;
    if(location.hash.includes('/arbeit/'))go('projekt/'+biopackId);
    save(cursor === bioSteps.length - 1 ? 'Abschlussakte im Projektarchiv gespeichert.' : 'Schritt abgeschlossen.');
  },
  'bio-log': (form, formData) => {
    const data = caseData(state);
    if (data.cursor === 0 || data.cursor >= bioSteps.length) return;
    const step = Number(formData.get('step'));
    const member = trim(formData, 'member');
    const when = trim(formData, 'date');
    const work = Number(formData.get('hours'));
    const note = trim(formData, 'note');
    const manages = (data.cursor >= 8 && state.actor === caseLead(state) && state.role === 'project') || (data.cursor < 8 && state.actor === 'daniel');
    if (step < 1 || step > data.cursor || !Number.isInteger(step) || !caseParticipants(state).includes(member) || (!manages && member !== state.actor) ||
      !Number.isFinite(work) || work < .25 || work > 12 || !when || !note) return 'Prüfe Person, Zeitraum und Tätigkeit.';
    data.records.push({ step, person: member, hours: work, date: when, note, amount: Math.round(work * rate(member)) });
    caseProject(state).actual = projectNumbers(state).actual;
    save('Projektzeit gespeichert.');
  },
  'edit-area': (form, data) => {
    if (state.role !== 'executive') return;
    const area = areaOf(form.dataset.id);
    const lead = trim(data, 'lead');
    const deputy = trim(data, 'deputy');
    const mandate = trim(data, 'mandate');
    const eligible = (id) => area.id === 'training' ? ['mechanics', 'cabinet', 'engineering'].includes(person(id)?.area) : person(id)?.area === area.id;
    if (!eligible(lead) || (deputy && (!eligible(deputy) || deputy === lead)) || !mandate) return 'Wähle passende Personen und beschreibe den Entscheidungsrahmen. Die Vertretung muss eine andere Person sein.';
    state.organization.areas[area.id] = { lead, deputy, mandate };
    addHistory(state, { title: 'Fachmandat aktualisiert · ' + area.name, reason: person(lead).name + ' · ' + mandate, authority: 'Geschäftsführung' });
    save('Fachmandat gespeichert.');
  },
  'edit-project-owner': (form, data) => {
    if (state.role !== 'executive') return;
    const id=trim(data,'owner'), p=project(state,form.dataset.id);
    if (!p || !person(id)) return;
    if (id===p.owner) { dialog.close();return; }
    if (!chooseFloorLead(p.id,id)) return 'Die Projektleitung kann hier nicht mehr geändert werden.';
  },
  'edit-committee': (form, data) => {
    if (state.role !== 'executive') return;
    const ids = [...new Set(data.getAll('member'))];
    const eligible = new Set([...state.projects.map((p) => p.owner), ...state.organization.committee]);
    if (ids.length < 2 || ids.some((id) => !eligible.has(id))) return 'Wähle mindestens zwei berechtigte Personen aus.';
    state.organization.committee = ids;
    addHistory(state, { title: 'Koordinationsgremium neu besetzt', reason: ids.map((id) => person(id).name).join(', '), authority: 'Geschäftsführung' });
    save('Besetzung gespeichert.');
  },
  'internal-project': (form, data) => {
    if (state.role !== 'project') return;
    const [name, goal, due] = ['name', 'goal', 'due'].map((key) => trim(data, key));
    if (!required([name, goal, due])) return 'Bitte alle Angaben ausfüllen.';
    const p = makeProject(state.actor, { name, client: 'Thomas Automation', goal, due });
    Object.assign(p, { type: 'internal', workflow: 'internal', contract: 'confirmed', stage: 3, brief: goal, risk: 'Abhängigkeiten der beteiligten Fachbereiche klären.', events: ['Interner Projektauftrag angelegt'], phases: [{ stage: 3, start: 0, end: 0 }] });
    state.projects.push(p);
    save('Internes Projekt angelegt.');
    go('projekt/' + p.id);
  },
  partner: (form, data) => {
    const week = Number(form.dataset.week);
    const suggestion = partnerCandidate(state, week);
    if (!suggestion || !ownsProject(state, suggestion.p)) return 'Die Kapazität oder das Projektmandat hat sich geändert. Öffne den aktuellen Vorschlag.';
    if (!data.has('approved')) return 'Bestätige die Abstimmung mit Partner und Schaltschrankbau.';
    const { p, person: member, hours } = suggestion;
    state.bookings.push({ id: 'partner-extra-' + week, project: p.id, person: member.id, week, hours, label: 'Zusätzliche Inbetriebnahme beim Partner' });
    p.phases.push({ stage: 6, start: week, end: week });
    addHistory(state, { project: p.id, title: 'Partner-Einsatz bestätigt', reason: member.name + ' übernimmt ' + hours + ' h in KW ' + weeks[week].number + ' nach Abstimmung mit Partner und Schaltschrankbau.', authority: 'Projektverantwortung' });
    save('Partner-Einsatz eingeplant.');
  },
  'create-inquiry': (form, data) => {
    if (state.role !== 'project') return;
    const [name, client, goal, due] = ['name', 'client', 'goal', 'due'].map((key) => trim(data, key));
    if (!required([name, client, goal, due])) return 'Bitte alle Angaben ausfüllen.';
    const fromSample = form.dataset.sample === 'true';
    if (fromSample && state.projects.some((item) => item.fromSample)) return 'Die vorbereitete Anfrage ist bereits erfasst.';
    const p = makeProject(state.actor, { name, client, goal, due, fromSample });
    const kind = trim(data, 'kind');
    if (!Object.hasOwn(projectTypes, kind) || kind === 'internal') return 'Wähle eine externe Projektart.';
    p.kind = kind;
    p.workflow = projectTypes[kind].workflow;
    if (kind === 'custom') {
      const phases = trim(data, 'phases').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      if (!phases.length || phases.length > 24 || phases.some(s => s.length > 90)) return 'Gib 1 bis 24 Phasen mit jeweils höchstens 90 Zeichen an.';
      p.customPhases = phases;
    }
    state.projects.push(p);
    save('Kundenanfrage erfasst.');
    go('projekt/' + p.id);
  },
  draft: (form, data) => {
    const p = project(state, form.dataset.id);
    if (!manage(p) || p.contract !== 'inquiry' || !readyForTransition(p)) return;
    const brief = trim(data, 'brief');
    const packages = packagesFor(p).map(({ stage }, index) => ({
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
    if (!manage(p) || p.contract !== 'draft' || !readyForTransition(p)) return;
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
  'new-task': (form, data) => {
    const p = project(state, form.dataset.id);
    if (!manage(p)) return;
    const [title, result, mandate, due] = ['title', 'result', 'mandate', 'due'].map((key) => trim(data, key));
    const area = areaOf(trim(data, 'area'));
    const responsibility = trim(data, 'responsibility');
    if (!area || !required([title, result, mandate, due]) || !['execution', 'project', 'technical'].includes(responsibility)) return 'Bitte ergänze alle Pflichtangaben.';
    state.tasks.push({ id: nextId(), project: p.id, title, result, mandate, due, responsibility, department: responsibility === 'project' ? person(p.owner).department : area.name, hours: Number(data.get('hours')), status: 'Offen', owner: '', priority: 'Normal', process: p.workflow, step: currentPhase(state,p) });
    save('Aufgabe ins Whiteboard gestellt.');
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
    if (status !== 'Offen' && (!owner || !taskCandidates(state, task).some((item) => item.id === owner))) return 'Bitte eine Person auswählen, die für diese Verantwortung berechtigt ist.';
    if (status === 'Abgeschlossen' && taskResponsibility(task) === 'technical' && !state.decisions.some((item) => item.task === task.id && item.status === 'approved')) return 'Für den Abschluss ist die fachliche Freigabe erforderlich.';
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
    if (state.role !== 'project' || (committee && !inCommittee(state)) ||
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
    if (decision.kind === 'technical') taskById(decision.task).status = outcome === 'approved' ? 'Abgeschlossen' : 'Klärungsbedarf';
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

root.addEventListener('dragstart', event => {
  const chip = event.target.closest('[data-drag-person]');
  if (!chip || !event.dataTransfer) return;
  dragPerson = { id:chip.dataset.dragPerson, project:chip.dataset.project };
  event.dataTransfer.setData('text/plain',dragPerson.id);
  event.dataTransfer.effectAllowed='move';
  for (const zone of root.querySelectorAll('[data-drop-slot]')) {
    const [p,row]=phaseFrom(zone);
    const allowed=zone.dataset.dropSlot==='worker' ? row?.candidates.some(m=>m.id===dragPerson.id) : row?.reviewers.includes(dragPerson.id);
    if (allowed && p.id === dragPerson.project && canStaff(state,p) && !row.past && !row.signed) zone.classList.add('map-drop-ok');
  }
});
root.addEventListener('dragover',event=>{
  if (dragPerson && event.target.closest('.map-drop-ok')) { event.preventDefault(); event.dataTransfer.dropEffect='move'; }
});
root.addEventListener('drop',event=>{
  const zone=event.target.closest('.map-drop-ok');
  if (zone && dragPerson && zone.dataset.id===dragPerson.project) {
    event.preventDefault();
    applyStaff(zone,zone.dataset.dropSlot,dragPerson.id);
  }
  dragPerson=null;
});
root.addEventListener('dragend',()=>{
  dragPerson=null;
  root.querySelectorAll('.map-drop-ok').forEach(zone=>zone.classList.remove('map-drop-ok'));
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
  if (!field || field === 'inquiry-kind') return;
  if (field === 'map-phase') {
    const p = project(state,event.target.dataset.id);
    if (p) go(mapHref(p,Number(event.target.value)).slice(1));
    return;
  }
  if (field === 'pick-role') {
    if (event.target.value) switchRole(event.target.value, event.target.dataset.role);
    return;
  }
  if (field === 'tentative') prefs.showTentative = event.target.checked;
  if (field === 'mine') prefs.mine = event.target.checked;
  if (['boardProject', 'boardType', 'boardResponsibility', 'calendarType'].includes(field)) prefs[field] = event.target.value;
  if (field === 'dashboardWeek') prefs.dashboardWeek = Number(event.target.value);
  render();
  root.querySelector(`[data-field="${field}"]`)?.focus({ preventScroll: true });
});

dialog.addEventListener('change', event => {
  const field=event.target.form?.querySelector('[data-custom-phases]');
  if (event.target.name === 'kind' && field) field.hidden = event.target.value !== 'custom';
});

dialog.addEventListener('close', () => {
  if (!dialog.open && dialogSource?.isConnected) dialogSource.focus();
});
function applyProjectShortcut() {
  const [route, id, section] = location.hash.slice(1).split('/');
  if (route !== 'projekt' || id !== biopackId || !section) return;
  if (['team', 'finance'].includes(section)) prefs.bioTab = section;
  else if (/^\d+$/.test(section) && bioSteps[Number(section)]) {
    prefs.bioTab = 'flow';
    prefs.bioStep = Number(section);
  }
}

window.addEventListener('hashchange', () => {
  if (dialog.open) dialog.close();
  window.scrollTo(0, 0);
  applyProjectShortcut();
  render();
  if (/^#projekt\/[^/]+\/plan\/\d+$/.test(location.hash)) root.querySelector('#phase-detail')?.focus();
  else root.querySelector('.tour-main')?.focus({ preventScroll: true });
});
window.addEventListener('storage', (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  state = loadState();
  if (dialog.open) dialog.close();
  render();
});
const openIntake=bindIntake(dialog,showDialog,()=>state,save,go);
bindWork(root,()=>state,save,go);
const chooseFloorLead=bindFloor(root,dialog,()=>state,render,save,showDialog);
applyProjectShortcut();
render();
