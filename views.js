import { projectTypes } from './project-types.js?v=7';
import { bioSteps } from './biopack-data.js?v=7';
import { caseData } from './biopack-model.js?v=7';
import { phaseNotice } from './phase-view.js?v=7';
import { biopackId } from './biopack-data.js?v=7';
import { areas, statuses, weeks } from './data.js?v=7';
import { areaOf, canClaimTask, confirmedIssues, decisionMandate, hasAreaMandate, loadSignal, membersOf, occupancy, operations, ownsProject, person, problem, project, projectTeam, responsibilityLabels, stepsFor, taskResponsibility } from './model.js?v=7';
import { aiPanel, areaBadge, businessLegend, capacityDashboard, guidePanel, light, projectAccent, projectBadge } from './organization-views.js?v=7';
import { actionAttrs, avatar, badge, badgeContract, button, date, details, empty, esc, hero, icon, kw, money, newRequest, option, panel, projectLink, roleLabel, taskStatus, textButton } from './ui.js?v=7';

const navGroups = [
  ['Planung', [['dashboard', 'Dashboard', 'dashboard'], ['kalender', 'Projektkalender', 'calendar'], ['projekte', 'Projekte', 'folder'], ['whiteboard', 'Whiteboard', 'board']]],
  ['Verantwortung', [['organisation', 'Organisation', 'people'], ['entscheidungen', 'Entscheidungen', 'decision'], ['fuehrung', 'Führung im Alltag', 'info']]],
  ['Wissen', [['archiv', 'Projektarchiv', 'folder'], ['prozesse', 'Prozesse & KI', 'sparkle']]],
];

export function layout(state, route, body, tourReturn = 'anfrage') {
  const who = person(state.actor);
  const page = navGroups.flatMap(([, items]) => items).find(([key]) => key === route)?.[1] || 'Projekte';
  return `<div class="shell"><aside class="sidebar">
    <a class="brand" href="#demo" aria-label="Thomas Automation · Zur Kurzführung"><img src="./favicon.svg" alt=""><div><strong>Thomas Automation</strong><span>Dynamic Responsibility System</span></div></a>
    <nav class="nav" aria-label="Hauptnavigation"><a class="nav-tour" href="#demo/${tourReturn}" title="Zur Kurzführung">${icon('decision')}<span>Zur Kurzführung</span></a>
    ${navGroups.map(([group, items]) => `<div class="nav-group"><small>${group}</small>${items.map(([key, label, glyph]) => `<a href="#${key}" aria-label="${label}" title="${label}" ${page === label ? 'aria-current="page"' : ''}>${icon(glyph)}<span>${label}</span></a>`).join('')}</div>`).join('')}</nav>
    <div class="side-bottom"><div class="side-note"><strong>Demo-Arbeitsbereich</strong>Personen und Projektbeispiele sind fiktiv.</div>
    <button data-action="reset" aria-label="Demo zurücksetzen">${icon('reset')}<span>Demo zurücksetzen</span></button></div>
  </aside><div class="workspace"><header class="topbar"><div class="breadcrumb"><span class="root-crumb">Thomas Automation</span>${icon('chevron', 13)}<strong>${page}</strong></div>
  <button type="button" class="identity" data-action="role" aria-label="Rolle wechseln, aktuell ${roleLabel(state.role)}">${avatar(who.id)}<span><strong>${who.name}</strong><small>${roleLabel(state.role)}</small></span>${icon('down', 14)}</button>
  </header><main id="content">${body}</main></div></div>`;
}

function kpi(label, value, glyph, color = '', action = '', attrs = '') {
  const tag = action ? 'button' : 'article';
  return `<${tag} class="kpi" ${action ? `type="button" data-action="${action}" ${attrs}` : ''}><span class="kpi-icon ${color}">${icon(glyph, 19)}</span><span><span class="kpi-label">${label}</span><strong>${value}</strong></span></${tag}>`;
}

function axis() {
  const months = [['Januar 2027', 3], ['Februar', 4], ['März', 5]];
  let left = 2;
  return `<div class="timeline-row months"><div class="label">Zeitraum</div>${months.map(([name, count]) => {
    const start = left;
    left += count;
    return `<div class="cell month" style="grid-column:${start}/span ${count}">${name}</div>`;
  }).join('')}</div>
  <div class="timeline-row weeks"><div class="label">Projekt / Kunde</div>${weeks.map((week) => `<div class="cell week" title="${week.label}"><span>${kw(week.index)}</span><small>${week.label.split("–")[0]}</small></div>`).join('')}</div>`;
}

