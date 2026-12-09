import { floorView } from './floor-view.js?v=9';
import { projectTypes, kindOf } from './project-types.js?v=9';
import { stepsFor } from './model.js?v=9';
import { areas, people, roles, weeks } from './data.js?v=9';
import { areaOf, areaForPerson, hasAreaMandate, loadSignal, membersOf, occupancy, operations, ownsProject, partnerCandidate, percent, person, project, userRoles } from './model.js?v=9';
import { workflows } from './process-data.js?v=9';
import { actionAttrs, avatar, badge, button, details, esc, hero, icon, kw, notice, option, panel, projectLink, roleLabel, textButton } from './ui.js?v=9';

const startWeek = 5;
const colors = { mechanical: 'Maschinenbau', cabinet: 'Schaltschrankbau', software: 'Software' };
export const areaBadge = (area) => `<span class="area-badge ${area?.color ?? 'neutral'}">${esc(area?.name ?? '')}</span>`;
export const projectBadge = (p) => badge(projectTypes[kindOf(p)].name, p.type === 'internal' ? '' : 'blue');
export const light = (signal) => `<span class="traffic ${signal.light}" aria-label="${signal.title}"><i></i><i></i><i></i></span>`;
export const projectAccent = (p) => workflows[p.workflow].color;
const diffLabel = (difference) => difference === 0 ? 'Auf Ø' : (difference < 0 ? '−' : '+') + Math.abs(difference) + ' Pp. zum Ø';

function peopleCards(state, members) {
  return `<div class="people-grid">${members.map((member) => `<button type="button" class="role-choice" data-action="profile" ${actionAttrs(member.id)}>${avatar(member.id)}<span><strong>${member.name}</strong><small>${member.job}</small></span></button>`).join('')}</div>`;
}

export function organizationView(state) {
  const committee = state.organization.committee.map(person);
  const external = state.projects.filter((p) => p.type === 'external');
  const internal = state.projects.filter((p) => p.type === 'internal');
  const editable = state.role === 'executive';
  const projectList = (items) => `<div class="list">${items.map((p) => `<div class="list-item"><div>${projectLink(p)}<small>${p.id === 'biopack' && p.contract !== 'confirmed' ? 'Anfrage · Vertrieb' : 'Projektverantwortung'} · ${person(p.owner).name}</small></div>${editable && p.id !== 'biopack' ? button('Ändern', 'edit-project-owner', actionAttrs(p.id)) : ''}</div>`).join('')}</div>`;
  return hero('Organisation & Verantwortung', 'Wer ist wofür zuständig und in welchem Rahmen darf die Person entscheiden?', button('Entscheidungsregeln', 'go-guide')) +
    floorView(state) + `<details class="org-register"><summary>Fachbereiche, Mandate und Projektteams</summary><section class="org-root"><div class="org-node">${avatar('robin')}<div><h2>Geschäftsführung</h2><p>${textButton('Robin Weber', 'profile', actionAttrs('robin'))} · Strategie, Personal, Freigaberahmen und Ausnahmen</p></div></div></section>
    ${panel('Feste Fachverantwortung', `<div class="org-grid">${areas.map((area) => {
      const assignment = state.organization.areas[area.id];
      const members = membersOf(area.id);
      return `<article class="org-card ${area.color}"><header>${areaBadge(area)}<span>${members.length} Personen</span></header>
      <h3>${textButton(person(assignment.lead).name, 'profile', actionAttrs(assignment.lead))}</h3>
      <p>${esc(assignment.mandate)}</p><small>Vertretung · ${assignment.deputy ? textButton(person(assignment.deputy).name, 'profile', actionAttrs(assignment.deputy)) : 'Offen'}</small>
      <div class="actions">${button('Team und Rollen', 'team', actionAttrs(area.id))}${editable ? button('Mandat bearbeiten', 'edit-area', actionAttrs(area.id)) : ''}</div></article>`;
    }).join('')}</div>`, editable ? '' : button('Zur Geschäftsführung wechseln', 'pick-role', 'data-id="robin" data-role="executive"'))}
    <div class="org-flow">${icon('decision')} <span>Projektteams nutzen die Fachbereiche. Bei ungelösten Ressourcenkonflikten entscheidet das Gremium.</span></div>
    <div class="cols"><div class="stack">${panel('Externe Projektteams', projectList(external))}${panel('Interne Projektteams', projectList(internal))}</div>
    ${panel('Koordinationsgremium', `<div class="panel-body"><p>Priorisiert knappe Kapazitäten, wenn die Projektverantwortlichen nach Rücksprache keine gemeinsame Lösung finden.</p></div>${peopleCards(state, committee)}`, editable ? button('Besetzung bearbeiten', 'edit-committee') : '')}</div></details>`;
}

