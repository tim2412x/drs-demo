import { departments, people, stages, statuses, weeks } from './data.js';
import { confirmedIssues, decisionMandate, isConfirmed, occupancy, operations, person, problem, project } from './model.js';
import { actionAttrs, avatar, badge, badgeContract, button, date, details, empty, esc, hero, icon, kw, money, newRequest, option, panel, projectLink, roleLabel, stageName, taskStatus, textButton } from './ui.js';

const nav = [
  ['kalender', 'Projektkalender', 'calendar'],
  ['dashboard', 'Dashboard', 'dashboard'],
  ['projekte', 'Projekte', 'folder'],
  ['whiteboard', 'Whiteboard', 'board'],
  ['entscheidungen', 'Entscheidungen', 'decision'],
];

export function layout(state, route, body) {
  const who = person(state.actor);
  const page = nav.find(([key]) => key === route)?.[1] || 'Projekte';
  return `<div class="shell"><aside class="sidebar">
    <a class="brand" href="#kalender" aria-label="DRS Projektkalender"><img src="./favicon.svg" alt=""><div><strong>DRS</strong><span>Dynamic Responsibility System</span></div></a>
    <nav class="nav" aria-label="Hauptnavigation">${nav.map(([key, label, glyph]) => `<a href="#${key}" aria-label="${label}" ${page === label ? 'aria-current="page"' : ''}>${icon(glyph)}<span>${label}</span></a>`).join('')}</nav>
    <div class="side-bottom"><div class="side-note"><strong>Demo · Sondermaschinenbau</strong>Alle Projekte und Personen sind fiktiv.</div>
    <button data-action="reset" aria-label="Demo zurücksetzen">${icon('reset')}<span>Demo zurücksetzen</span></button></div>
  </aside><div class="workspace"><header class="topbar"><div class="breadcrumb"><span class="root-crumb">Arbeitsbereich</span>${icon('chevron', 13)}<strong>${page}</strong></div>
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
  const visible = p.phases.filter((entry) => showTentative || p.contract === 'confirmed' || entry.stage <= 2)
    .sort((a, b) => a.start - b.start || a.stage - b.stage)
    .map((entry) => {
      const openLane = laneEnds.findIndex((end) => end < entry.start);
      const lane = openLane === -1 ? laneEnds.length : openLane;
      laneEnds[lane] = entry.end;
      return { ...entry, lane: lane + 1 };
    });
  const rows = Math.max(1, laneEnds.length);
  return `<div class="timeline-row project-row" style="grid-template-rows:repeat(${rows}, minmax(30px, 1fr))"><div class="label">${projectLink(p)}<small>${esc(p.client)}</small></div>
    ${weeks.map((week) => `<div class="cell track-bg" style="grid-column:${week.index + 2}" aria-hidden="true"></div>`).join('')}
    ${visible.map((entry) => {
      const tentative = p.contract !== 'confirmed' && entry.stage >= 4;
      return `<button class="phase stage-${entry.stage}${tentative ? ' tentative' : ''}" style="grid-column:${entry.start + 2}/${entry.end + 3};grid-row:${entry.lane}" data-action="go-project" ${actionAttrs(p.id)} title="${esc(p.name)} · ${stageName(entry.stage)}${tentative ? ' · vorläufig' : ''}">${entry.start === entry.end ? short[entry.stage] : stageName(entry.stage)}</button>`;
    }).join('')}</div>`;
}

function capacityRow(state, { label, ids, key, expanded, showTentative, individual = false }) {
  const rowLabel = individual ? `<span class="indent">${label}</span>` : textButton(icon(expanded ? 'down' : 'chevron', 13) + ' ' + label, 'expand', `data-id="${esc(key)}" aria-expanded="${expanded}"`);
  return `<div class="timeline-row capacity-row"><div class="label">${rowLabel}</div>${weeks.map((week) => {
    const load = occupancy(state, week.index, ids, showTentative);
    const issue = problem(state, week.index, ids, showTentative);
    const color = issue?.type || (load.hours / load.capacity >= .65 ? 'busy' : load.hours === 0 ? 'empty' : '');
    const issueLabel = issue?.type === 'conflict' ? 'Engpass' : issue?.type === 'forecast' ? 'möglicher Engpass' : '';
    const description = `${label}, ${kw(week.index)}, ${load.hours} von ${load.capacity} Stunden${issueLabel ? ', ' + issueLabel : ''}`;
    return `<button type="button" class="capacity-cell ${color}${individual ? ' person-row-cell' : ''}" data-action="cell" data-id="${esc(key)}" data-week="${week.index}" aria-label="${description}" title="${description}">
      <span>${issueLabel ? icon('warn', 12) + ' ' : ''}${load.hours}/${load.capacity}</span><span class="load-track" aria-hidden="true"><span style="width:${Math.min(100, 100 * load.hours / load.capacity)}%"></span></span></button>`;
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
  const capacityHeading = `<div class="capacity-heading"><h2>Kapazitäten</h2><span>Verplant / verfügbar in Stunden</span></div>`;
  return hero('Projektkalender', 'Projektphasen und verfügbare Kapazität über zwölf Kalenderwochen.', state.role === 'project' ? newRequest() : '') +
    `<div class="kpis">
      ${kpi('Bestätigte Aufträge', state.projects.filter((p) => p.contract === 'confirmed').length, 'folder', 'green', 'go-projects')}
      ${kpi('Bestätigte Engpässe', issues.length, 'activity', issues.length ? 'red' : '', issues.length ? 'cell' : '', issues.length ? `data-id="${issues[0].id}" data-week="${issues[0].week}"` : '')}
      ${kpi('Wochen mit Angebotsrisiko', showTentative ? forecasts.length : 'Ausgeblendet', 'warn', forecasts.length ? 'yellow' : '', firstForecast ? 'cell' : '', firstForecast ? `data-id="${forecastPerson}" data-week="${firstForecast.index}"` : '')}
    </div>
    ${panel('Projektphasen', `<div class="timeline-scroll" tabindex="0" role="region" aria-label="Projekt- und Kapazitätskalender"><div class="timeline">
    ${axis()}${state.projects.map((p) => phaseRow(p, showTentative)).join('')}
    ${capacityHeading}
    ${departments.map((dept) => {
      const ids = people.filter((member) => member.department === dept).map((member) => member.id);
      const expanded = prefs.expanded.has(dept);
      return capacityRow(state, { label: dept, ids, key: dept, expanded, showTentative }) +
        (expanded ? ids.map((id) => capacityRow(state, { label: person(id).name, ids: [id], key: id, showTentative, individual: true })).join('') : '');
    }).join('')}
    </div></div><div class="legend"><span><i class="key"></i> Bestätigt</span><span><i class="key dashed"></i> Vorläufig</span><span><i class="key amber"></i> Angebotsrisiko</span><span><i class="key rose"></i> Engpass, auch auf Personenebene</span><span>Fachbereich aufklappen, um einzelne Personen zu sehen</span></div>`, `<div class="calendar-controls"><label class="switch"><input type="checkbox" data-field="tentative" ${showTentative ? 'checked' : ''}> Vorläufige Planung</label></div>`, 'calendar-block')}
    <section class="demo-strip">${icon('info', 21)}<div><h3>Vorführfall · Inbetriebnahme</h3><p>${demoText}</p></div><div class="actions">${state.role === 'project' || moved ? sample : button('Rolle wechseln', 'role')}</div></section>`;
}

function decisionList(state, items) {
  if (!items.length) return empty('Keine Entscheidungen in dieser Ansicht.');
  return `<div class="list">${items.map((item) => {
    const rule = decisionMandate(state, item);
    return `<article class="list-item"><div><strong>${esc(item.title)}</strong><small>${esc(project(state, item.project).name)} · ${rule.role}</small></div><div class="actions">${badge(item.status === 'open' ? rule.label : item.status === 'approved' ? 'Bestätigt' : 'Abgelehnt', item.status === 'open' ? rule.level : '')}${button('Öffnen', 'decision', actionAttrs(item.id))}</div></article>`;
  }).join('')}</div>`;
}

export function historyList(state, entries) {
  return entries.length ? `<div class="history">${entries.map((item) => `<article><strong>${esc(item.title)}</strong><small>${esc(item.authority)} · eingetragen von ${person(item.actor).name} · ${date(item.timestamp)}</small><p>${esc(item.reason)}</p></article>`).join('')}</div>` : empty('Hier erscheinen bestätigte Entscheidungen und Planänderungen.');
}

function taskList(state, items) {
  if (!items.length) return empty('Keine Aufgaben in dieser Ansicht.');
  return `<div class="list">${items.map((task) => `<article class="list-item"><div>${textButton(esc(task.title), 'task', actionAttrs(task.id))}<small>${esc(project(state, task.project).name)} · ${person(task.owner)?.name || 'Offen'} · ${date(task.due)}</small></div>${taskStatus(task)}</article>`).join('')}</div>`;
}

export function dashboard(state) {
  const active = state.decisions.filter((item) => item.status === 'open');
  const tasks = state.tasks.filter((item) => item.status !== 'Abgeschlossen' && (state.role !== 'specialist' || item.department === person(state.actor).department));
  const links = [
    { week: 5, id: 'Montage', title: 'Spitzenwoche · KW 07', note: 'Montage Orion und Vega mit möglicher Zusatzlast aus Mira.' },
    { week: 1, id: 'Konstruktion', title: 'Parallelprojekte · KW 03', note: 'Vega und Atlas laufen gleichzeitig. Nina Keller hat Kapazität.' },
    { week: 11, id: 'Inbetriebnahme', title: 'Schwache Woche · KW 13', note: 'In der letzten Woche sind keine Einsätze eingeplant.' },
  ];
  return hero('Dashboard', `Aufgaben und Entscheidungen für die Perspektive ${roleLabel(state.role)}.`, state.role === 'project' ? newRequest() : '') +
    `<div class="kpis">${kpi('Offene Aufgaben', tasks.length, 'board', '', 'go-board')}${kpi('Offene Entscheidungen', active.length + confirmedIssues(state).length, 'decision', 'yellow', 'go-decisions')}${kpi('Planungshorizont', '12 Wochen', 'calendar', 'green', 'go-calendar')}</div>
    <div class="cols"><div class="stack">${panel('Aufgaben im Blick', taskList(state, tasks), button('Whiteboard', 'go-board'))}
    ${panel('Entscheidungen', decisionList(state, active), button('Alle Entscheidungen', 'go-decisions'))}</div>
    ${panel('Kalender im Fokus', `<div class="list">${links.map((link) => `<article class="list-item"><div>${textButton(link.title, 'cell', `data-week="${link.week}" data-id="${link.id}"`)}<p>${link.note}</p></div>${icon('calendar')}</article>`).join('')}</div>`)}</div>`;
}

export function projectsView(state) {
  return hero('Projekte', 'Von der Kundenanfrage bis zur Inbetriebnahme.', state.role === 'project' ? newRequest() : '') +
    `<div class="cards">${state.projects.map((p) => `<a class="project-card" href="#projekt/${p.id}">
    ${badgeContract(p)}<h2>${esc(p.name)}</h2><small>${esc(p.client)}</small><p class="muted">${esc(p.goal)}</p>
    <div class="meta"><span class="meta">${avatar(p.owner)}<small>${person(p.owner).name}</small></span><small>${stageName(p.stage)} · ${date(p.due)}</small></div></a>`).join('')}</div>`;
}

export function projectView(state, p) {
  const manage = state.role === 'project' && state.actor === p.owner;
  const booked = state.bookings.filter((item) => item.project === p.id);
  const tasks = state.tasks.filter((task) => task.project === p.id);
  const team = [...new Set([p.owner, ...booked.map((item) => item.person), ...tasks.map((item) => item.owner).filter(Boolean)])];
  const steering = p.contract === 'inquiry' ? button(icon('sparkle') + ' Lastenheft entwerfen', 'draft', actionAttrs(p.id), 'primary')
    : p.contract === 'draft' ? button('Angebot vorbereiten', 'offer', actionAttrs(p.id), 'primary')
      : p.contract === 'sent' ? button('Angebotsannahme erfassen', 'accept', actionAttrs(p.id), 'primary')
        : p.stage < 7 ? button('Nächste Phase starten', 'stage', actionAttrs(p.id), 'primary') : '';
  const milestones = p.phases.map((entry) => `<div class="list-item"><span>${stageName(entry.stage)}</span>${textButton(kw(entry.start) + (entry.end !== entry.start ? '–' + kw(entry.end) : ''), 'go-calendar')}</div>`).join('');
  return hero(esc(p.name), esc(p.client) + ' · ' + stageName(p.stage), button('Alle Projekte', 'go-projects')) +
    `<ol class="panel process" aria-label="Projektphasen">${stages.map((label, index) => `<li class="${index < p.stage ? 'done' : index === p.stage ? 'current' : ''}" ${index === p.stage ? 'aria-current="step"' : ''}>${label}</li>`).join('')}</ol>
    <div class="panel project-actions"><div class="meta">${badgeContract(p)}<span class="muted">Verantwortlich · ${person(p.owner).name}</span></div>${manage ? steering : ''}</div>
    <div class="cols"><div class="stack">
    ${panel('Projektauftrag', `<div class="panel-body"><p>${esc(p.goal)}</p></div><div class="panel-body">${details([['Kundentermin', date(p.due)], ['Planbudget', money(p.planned)], ['Istbudget', money(p.actual)], ['Freigaberahmen für Mehrkosten', money(p.limit)]])}</div><div class="panel-body"><h3>Risiko</h3><p>${esc(p.risk)}</p></div>`)}
    ${panel('Lastenheft', `<div class="panel-body"><p class="preserve">${esc(p.brief || 'Das Lastenheft steht noch aus.')}</p></div>`, manage && p.contract !== 'inquiry' ? button('Bearbeiten', 'brief', actionAttrs(p.id)) : '')}
    ${panel('Aufgaben', taskList(state, tasks), button('Im Whiteboard', 'project-board', actionAttrs(p.id)))}
    ${panel('Entscheidungen', decisionList(state, state.decisions.filter((item) => item.project === p.id)))}
    </div><div class="stack">
    ${panel('Team', `<div class="list">${team.map((id) => `<div class="list-item"><div class="meta">${avatar(id)}<div><strong>${person(id).name}</strong><small>${id === p.owner ? 'Projektverantwortung' : person(id).department}</small></div></div></div>`).join('')}</div>`)}
    ${panel('Meilensteine', `<div class="list">${milestones}<div class="list-item"><span>Zugesagter Kundentermin</span><strong>${date(p.due)}</strong></div></div>`)}
    ${panel('Projektverlauf', `<div class="list">${[...p.events].reverse().map((entry) => `<div class="list-item">${esc(entry)}</div>`).join('')}</div>${historyList(state, state.history.filter((item) => item.project === p.id))}`)}
    </div></div>`;
}

export function whiteboard(state, prefs) {
  const all = state.tasks.filter((task) => (!prefs.boardProject || task.project === prefs.boardProject) &&
    (!prefs.mine || task.owner === state.actor) && (state.role !== 'specialist' || task.department === person(state.actor).department));
  const chosen = state.projects.find((item) => item.id === prefs.boardProject)?.id || '';
  const control = `<label class="field">Projekt<select data-field="boardProject">${option('', 'Alle Projekte', chosen)}${state.projects.map((p) => option(p.id, p.name, chosen)).join('')}</select></label>
    <label class="switch"><input type="checkbox" data-field="mine" ${prefs.mine ? 'checked' : ''}> Nur meine Aufgaben</label>`;
  return hero('Whiteboard', state.role === 'specialist' ? 'Aufgaben der Konstruktion über alle Projekte hinweg.' : 'Aufgaben übernehmen, bearbeiten und Ergebnisse sichtbar machen.', control) +
    `<div class="kanban" tabindex="0" role="region" aria-label="Aufgaben nach Status">${statuses.map((status) => {
      const items = all.filter((task) => task.status === status);
      return `<section class="kanban-col"><h2>${status}<small>${items.length}</small></h2>${items.map((task) => `<button type="button" class="task-card" data-action="task" ${actionAttrs(task.id)}><small>${esc(project(state, task.project).name)}</small><strong>${esc(task.title)}</strong><small>${task.department} · ${task.hours} h</small><span class="meta">${badge(task.priority, task.priority === 'Hoch' ? 'yellow' : '')}<small>${person(task.owner)?.name || 'Noch offen'}</small></span></button>`).join('') || empty('Keine Aufgaben')}</section>`;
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