function phaseRow(p, showTentative) {
  const short = ['Anfrage', 'Lastenheft', 'Angebot', 'Auftrag', 'Konstr.', 'Beschaff.', 'Bau/Prüf.', 'Inbetriebn.'];
  const laneEnds = [];
  const steps = stepsFor(p);
  const visible = p.phases.filter((entry) => showTentative || p.contract === 'confirmed' || entry.stage <= 2)
    .sort((a, b) => a.start - b.start || a.stage - b.stage)
    .map((entry) => {
      const openLane = laneEnds.findIndex((end) => end < entry.start);
      const lane = openLane === -1 ? laneEnds.length : openLane;
      laneEnds[lane] = entry.end;
      return { ...entry, lane: lane + 1 };
    });
  const rows = Math.max(1, laneEnds.length);
  return `<div class="timeline-row project-row ${projectAccent(p)}" style="grid-template-rows:repeat(${rows}, minmax(30px, 1fr))"><div class="label">${projectLink(p)}<small>${esc(p.client)}</small></div>
    ${weeks.map((week) => `<div class="cell track-bg" style="grid-column:${week.index + 2}" aria-hidden="true"></div>`).join('')}
    ${visible.map((entry) => {
      const tentative = p.contract !== 'confirmed' && entry.stage >= 4;
      return `<button class="phase stage-${entry.stage}${tentative ? ' tentative' : ''}" style="grid-column:${entry.start + 2}/${entry.end + 3};grid-row:${entry.lane}" data-action="go-project" ${actionAttrs(p.id)} title="${esc(p.name)} · ${esc(steps[entry.stage].title)}${tentative ? ' · vorläufig' : ''}">${p.workflow === 'machine' && !p.kind && entry.start === entry.end ? short[entry.stage] : esc(steps[entry.stage].title)}</button>`;
    }).join('')}</div>`;
}

function capacityRow(state, { label, ids, key, expanded, showTentative, individual = false, area }) {
  const rowLabel = individual ? textButton(label, 'profile', `data-id="${key}"`) : textButton(icon(expanded ? 'down' : 'chevron', 13) + ' ' + label, 'expand', `data-id="${esc(key)}" aria-expanded="${expanded}"`);
  return `<div class="timeline-row capacity-row ${area.color}"><div class="label">${rowLabel}</div>${weeks.map((week) => {
    const load = occupancy(state, week.index, ids, showTentative);
    const issue = problem(state, week.index, ids, showTentative);
    const signal = loadSignal(load);
    const color = issue?.type || (load.hours / load.capacity >= .65 ? 'busy' : load.hours === 0 ? 'empty' : '');
    const issueLabel = issue?.type === 'conflict' ? 'Engpass' : issue?.type === 'forecast' ? 'möglicher Engpass' : '';
    const description = `${label}, ${kw(week.index)}, ${load.hours} von ${load.capacity} Stunden${issueLabel ? ', ' + issueLabel : ''}, ${signal.title}`;
    return `<button type="button" class="capacity-cell ${color}${individual ? ' person-row-cell' : ''}" data-action="cell" data-id="${esc(key)}" data-week="${week.index}" aria-label="${description}" title="${description}">
      <span>${issueLabel ? icon('warn', 12) + ' ' : ''}${load.hours}/${load.capacity}</span>${individual ? `<span class="load-track" aria-hidden="true"><span style="width:${Math.min(100, 100 * load.hours / load.capacity)}%"></span></span>` : light(signal)}</button>`;
  }).join('')}</div>`;
}