export function teamDialog(state, id) {
  const area = areaOf(id);
  const members = membersOf(area.id);
  return [area.name, notice(esc(state.organization.areas[id].mandate)) + peopleCards(state, members)];
}

export function profileDialog(state, id, week = startWeek) {
  const member = person(id);
  const ids = userRoles(state, id);
  const assignments = areas.filter((area) => [state.organization.areas[area.id].lead, state.organization.areas[area.id].deputy].includes(id));
  const led = state.projects.filter((p) => p.owner === id);
  const booking = occupancy(state, week, [id]);
  const participation = [...new Set(state.bookings.filter((item) => item.person === id && item.project).map((item) => item.project))];
  return [member.name, `<div class="meta">${avatar(id)}<strong>${member.job}</strong>${areaBadge(areaForPerson(id))}</div>
  ${details([['Kompetenzen', member.skills], ['Wochenkapazität', booking.capacity + ' h'], [kw(week) + ' verplant', booking.hours + ' h'], ['Verfügbar in ' + kw(week), Math.max(0, booking.capacity - booking.hours) + ' h']])}
  <div><h3>Rollen und Mandate</h3><div class="tags">${ids.map((role) => badge(roleLabel(role), role === 'specialist' ? 'yellow' : 'blue')).join('')}${state.organization.committee.includes(id) ? badge('Koordinationsgremium', 'yellow') : ''}</div></div>
  ${assignments.map((area) => { const assignment = state.organization.areas[area.id]; return `<div><h3>${assignment.lead === id ? 'Fachverantwortung' : 'Fachliche Vertretung'} · ${area.name}</h3><p>${esc(assignment.mandate)}</p></div>`; }).join('')}
  ${led.length ? `<div><h3>Verantwortete Projekte</h3><ul>${led.map((p) => `<li>${projectLink(p)} · ${p.type === 'internal' ? 'Intern' : 'Extern'}</li>`).join('')}</ul></div>` : ''}
  ${participation.length ? `<div><h3>Projekte mit geplanter Mitarbeit</h3><div class="tags">${participation.map((key) => projectLink(project(state, key))).join('')}</div></div>` : ''}
  <div class="actions">${button('Einsätze in ' + kw(week), 'cell', `data-id="${id}" data-week="${week}"`)}${ids.map((role) => button('Perspektive: ' + roleLabel(role), 'pick-role', `data-id="${id}" data-role="${role}"`)).join('')}</div>`];
}

const submit = (label) => `<p class="form-error" role="alert" hidden></p><div class="actions"><button class="btn primary" type="submit">${label}</button></div>`;
const peopleOptions = (members, chosen) => members.map((item) => option(item.id, item.name + ' · ' + item.job, chosen)).join('');

export function editAreaDialog(state, id) {
  const area = areaOf(id);
  const assignment = state.organization.areas[id];
  const options = id === 'training' ? people.filter((item) => ['mechanics', 'cabinet', 'engineering'].includes(item.area)) : membersOf(id);
  return ['Mandat bearbeiten · ' + area.name, `<form class="form" data-form="edit-area" ${actionAttrs(id)}>
    <label>Fachverantwortliche Person<select name="lead">${peopleOptions(options, assignment.lead)}</select></label>
    <label>Fachliche Vertretung<select name="deputy">${option('', 'Noch offen', assignment.deputy)}${peopleOptions(options, assignment.deputy)}</select></label>
    <label>Mandat und Entscheidungsrahmen<textarea name="mandate" required maxlength="600" rows="4">${esc(assignment.mandate)}</textarea></label>
    ${submit('Fachmandat speichern')}</form>`];
}

export function editProjectOwnerDialog(state, id) {
  const p = project(state, id);
  return ['Projektverantwortung ändern', `<p>${esc(p.name)}</p><form class="form" data-form="edit-project-owner" ${actionAttrs(id)}>
    <label>Projektverantwortliche Person<select name="owner">${peopleOptions(people.filter((item) => item.area !== 'training'), p.owner)}</select></label>
    ${notice('Offene Aufgaben mit Projektverantwortung gehen an das neue Mandat. Bereits erledigte Aufgaben behalten ihren Eintrag.')}
    ${submit('Projektverantwortung speichern')}</form>`];
}

