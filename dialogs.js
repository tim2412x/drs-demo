import { draftPackages, inquiry, people, roles, stages, statuses, weeks } from './data.js';
import { bookingOptions, decisionMandate, isConfirmed, occupancy, person, problem, project } from './model.js';
import { actionAttrs, avatar, badge, button, date, details, empty, esc, icon, kw, money, notice, option, options, projectLink, roleLabel, taskStatus, textButton } from './ui.js';

const submit = (label) => `<button class="btn primary" type="submit">${label}</button>`;
const form = (action, body, label, attrs = '') => `<form class="form" data-form="${action}" ${attrs}>${body}<p class="form-error" role="alert" hidden></p><div class="actions">${submit(label)}</div></form>`;
const check = (name, label) => `<label class="inline-check"><input type="checkbox" name="${name}" required> ${label}</label>`;
const reasonField = () => '<label>Begründung<textarea name="reason" required maxlength="1000" placeholder="Warum ist diese Option sinnvoll?"></textarea></label>';
const memberOptions = (items, selected) => items.map((item) => option(item.id, item.name + ' · ' + item.department, selected)).join('');
const weekOptions = (selected, items = weeks) => items.map((item) => option(item.index, kw(item.index) + ' · ' + item.label, selected)).join('');
const intro = (text) => `<p class="muted">${text}</p>`;

export function rolesDialog(state) {
  return ['Perspektive wechseln', intro('Der Rollenwechsel ändert, welche Aktionen in der Demo verfügbar sind.') +
    `<div class="form">${roles.map((role) => `<div><h3>${role.label}</h3><small>${role.description}</small><div class="role-grid">${people.filter((item) => item.role === role.id).map((item) => `<button type="button" class="role-choice" data-action="pick-role" ${actionAttrs(item.id)} aria-pressed="${state.actor === item.id}">${avatar(item.id)}<span><strong>${item.name}</strong><small>${item.department}${item.committee ? ' · Gremium' : ''}</small></span></button>`).join('')}</div></div>`).join('')}</div>`];
}

export function resetDialog() {
  return ['Demo zurücksetzen', intro('Der Projektkalender, alle Entscheidungen, Aufgaben und Rollen werden auf die vorbereiteten Beispieldaten zurückgesetzt.') +
    button('Ausgangsdaten wiederherstellen', 'confirm-reset', '', 'danger')];
}

export function inquiryDialog(sampleUsed, prefill = false) {
  return ['Neue Kundenanfrage', !prefill && !sampleUsed ? `
    <div class="list"><article class="list-item"><div><strong>${inquiry.name}</strong><small>${inquiry.client} · Vorbereitete Anfrage</small><p>${inquiry.goal}</p></div>${button('Anfrage auswählen', 'use-inquiry', '', 'primary')}</article></div>
    ${button('Eigene Anfrage erfassen', 'custom-inquiry')}` : form('create-inquiry', `
    <label>Projektname <input name="name" maxlength="70" required value="${prefill ? inquiry.name : ''}"></label>
    <label>Kunde <input name="client" maxlength="80" required value="${prefill ? inquiry.client : ''}"></label>
    <label>Ziel und Anforderungen<textarea name="goal" maxlength="1500" required>${prefill ? inquiry.goal : ''}</textarea></label>
    <label>Geplanter Kundentermin<input name="due" type="date" min="2027-01-11" max="2027-04-04" value="2027-03-26" required></label>`,
    'Anfrage anlegen', `data-sample="${prefill}"`)];
}