export function calendar(state, prefs) {
  const showTentative = prefs.showTentative;
  const issues = confirmedIssues(state);
  const forecasts = showTentative ? weeks.filter((week) => operations.some((id) => problem(state, week.index, [id])?.type === 'forecast')) : [];
  const firstForecast = forecasts[0];
  const forecastPerson = firstForecast && operations.find((id) => problem(state, firstForecast.index, [id])?.type === 'forecast');
  const moved = state.bookings.find((item) => item.id === 'vega-site').week === 6;
  const done = state.history.some((entry) => entry.title === 'Kundeneinsatz Vega umgeplant');
  const sample = moved
    ? button('48/40 h prüfen', 'cell', 'data-id="sven" data-week="6"', 'primary')
    : done
      ? button('Beschluss ansehen', 'go-decisions')
      : button('Einsatz in KW 08 vorziehen', 'simulate', '', 'primary');
  const demoText = moved ? 'Sven Adler ist in KW 08 mit 48 von 40 Stunden belegt. Der Kundeneinsatz Vega kann in KW 09 zurückkehren.'
    : done ? 'Der Einsatz liegt wieder in KW 09. Der Verlauf zeigt, wer die Umplanung begründet und bestätigt hat.'
      : 'Ziehe den Vega-Einsatz probeweise vor, um einen Ressourcenkonflikt zwischen zwei Aufträgen zu erzeugen.';
  const heading = (label, note = '') => `<div class="capacity-heading"><h2>${label}</h2><span>${note}</span></div>`;
  const visible = (type) => state.projects.filter((p) => p.type === type).sort((a, b) => Number(b.id === biopackId) - Number(a.id === biopackId)).map((p) => phaseRow(p, showTentative)).join('');
  const phaseRows = (prefs.calendarType !== 'internal' ? heading('Externe Projekte') + visible('external') : '') +
    (prefs.calendarType !== 'external' ? heading('Interne Projekte') + visible('internal') : '');
  return hero('Projektkalender', 'Projektphasen und verfügbare Kapazität über zwölf Kalenderwochen.', button('Auslastungsdashboard', 'go-dashboard') + (state.role === 'project' ? newRequest() : '')) +
    `<div class="kpis">
      ${kpi('Bestätigte Aufträge', state.projects.filter((p) => p.type === 'external' && p.contract === 'confirmed').length, 'folder', 'green', 'go-projects')}
      ${kpi('Bestätigte Engpässe', issues.length, 'activity', issues.length ? 'red' : '', issues.length ? 'cell' : '', issues.length ? `data-id="${issues[0].id}" data-week="${issues[0].week}"` : '')}
      ${kpi('Wochen mit Angebotsrisiko', showTentative ? forecasts.length : 'Ausgeblendet', 'warn', forecasts.length ? 'yellow' : '', firstForecast ? 'cell' : '', firstForecast ? `data-id="${forecastPerson}" data-week="${firstForecast.index}"` : '')}
    </div>
    ${panel('Projektphasen', `<div class="timeline-scroll" tabindex="0" role="region" aria-label="Projekt- und Kapazitätskalender"><div class="timeline">
    ${axis()}${phaseRows}
    ${heading('Kapazitäten', 'Verplant / verfügbar in Stunden')}
    ${areas.map((area) => {
      const ids = membersOf(area.id).map((member) => member.id);
      const expanded = prefs.expanded.has(area.id);
      return capacityRow(state, { label: area.short, ids, key: area.id, expanded, showTentative, area }) +
        (expanded ? ids.map((id) => capacityRow(state, { label: person(id).name, ids: [id], key: id, showTentative, individual: true, area })).join('') : '');
    }).join('')}
    </div></div><div class="legend"><span><i class="key"></i> Bestätigt</span><span><i class="key dashed"></i> Vorläufig</span><span><i class="key amber"></i> Angebotsrisiko</span><span><i class="key rose"></i> Engpass, auch auf Personenebene</span><span>Fachbereich aufklappen, um einzelne Personen zu sehen</span></div>${businessLegend()}`, `<div class="calendar-controls"><label class="field">Projektart<select data-field="calendarType">${option("", "Alle Projekte", prefs.calendarType)}${option("external", "Externe Projekte", prefs.calendarType)}${option("internal", "Interne Projekte", prefs.calendarType)}</select></label><label class="switch"><input type="checkbox" data-field="tentative" ${showTentative ? 'checked' : ''}> Vorläufige Planung</label></div>`, 'calendar-block')}
    <section class="demo-strip">${icon('info', 21)}<div><h3>Vorführfall · Inbetriebnahme</h3><p>${demoText}</p></div><div class="actions">${state.role === 'project' || moved ? sample : button('Rolle wechseln', 'role')}</div></section>`;
}