export function editCommitteeDialog(state) {
  const eligible = [...new Set([...state.projects.map((p) => p.owner), ...state.organization.committee])].map(person);
  return ['Koordinationsgremium bearbeiten', `<form class="form" data-form="edit-committee">
    ${eligible.map((member) => `<label class="inline-check"><input type="checkbox" name="member" value="${member.id}" ${state.organization.committee.includes(member.id) ? 'checked' : ''}> ${member.name} · ${member.department}</label>`).join('')}
    ${submit('Besetzung speichern')}</form>`];
}

export function internalDialog() {
  return ['Internes Projekt anlegen', `<form class="form" data-form="internal-project">
    <label>Projektname<input name="name" required maxlength="70"></label>
    <label>Ziel und erwartetes Ergebnis<textarea name="goal" required maxlength="1500"></textarea></label>
    <label>Geplanter Abschlusstermin<input type="date" name="due" required min="${weeks[0].from}" max="${weeks.at(-1).to}" value="${weeks[8].to}"></label>
    ${submit('Internes Projekt anlegen')}</form>`];
}

export function partnerDialog(state, week) {
  const offer = partnerCandidate(state, week);
  if (!offer) return ['Externe Inbetriebnahme', notice('In dieser Woche ist kein zusätzlicher Einsatz vorgeschlagen.')];
  const authority = person(offer.p.owner);
  const capable = ownsProject(state, offer.p);
  return ['Externe Inbetriebnahme · ' + kw(week), notice('Planungsvorschlag · ' + offer.p.client) +
    details([['Vorgeschlagene Person', offer.person.name], ['Zusätzliche Einsatzzeit', offer.hours + ' h'], ['Team vorher', offer.load.hours + ' / ' + offer.load.capacity + ' h'], ['Team danach', (offer.load.hours + offer.hours) + ' / ' + offer.load.capacity + ' h']]) +
    `<p>${projectLink(offer.p)} · Projektverantwortung bei ${authority.name}. Einsatzumfang und Termin sind mit dem Partner zu klären.</p>` +
    (capable ? `<form class="form" data-form="partner" data-week="${week}"><label class="inline-check"><input type="checkbox" name="approved" required> Einsatz mit Partner und Schaltschrankbau abgestimmt</label>${submit('Einsatz bestätigen')}</form>`
      : button('Zu ' + authority.name + ' wechseln', 'pick-role', `data-id="${authority.id}" data-role="project" data-partner-week="${week}"`))];
}