export function draftDialog(p) {
  const request = p.fromSample ? inquiry.brief : p.goal + '\n\nSchnittstellen, Prüfkriterien und Lieferumfang mit dem Kunden abstimmen.';
  return ['Lastenheft und Arbeitspakete', notice(icon('sparkle') + ' Simulierter KI-Entwurf · Inhalt, Aufwand, Einsatzwoche und benötigte Fachkompetenzen sind bearbeitbar.') +
    form('draft', `<label>Lastenheft<textarea name="brief" required maxlength="3000" rows="4">${esc(request)}</textarea></label>${draftPackages.map((item, index) => {
      const current = weeks.findLast((week) => week.from <= p.due)?.index ?? 0;
      const title = p.fromSample ? item.title : ['Technisches Konzept ausarbeiten', 'Zukaufteile beschaffen', 'Anlage bauen und prüfen', 'Anlage vor Ort in Betrieb nehmen'][index];
      const result = p.fromSample ? item.result : ['Abgestimmte Konstruktionsunterlagen.', 'Bestätigte Lieferung der Zukaufteile.', 'Vollständiges Prüfprotokoll.', 'Dokumentierte Abnahme beim Kunden.'][index];
      return `<fieldset><legend>${stages[item.stage]}</legend><label>Arbeitspaket<input required maxlength="110" name="title-${index}" value="${esc(title)}"></label>
      <label>Erwartetes Ergebnis<input required maxlength="200" name="result-${index}" value="${esc(result)}"></label>
      <label>Kompetenz / geplante Person<select name="person-${index}">${memberOptions(people.filter((member) => member.role === 'employee' || member.role === 'specialist'), item.person)}</select></label>
      <div class="form-grid"><label>Woche<select name="week-${index}">${weekOptions(Math.min(current, item.week), weeks.filter((week) => week.index <= current))}</select></label>
      <label>Aufwand in Stunden<input required type="number" min="1" max="40" name="hours-${index}" value="${item.hours}"></label></div></fieldset>`;
    }).join('')}`, 'Entwurf bestätigen', actionAttrs(p.id))];
}

export function briefDialog(p) {
  return ['Lastenheft bearbeiten', form('brief', `<label>Lastenheft<textarea name="brief" required maxlength="3000" rows="6">${esc(p.brief)}</textarea></label>`, 'Lastenheft speichern', actionAttrs(p.id))];
}

export function offerDialog(state, p) {
  const booked = state.bookings.filter((item) => item.project === p.id);
  return ['Angebot vorbereiten', form('offer', `
    <div class="form-grid"><label>Planbudget in Euro<input type="number" name="planned" min="1" max="5000000" required value="${p.planned || 112000}"></label>
      <label>Freigaberahmen in Euro<input type="number" name="limit" min="0" max="1000000" required value="${p.limit || 5000}"></label></div>
    <p class="muted">Die Belegungen bleiben bis zur Annahme vorläufig. Der Versand wird im Projektverlauf vermerkt.</p>
    ${booked.map((item) => `<fieldset><legend>${esc(item.label)}</legend><small>${person(item.person).name} · ${person(item.person).department} · ${kw(item.week)}</small>
      <label>Geplante Stunden<input name="booking-${item.id}" type="number" min="1" max="40" value="${item.hours}" required></label></fieldset>`).join('')}`, 'Angebot als versandt markieren', actionAttrs(p.id))];
}

export function acceptDialog(state, p) {
  const items = state.bookings.filter((item) => item.project === p.id);
  return ['Angebotsannahme', notice(`<strong>${esc(p.name)}</strong> · ${money(p.planned)} · Kundentermin ${date(p.due)}`) +
    intro(`Die ${items.length} vorläufigen Belegungen mit insgesamt ${items.reduce((sum, item) => sum + item.hours, 0)} Stunden wechseln nach deiner Bestätigung in den bestätigten Plan.`) +
    button('Annahme bestätigen', 'confirm-accept', actionAttrs(p.id), 'primary')];
}

export function taskDialog(state, task) {
  const p = project(state, task.project);
  const own = state.actor === task.owner;
  const manager = state.role === 'project' && state.actor === p.owner;
  const available = !task.owner && task.status === 'Offen';
  const suitable = person(state.actor).department === task.department;
  const self = state.role === 'employee' && available && suitable;
  const review = state.decisions.find((item) => item.task === task.id);
  return [task.title, `<div class="meta">${projectLink(p)} ${taskStatus(task)}</div>${details([
    ['Fachbereich', task.department], ['Verantwortlich', person(task.owner)?.name || 'Noch offen'], ['Priorität', task.priority], ['Aufwand', task.hours + ' h'], ['Frist', date(task.due)],
  ])}<div><h3>Erwartetes Ergebnis</h3><p>${esc(task.result)}</p></div><div><h3>Entscheidungsspielraum</h3><p>${esc(task.mandate)}</p></div>` +
    (review ? button('Fachliche Freigabe öffnen', 'decision', actionAttrs(review.id)) : '') +
    (self ? button('Aufgabe übernehmen', 'claim', actionAttrs(task.id), 'primary') : '') +
    (manager || (own && state.role !== 'executive') ? form('task', `
      ${manager ? `<label>Verantwortliche Person<select name="owner"><option value="">Noch offen</option>${memberOptions(people.filter((item) => item.department === task.department), task.owner)}</select></label>` : ''}
      <label>Status<select name="status">${options(statuses, task.status)}</select></label>`, 'Aufgabe speichern', actionAttrs(task.id)) : '')];
}