function decisionList(state, items) {
  if (!items.length) return empty('Keine Entscheidungen in dieser Ansicht.');
  return `<div class="list">${items.map((item) => {
    const rule = decisionMandate(state, item);
    return `<article class="list-item"><div><strong>${esc(item.title)}</strong><small>${esc(project(state, item.project).name)} · ${rule.role} · ${esc(rule.owner)}</small></div><div class="actions">${badge(item.status === 'open' ? rule.label : item.status === 'approved' ? 'Bestätigt' : 'Abgelehnt', item.status === 'open' ? rule.level : '')}${button('Öffnen', 'decision', actionAttrs(item.id))}</div></article>`;
  }).join('')}</div>`;
}

export function historyList(state, entries) {
  return entries.length ? `<div class="history">${entries.map((item) => `<article><strong>${esc(item.title)}</strong><small>${esc(item.authority)} · eingetragen von ${person(item.actor).name} · ${date(item.timestamp)}</small><p>${esc(item.reason)}</p></article>`).join('')}</div>` : empty('Hier erscheinen bestätigte Entscheidungen und Planänderungen.');
}

function taskList(state, items) {
  if (!items.length) return empty('Keine Aufgaben in dieser Ansicht.');
  return `<div class="list">${items.map((task) => `<article class="list-item"><div>${textButton(esc(task.title), 'task', actionAttrs(task.id))}<small>${esc(project(state, task.project).name)} · ${responsibilityLabels[taskResponsibility(task)]} · ${person(task.owner)?.name || 'Offen'} · ${date(task.due)}</small></div>${taskStatus(task)}</article>`).join('')}</div>`;
}

export function dashboard(state, prefs) {
  const active = state.decisions.filter((item) => item.status === 'open');
  const tasks = state.tasks.filter((item) => item.status !== 'Abgeschlossen' && (item.owner === state.actor || canClaimTask(state, item)));
  const tab = prefs.dashboardTab;
  const tabs = [['auslastung', 'Auslastung nach Woche'], ['arbeit', 'Aufgaben & Entscheidungen'], ['ki', 'KI im Arbeitsablauf']];
  const content = tab === 'arbeit' ? `${guidePanel(state)}<div class="cols dashboard-work"><div>${panel('Deine Aufgaben', taskList(state, tasks), button('Whiteboard', 'go-board'))}</div><div>${panel('Offene Entscheidungen', decisionList(state, active), button('Alle Entscheidungen', 'go-decisions'))}</div></div>`
    : tab === 'ki' ? aiPanel() : capacityDashboard(state, prefs);
  return hero('Dashboard', 'Kapazitäten planen und die nächsten Entscheidungen im eigenen Mandat finden.', button('Projektkalender öffnen', 'go-calendar') + button('BioPack-Vorführprojekt öffnen', 'go-project', actionAttrs(biopackId))) +
    `<div class="work-tabs" role="group" aria-label="Dashboardansicht">${tabs.map(([id, label]) => button(label, 'dashboard-tab', `data-id="${id}" aria-pressed="${tab === id}"`)).join('')}</div>${content}`;

}

export function projectsView(state) {
  const groups = [['external', 'Externe Kundenprojekte'], ['internal', 'Interne Projekte']];
  return hero('Projekte', 'Kundenaufträge und interne Vorhaben haben jeweils eine benannte Projektverantwortung.',
    state.role === 'project' ? newRequest() + button('Internes Projekt anlegen', 'new-internal') : '') + businessLegend() +
    `<details class="panel type-catalog"><summary>Projektarten und Phasenpläne (${Object.keys(projectTypes).length})</summary><div>${Object.entries(projectTypes).map(([kind,t]) =>
      `<article><h3>${t.name}</h3><p>${kind==='custom'?'Phasen nach Auftragseingang frei zusammenstellen.': stepsFor({kind,workflow:t.workflow}).map(step=>esc(step.title)).join(' → ')}</p></article>`).join('')}</div></details>` +
    groups.map(([type, heading]) => `<section class="project-group"><h2>${heading}</h2><div class="cards">${state.projects.filter((p) => p.type === type).sort((a, b) => Number(b.id === biopackId) - Number(a.id === biopackId)).map((p) => `<a class="project-card ${projectAccent(p)}" href="#projekt/${p.id}">
    <div class="tags">${projectBadge(p)}${p.completed ? badge('Abgeschlossen', 'green') : p.type === 'internal' ? badge('Interner Auftrag', 'green') : badgeContract(p)}</div><h3>${esc(p.name)}</h3><small>${esc(p.client)}</small><p class="muted">${esc(p.goal)}</p>
    <div class="meta"><span class="meta">${avatar(p.owner)}<small>${p.id === biopackId && p.contract !== 'confirmed' ? 'Vertrieb' : 'Projektverantwortung'} · ${person(p.owner).name}</small></span><small>${p.completed ? 'Abgeschlossen' : p.id===biopackId ? bioSteps[caseData(state).cursor]?.short || 'Abgeschlossen' : esc(stepsFor(p)[p.stage].title)} · ${date(p.due)}</small></div></a>`).join('')}</div></section>`).join('');
}