function weekChart(area, series, current, forecast, maximum) {
  const box = { width: 290, height: 100, left: 28, right: 12, top: 8, bottom: 20 };
  const x = (index) => box.left + index * (box.width - box.left - box.right) / (weeks.length - 1);
  const y = (value) => box.height - box.bottom - value * (box.height - box.top - box.bottom) / maximum;
  const values = series.map((load) => 100 * load.hours / load.capacity);
  const confirmed = series.map((load) => 100 * load.confirmed / load.capacity);
  const path = (points) => points.map((value, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join(' ');
  const ticks = [0, 65, 100].map((value) => `<line class="trend-gridline" x1="${box.left}" x2="${x(11)}" y1="${y(value)}" y2="${y(value)}"/><text x="1" y="${y(value) + 3}">${value}%</text>`).join('');
  const axis = weeks.filter((week) => [0, 3, 7, 11].includes(week.index)).map((week) => `<text x="${x(week.index)}" y="95" text-anchor="middle">${String(week.number).padStart(2, '0')}</text>`).join('');
  return `<svg class="trend-chart" viewBox="0 0 290 100" role="img" aria-label="${area.name} · ${weeks.map((week) => `${kw(week.index)} ${percent(series[week.index])} %`).join(', ')}">
    <rect class="trend-lowzone" x="${box.left}" y="${y(65)}" width="${x(11) - box.left}" height="${y(0) - y(65)}"/>
    ${ticks}<line class="trend-current" x1="${x(current)}" x2="${x(current)}" y1="${box.top}" y2="${y(0)}"/>
    <path class="trend-line" d="${path(confirmed)}"/>
    ${forecast && series.some((load) => load.tentative) ? `<path class="trend-line forecast" d="${path(values)}"/>` : ''}
    ${values.map((value, index) => `<circle class="trend-point ${value < 65 ? 'low' : value > 100 ? 'over' : ''} ${index === current ? 'active' : ''}" cx="${x(index)}" cy="${y(value)}" r="${index === current ? 4.6 : 2.8}"><title>${kw(index)} · ${percent(series[index])} % · ${series[index].hours} von ${series[index].capacity} h</title></circle>`).join('')}${axis}</svg>`;
}

function capacityCard(area, series, week, forecast, maximum) {
  const load = series[week];
  const signal = loadSignal(load);
  const signalLabel = signal.light === 'red' && load.confirmed <= load.capacity ? 'Überlast mit Angeboten' : signal.title;
  const average = Math.round(series.reduce((sum, item) => sum + item.hours / item.capacity * 100, 0) / weeks.length);
  const ratio = percent(load);
  const free = load.capacity - load.hours;
  const low = series.map((data, index) => data.hours * 100 < data.capacity * 65 ? kw(index).slice(3) : '').filter(Boolean);
  return `<article class="capacity-card ${area.color}">
    <div class="capacity-name">${areaBadge(area)}<small>${membersOf(area.id).length} Personen</small></div>
    ${weekChart(area, series, week, forecast, maximum)}
    <div class="capacity-signal">${light(signal)} <strong>${kw(week)} · ${signalLabel}</strong></div>
    <div class="capacity-number"><strong>${ratio} %</strong><small>${load.hours} von ${load.capacity} h${forecast && load.tentative ? ' · ' + load.tentative + ' h vorläufig' : ''}</small></div>
    <div class="capacity-foot"><small>Ø ${average} % · ${diffLabel(ratio - average)} · ${free >= 0 ? free + ' h frei' : -free + ' h überbucht'}</small>
    ${textButton('Personen & Einsätze', 'cell', `data-id="${area.id}" data-week="${week}"`)}</div>
    <div class="trend-low-label"><span>Unter 65 %</span> ${low.length ? 'KW ' + low.join(', ') : 'In keiner Woche'}</div></article>`;
}

export function capacityDashboard(state, prefs) {
  const week = prefs.dashboardWeek;
  const forecast = prefs.showTentative;
  const load = occupancy(state, week, operations, forecast);
  const partner = partnerCandidate(state, week);
  const scheduled = state.bookings.find((item) => item.id === 'partner-extra-' + week);
  const seriesByArea = areas.map((area) => {
    const ids = membersOf(area.id).map((member) => member.id);
    return { area, series: weeks.map((item) => occupancy(state, item.index, ids, forecast)) };
  });
  const maximum = Math.max(120, Math.ceil(Math.max(...seriesByArea.flatMap(({ series }) => series.map((item) => 100 * item.hours / item.capacity))) / 20) * 20);
  const selector = `<label class="field">Kalenderwoche<select data-field="dashboardWeek">${weeks.map((item) => option(item.index, kw(item.index) + ' · ' + item.label, week)).join('')}</select></label>`;
  const selected = seriesByArea.find(entry=>entry.area.id === prefs.capacityArea) || seriesByArea[0];
  const focusChart = `<div class="capacity-focus"><div class="capacity-picker" role="group" aria-label="Fachbereich auswählen">${seriesByArea.map(({area,series})=>{
    const v=series[week], signal=loadSignal(v);
    return `<button type="button" class="${area.color}" data-action="capacity-area" data-id="${area.id}" aria-pressed="${area.id===selected.area.id}"><span>${area.short}</span><b>${percent(v)} %</b>${light(signal)}</button>`;
  }).join('')}</div><div class="capacity-large">${capacityCard(selected.area,selected.series,week,forecast,maximum)}</div></div>`;
  const compare = button(prefs.capacityCompare ? 'Einzelnen Fachbereich zeigen' : 'Alle sieben Verläufe vergleichen','capacity-compare','aria-pressed="' + Boolean(prefs.capacityCompare) + '"');
  return panel('Auslastung nach Fachbereich', `
    <div class="capacity-overview"><div>
      <strong>${kw(week)} · ${percent(load)} % Gesamtplanung</strong><small>${load.hours} von ${load.capacity} h verplant</small></div>
      <label class="switch"><input type="checkbox" data-field="tentative" ${forecast ? 'checked' : ''}> Vorläufige Planung</label></div>
    <div class="trend-weeks" role="group" aria-label="Woche in allen Diagrammen hervorheben">${weeks.map((item) => button(kw(item.index), 'capacity-week', `data-week="${item.index}" aria-pressed="${item.index === week}"`, item.index === week ? 'primary' : '')).join('')}</div>
    <div class="legend trend-legend"><span>Gelbe Zone · unter 65 %</span><span>Zielbereich 65–90 %</span><span>Über 100 % · Überlast</span><span>Durchgezogen: bestätigt · gestrichelt: inklusive Angebote</span></div>
    ${prefs.capacityCompare ? `<div class="capacity-grid">${seriesByArea.map(({ area, series }) => capacityCard(area, series, week, forecast, maximum)).join('')}</div>` : focusChart}
    <div class="capacity-compare">${compare}</div>
    ${partner ? `<div class="capacity-partner"><div><strong>Freie Kapazität für Partnerauftrag</strong><p>Schaltschrankbau liegt unter dem Zielkorridor. ${partner.person.name} könnte ${partner.hours} h beim Partner übernehmen.</p></div>
      ${button('Einsatzvorschlag prüfen', 'partner', `data-week="${week}"`, 'primary')}</div>` : scheduled ? `<div class="capacity-partner"><div><strong>Partnereinsatz eingeplant</strong><p>${person(scheduled.person).name} · ${scheduled.hours} h in ${kw(week)} · ${projectLink(project(state, scheduled.project))}</p></div>
      ${button('Belegung öffnen', 'cell', `data-id="cabinet" data-week="${week}"`)}</div>` : `<div class="capacity-partner"><div><strong>Partneraufträge bei geringer Schaltschrankauslastung</strong><p>Im Beispiel zeigt KW 04 freie Kapazität und einen prüfbaren Einsatzvorschlag.</p></div>
      ${button('KW 04 anzeigen', 'show-partner-week')}</div>`}`, selector, 'capacity-panel');
}

export function guidePanel(state) {
  const member = person(state.actor);
  const assignment = areas.filter((area) => hasAreaMandate(state, area.id)).map((area) => area.name);
  const labels = {
    employee: ['Aufgabe auswählen', 'Im Whiteboard eine passende offene Aufgabe übernehmen. Ergebnis, Frist und Mandat stehen auf der Karte.', 'Im vereinbarten Rahmen über die Arbeitsweise entscheiden.', button('Whiteboard öffnen', 'go-board')],
    project: ['Projekt steuern', 'Ziel, Termine, Budget und Aufgaben im Projekt prüfen. Bei einem Konflikt zuerst mit den betroffenen Projektverantwortlichen abstimmen.', 'Termine und Aufwand im eigenen Mandat steuern. Änderungen an Kundenzusagen der Geschäftsführung vorlegen.', button('Projekte öffnen', 'go-projects')],
    specialist: ['Fachliches Ergebnis prüfen', 'Aufgaben mit Klärungsbedarf oder eine Fachfreigabe öffnen. Zuständiger Bereich: ' + assignment.join(', ') + '.', 'Standards und Qualität beurteilen. Bei eigener Urheberschaft oder Projektleitung übernimmt die fachliche Vertretung.', button('Entscheidungen öffnen', 'go-decisions')],
    executive: ['Rahmen und Ausnahmen entscheiden', 'Rote Entscheidungen prüfen und Freigabe mit Begründung dokumentieren. Rollen und Mandate in der Organisation anpassen.', 'Strategie, Personal, Änderungen zugesagter Termine und Budgetausnahmen entscheiden.', button('Organisation öffnen', 'go-organization')],
  };
  const [title, next, right, action] = labels[state.role];
  return panel('Dein nächster Schritt', `<div class="panel-body guidance-body"><div class="meta">${avatar(member.id)}<h3>${title}</h3>${badge(roleLabel(state.role), 'blue')}</div><p>${next}</p><p><strong>Dein Mandat</strong> · ${right}</p><div class="actions">${action}${button('Entscheidungsregeln', 'go-guide')}</div></div>`);
}

export function guideView(state) {
  const rows = [
    ['green', 'Grün · Selbst entscheiden', 'Mitarbeitende und Projektverantwortliche', 'Arbeitsweise, Aufgabenverteilung und Maßnahmen innerhalb der bestätigten Ziele, Termine und Budgets.', 'Eine Konstruktionsaufgabe übernehmen und die Ausführung organisieren.'],
    ['yellow', 'Gelb · Abstimmen', 'Fachverantwortung und Koordinationsgremium', 'Fachstandards und Qualität fachlich prüfen. Bei ungelösten Ressourcenkonflikten gemeinsam priorisieren.', 'Zwei Projekte benötigen denselben Inbetriebnehmer. Alternativen und Kundentermine im Gremium abwägen.'],
    ['red', 'Rot · Eskalieren', 'Geschäftsführung', 'Personal, Strategie, Kundenzusagen und Ausnahmen außerhalb des vereinbarten Rahmens entscheiden.', '12.000 € Mehrkosten überschreiten den Freigaberahmen von 7.500 €.'],
  ];
  return hero('Führung im Alltag', 'Vom Auftrag über die Aufgabenübernahme bis zum verantworteten Ergebnis.', button('Organisation öffnen', 'go-organization')) +
    `<div class="cols"><div class="stack">${panel('So arbeitet das Projektteam', '<ol class="guide-steps"><li>Projektauftrag und Ergebnis klären.</li><li>Arbeitspakete im Whiteboard sichtbar machen.</li><li>Aufgabe mit klarem Mandat übernehmen.</li><li>Fachprüfung beim zuständigen Bereich einholen.</li><li>Konflikte mit den Beteiligten klären und bei Bedarf eskalieren.</li><li>Ergebnis, Abweichungen und Freigabe dokumentieren.</li></ol>')}
    ${panel('Entscheidungsampel', `<div class="list">${rows.map(([color, title, authority, scope, sample]) => `<article class="list-item"><div>${badge(title, color)}<h3>${authority}</h3><p>${scope}</p><p>${sample}</p></div></article>`).join('')}</div>`)}</div>
    <div class="stack">${guidePanel(state)}${aiPanel()}</div></div>`;
}

export function aiPanel() {
  const links = [['purchasing', 5], ['communication', 4], ['standards', 6], ['standards', 7]];
  return panel('KI direkt im Prozess', `<div class="list">${links.map(([key, index]) => {
    const item = workflows[key].steps[index];
    return `<article class="list-item"><div>${textButton(item.title, 'process-step', `data-id="${key}" data-step="${index}"`)}<p>${item.assist}</p></div>${icon('sparkle')}</article>`;
  }).join('')}</div>`, button('Prozesse ansehen', 'go-processes'));
}

export function processesView() {
  return hero('Prozesse & KI', 'Jeder Schritt zeigt, wann KI unterstützt und wer Ergebnis oder Freigabe verantwortet.') +
    `<div class="process-cards">${Object.entries(workflows).map(([key, workflow]) => `<section class="panel flow-card ${workflow.color}"><header class="panel-head"><h2>${workflow.name}</h2></header>
      <ol>${Object.entries(workflow.steps).map(([index, item]) => `<li><button type="button" data-action="process-step" data-id="${key}" data-step="${index}"><span><strong>${item.title}</strong><small>${item.owner}</small></span>${icon('sparkle', 15)}</button></li>`).join('')}</ol></section>`).join('')}</div>`;
}

export function processStepDialog(key, index, state, projectId = '') {
  const workflow = workflows[key];
  const p = project(state, projectId);
  const item = p && key === p.workflow ? stepsFor(p)[index] : workflow?.steps[index];
  if (!item) return null;
  return [item.title, `<div class="meta">${badge(workflow.name, 'blue')}${p ? projectLink(p) : ''}</div>
    <div><h3>Wann der Schritt beginnt</h3><p>${item.when}</p></div>
    <div><h3>${icon('sparkle')} Was die KI vorbereitet</h3><p>${item.assist}</p></div>
    ${notice('<strong>Simuliertes Beispiel</strong><br>' + item.example)}
    <div><h3>Prüfung und Freigabe</h3><p>${item.human}</p><p><strong>Zuständige Rolle</strong> · ${item.owner}${p && item.owner.startsWith('Projektverantwortung') ? ' · ' + person(p.owner).name : ''}</p></div>`];
}

export function businessLegend() {
  return `<div class="legend area-legend">${Object.entries(colors).map(([color, label]) => `<span class="area-badge ${color}">${label}</span>`).join('')}</div>`;
}