export function cellDialog(state, key, week, showTentative) {
  const individual = person(key);
  const ids = individual ? [individual.id] : people.filter((item) => item.department === key).map((item) => item.id);
  const load = occupancy(state, week, ids, showTentative);
  const issue = problem(state, week, ids, showTentative);
  const dateRange = weeks[week].label;
  const items = load.items.filter((item) => showTentative || isConfirmed(state, item));
  const buttons = issue?.type === 'conflict' ? button('Konflikt besprechen', 'conflict', `data-id="${issue.id}" data-week="${week}"`, 'primary') : '';
  return [`${individual?.name ?? key} · ${kw(week)}`,
    intro(`${dateRange} 2027 · alle Angaben in Stunden`) + details([
      ['Verplant / verfügbar', `${load.hours} / ${load.capacity} h`], ['Bestätigt', `${load.confirmed} h`],
      ['Vorläufig', showTentative ? `${load.tentative} h` : 'Ausgeblendet'], ['Frei nach bestätigter Planung', `${Math.max(0, load.capacity - load.confirmed)} h`],
    ]) + (issue ? notice(`<strong>${issue.type === 'conflict' ? 'Bestätigter Engpass' : 'Möglicher Engpass bei Angebotsannahme'}</strong> · ${person(issue.id).name} · ${issue.hours} von ${issue.capacity} h`, issue.type === 'conflict' ? 'red' : 'yellow') : '') +
    `<h3>Geplante Einsätze</h3>` +
    (items.length ? `<div class="list">${items.map((item) => `<article class="list-item"><div>${projectLink(project(state, item.project))}<p>${esc(item.label)} · ${person(item.person).name}</p></div><div class="actions"><strong>${item.hours} h</strong>${isConfirmed(state, item) ? badge('Bestätigt', 'green') : badge('Vorläufig', 'yellow')}</div></article>`).join('')}</div>` : empty('Keine Einsätze eingeplant.')) + buttons];
}

export function simulationDialog(state) {
  const item = state.bookings.find((booking) => booking.id === 'vega-site');
  return ['Vorführfall vorbereiten', notice('Probeweise Vorziehen des Vega-Einsatzes von KW 09 auf KW 08.') +
    intro(`Sven Adler hat in KW 08 bereits 24 bestätigte Stunden für Orion. Die zusätzlichen ${item.hours} Stunden für Vega erhöhen die Belegung auf 48 bei 40 verfügbaren Stunden. Die Kundenzusage bleibt bestehen.`) +
    button('Beispielüberlast einplanen', 'confirm-simulate', '', 'primary')];
}