export function projectView(state, p) {
  const manage = ownsProject(state, p);
  const steps = stepsFor(p);
  const tasks = state.tasks.filter((task) => task.project === p.id);
  const team = projectTeam(state, p);
  const steering = p.contract === 'inquiry' ? button(icon('sparkle') + ' Lastenheft entwerfen', 'draft', actionAttrs(p.id), 'primary')
    : p.contract === 'draft' ? button('Angebot vorbereiten', 'offer', actionAttrs(p.id), 'primary')
      : p.contract === 'sent' ? button('Angebotsannahme erfassen', 'accept', actionAttrs(p.id), 'primary')
        : p.stage < steps.length - 1 ? button('Nächste Phase starten', 'stage', actionAttrs(p.id), 'primary') : '';
  const milestones = p.phases.map((entry) => `<div class="list-item"><span>${esc(steps[entry.stage].title)}</span>${textButton(kw(entry.start) + (entry.end !== entry.start ? '–' + kw(entry.end) : ''), 'go-calendar')}</div>`).join('');
  return hero(esc(p.name), esc(p.client) + ' · ' + esc(steps[p.stage].title), button('Alle Projekte', 'go-projects')) +
    phaseNotice(state,p,p.stage) + `<ol class="panel process" aria-label="Projektphasen">${steps.map((step, index) => `<li class="${index < p.stage ? 'done' : index === p.stage ? 'current' : ''}" ${index === p.stage ? 'aria-current="step"' : ''}><button type="button" class="step-button" data-action="process-step" data-id="${p.workflow}" data-step="${index}" data-project="${p.id}">${esc(step.title)} ${icon("sparkle", 12)}</button></li>`).join('')}</ol>
    <div class="panel project-actions"><div class="meta">${projectBadge(p)}${p.type === "external" ? badgeContract(p) : ""}<span class="muted">Projektverantwortung · ${textButton(person(p.owner).name, "profile", actionAttrs(p.owner))}</span></div>${manage ? steering : button('Zur Projektverantwortung wechseln','pick-role',`data-id="${p.owner}" data-role="project"`)}</div>
    <div class="cols"><div class="stack">
    ${panel('Projektauftrag', `<div class="panel-body"><p>${esc(p.goal)}</p></div><div class="panel-body">${details([[p.type === 'internal' ? 'Abschlusstermin' : 'Kundentermin', date(p.due)], ['Planbudget', money(p.planned)], ['Istbudget', money(p.actual)], ['Freigaberahmen für Mehrkosten', money(p.limit)]])}</div><div class="panel-body"><h3>Risiko</h3><p>${esc(p.risk)}</p></div>`)}
    ${panel(p.workflow === 'machine' ? 'Lastenheft' : 'Auftragsgrundlage', `<div class="panel-body"><p class="preserve">${esc(p.brief || 'Das Lastenheft steht noch aus.')}</p></div>`, manage && p.contract !== 'inquiry' ? button('Bearbeiten', 'brief', actionAttrs(p.id)) : '')}
    ${panel('Aufgaben', taskList(state, tasks), `<div class="actions">${button('Im Whiteboard', 'project-board', actionAttrs(p.id))}${manage ? button('Aufgabe anlegen', 'new-task', actionAttrs(p.id)) : ''}</div>`)}
    ${panel('Entscheidungen', decisionList(state, state.decisions.filter((item) => item.project === p.id)))}
    </div><div class="stack">
    ${panel('Team', `<div class="list">${team.map((id) => `<div class="list-item"><div class="meta">${avatar(id)}<div>${textButton(person(id).name, "profile", actionAttrs(id))}<small>${id === p.owner ? 'Projektverantwortung' : person(id).department}</small></div></div></div>`).join('')}</div>`)}
    ${panel('Meilensteine', `<div class="list">${milestones}<div class="list-item"><span>${p.type === "internal" ? "Interner Abschlusstermin" : "Zugesagter Kundentermin"}</span><strong>${date(p.due)}</strong></div></div>`)}
    ${panel('Projektverlauf', `<div class="list">${[...p.events].reverse().map((entry) => `<div class="list-item">${esc(entry)}</div>`).join('')}</div>${historyList(state, state.history.filter((item) => item.project === p.id))}`)}
    </div></div>`;
}

export function whiteboard(state, prefs) {
  const all = state.tasks.filter((task) => (!prefs.boardProject || task.project === prefs.boardProject) &&
    (!prefs.mine || task.owner === state.actor) && (!prefs.boardType || project(state, task.project).type === prefs.boardType) &&
    (!prefs.boardResponsibility || taskResponsibility(task) === prefs.boardResponsibility) &&
    (state.role !== 'specialist' || hasAreaMandate(state, areaOf(task.department)?.id)));
  const chosen = state.projects.find((item) => item.id === prefs.boardProject)?.id || '';
  const control = `<label class="field">Projekt<select data-field="boardProject">${option('', 'Alle Projekte', chosen)}${state.projects.map((p) => option(p.id, p.name, chosen)).join('')}</select></label>
    <label class="field">Projektart<select data-field="boardType">${option('', 'Alle Projektarten', prefs.boardType)}${option('external', 'Extern', prefs.boardType)}${option('internal', 'Intern', prefs.boardType)}</select></label>
    <label class="field">Verantwortungsart<select data-field="boardResponsibility">${option('', 'Alle Verantwortungsarten', prefs.boardResponsibility)}${Object.entries(responsibilityLabels).map(([id, label]) => option(id, label, prefs.boardResponsibility)).join('')}</select></label>
    <label class="switch"><input type="checkbox" data-field="mine" ${prefs.mine ? 'checked' : ''}> Nur meine Aufgaben</label>`;
  return hero('Whiteboard', 'Aufgaben nach Projektart und Verantwortung filtern.') + `<div class="board-controls actions">${control}</div>` +
    `<div class="kanban" tabindex="0" role="region" aria-label="Aufgaben nach Status">${statuses.map((status) => {
      const items = all.filter((task) => task.status === status);
      return `<section class="kanban-col"><h2>${status}<small>${items.length}</small></h2>${items.map((task) => `<button type="button" class="task-card" data-action="task" ${actionAttrs(task.id)}><span class="tags">${projectBadge(project(state, task.project))}${badge(responsibilityLabels[taskResponsibility(task)], taskResponsibility(task) === "technical" ? "yellow" : "blue")}</span><small>${esc(project(state, task.project).name)}</small><strong>${esc(task.title)}</strong>${areaBadge(areaOf(task.department))}<small>${task.hours} h</small><span class="meta">${badge(task.priority, task.priority === 'Hoch' ? 'yellow' : '')}<small>${person(task.owner)?.name || 'Noch offen'}</small></span></button>`).join('') || empty('Keine Aufgaben')}</section>`;
    }).join('')}</div>`;
}

export function decisionsView(state) {
  const issues = confirmedIssues(state);
  return hero('Entscheidungen', 'Mandate, Freigaben und dokumentierte Beschlüsse.') +
    `<div class="tags decision-tags">${badge('Grün · eigenes Mandat', 'green')}${badge('Gelb · Fachabstimmung oder Gremium', 'yellow')}${badge('Rot · Geschäftsführung', 'red')}</div><div class="cols"><div class="stack">
    ${panel('Ressourcenkonflikte', issues.length ? `<div class="list">${issues.map((item) => {
      const load = occupancy(state, item.week, [item.id], false);
      return `<div class="list-item"><div><strong>${person(item.id).name} · ${kw(item.week)}</strong><small>${load.hours} von ${load.capacity} h bestätigt</small></div><div class="actions">${badge('Gelb', 'yellow')}${button('Besprechen', 'conflict', `data-id="${item.id}" data-week="${item.week}"`)}</div></div>`;
    }).join('')}</div>` : empty('Aktuell gibt es keine bestätigte Überlast.'))}
    ${panel('Projektentscheidungen', decisionList(state, state.decisions))}
    </div>${panel('Beschlussverlauf', historyList(state, state.history))}</div>`;
}