export function conflictDialog(state, id, week, mode = '') {
  const load = occupancy(state, week, [id], false);
  const choices = load.items.filter((item) => isConfirmed(state, item) && item.flexible)
    .flatMap((item) => bookingOptions(state, item).map((target) => ({ item, target, p: project(state, item.project) })));
  const authorized = state.role === 'project' && person(state.actor).committee;
  const scope = mode === 'agreement' ? choices.filter((choice) => choice.p.owner === state.actor) : choices;
  const attrs = `data-id="${id}" data-week="${week}"`;
  let actions = '';
  if (mode && state.role === 'project' && (mode !== 'committee' || authorized) && scope.length) {
    actions = form('move', `<label>Einsatz verschieben<select name="move">${scope.map(({ item, target }) => option(item.id + '|' + target.index, item.label + ' · ' + kw(target.index))).join('')}</select></label>
      ${mode === 'committee' ? check('authorized', 'Das Koordinationsgremium hat die Option gemeinsam beschlossen.') : check('authorized', 'Alle beteiligten Projektverantwortlichen stimmen der Umplanung zu.')}
      ${reasonField()}`, mode === 'committee' ? 'Gemeinsamen Beschluss bestätigen' : 'Umplanung bestätigen', `${attrs} data-mode="${mode}"`);
  } else if (choices.length) {
    actions = (state.role === 'project' ? `<div class="actions">
     ${choices.some((choice) => choice.p.owner === state.actor) ? button('Einvernehmlich umplanen', 'agreement', attrs) : ''}
     ${authorized ? button('Für das Gremium öffnen', 'committee', attrs, 'primary') : ''}</div>`
      : notice('Die betroffenen Projektverantwortlichen stimmen die Verteilung ab. Bei fehlender Einigung entscheidet das Koordinationsgremium.', 'yellow'));
  }
  return [mode === 'committee' ? 'Koordinationsgremium · gemeinsamer Beschluss' : 'Kapazitätskonflikt · ' + person(id).name,
    notice(`<strong>${kw(week)} · ${load.hours} von ${load.capacity} h</strong> · ${Math.max(0, load.hours - load.capacity)} h Überlast`, 'red') +
    intro('Anlass ist die gleichzeitige Einplanung in mehreren Aufträgen. Bei fehlender Einigung der Projektverantwortlichen entscheidet das Koordinationsgremium.') +
    '<h3>Optionen und Auswirkungen</h3>' +
    `<div class="list"><div class="list-item"><div><strong>Planung beibehalten</strong><small>Die bestätigte Belegung bleibt bei ${load.hours} h. Der Konflikt bleibt offen.</small></div>${badge('Überlast bleibt', 'red')}</div>
    ${choices.map(({ item, target, p }) => `<div class="list-item"><div><strong>${esc(item.label)} in ${kw(target.index)}</strong><small>${occupancy(state, target.index, [id], false).capacity - occupancy(state, target.index, [id], false).hours} h frei in ${kw(target.index)}. Kundentermin ${date(p.due)} bleibt bestehen.</small></div>${badge('Umplanung möglich', 'green')}</div>`).join('')}</div>` +
    (mode === 'committee' ? notice('Entscheidungsinstanz: Koordinationsgremium · Eintrag durch ' + person(state.actor).name, 'yellow') : '') + actions];
}

export function decisionDialog(state, decision) {
  const p = project(state, decision.project);
  const rule = decisionMandate(state, decision);
  const approve = decision.kind === 'budget' ? 'Planbudget um ' + money(decision.amount) + ' erhöhen'
    : decision.kind === 'customer' ? 'Kundentermin auf ' + date(decision.proposedDue) + ' ändern' : 'Prüfablauf fachlich freigeben';
  const reject = decision.kind === 'technical' ? 'Zur fachlichen Klärung zurückgeben' : 'Bestehende Zusage beibehalten';
  return [decision.title, `<div class="meta">${badge(rule.label + ' · ' + rule.role, rule.level)}${projectLink(p)}</div>${intro(esc(decision.detail))}` +
    (decision.kind === 'budget' ? details([['Freigaberahmen', money(p.limit)], ['Vorgeschlagene Mehrkosten', money(decision.amount)]]) : '') +
    (decision.kind === 'customer' ? details([['Aktueller Kundentermin', date(p.due)], ['Vorschlag', date(decision.proposedDue)]]) : '') +
    `<div><h3>Optionen</h3><ol><li>${approve}</li><li>${reject}</li></ol></div>` +
    (decision.status !== 'open' ? notice(`${decision.status === 'approved' ? 'Bestätigt' : 'Abgelehnt'} · ${esc(decision.reason)} · Eingetragen von ${person(decision.actor).name}`, decision.status === 'approved' ? 'green' : 'yellow') :
      rule.allowed ? form('decision', `<label>Beschluss<select name="outcome">${option('approved', approve)}${option('rejected', reject)}</select></label>${reasonField()}`, 'Beschluss bestätigen', actionAttrs(decision.id))
        : notice('Zuständig für diesen Beschluss ist die Rolle ' + rule.role + '.', rule.level))];
}
