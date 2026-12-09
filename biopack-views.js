import { phaseNotice } from './phase-view.js?v=9';
import { archivedProjects, bioSteps, biopackId, mail, packages } from './biopack-data.js?v=9';
import { people } from './data.js?v=9';
import { archive, caseActor, caseData, caseLead, caseParticipants, casePerspective, caseProject, caseWeek, dateOfStep, makeSchedule, projectNumbers, rate, shippingLimit } from './biopack-model.js?v=9';
import { areaForPerson, person } from './model.js?v=9';
import { actionAttrs, avatar, badge, button, date, details, empty, esc, hero, icon, money, notice, option, panel, textButton } from './ui.js?v=9';

const labels = ['E-Mail-Eingang simulieren', 'Machbarkeit bestätigen', 'Lastenheft bestätigen', 'Kapazitätsplan übernehmen', 'Kalkulation bestätigen', 'Freigabe dokumentieren', 'Angebotsversand vermerken', 'Auftrag erfassen', 'Konstruktion bestätigen', 'Kundenfreigabe dokumentieren', 'Beschaffung bestätigen', 'Prototyp abnehmen', 'Elektrik und SPS bestätigen', 'Factory Acceptance bestätigen', 'Aufbau bestätigen', 'Produktionsanlauf dokumentieren', 'Kundenabnahme bestätigen', 'Projekt abschließen'];
const groups = [{ title: 'Anfrage bis Angebot', from: 0, to: 7 }, { title: 'Auftrag und Umsetzung', from: 7, to: 13 }, { title: 'Übergabe und Abschluss', from: 13, to: bioSteps.length }];
const fmt = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 });
const hours = (value) => fmt.format(value) + ' h';
const submit = (label) => `<p class="form-error" role="alert" hidden></p><div class="actions"><button class="btn primary" type="submit">${label}</button></div>`;
const picked = (id) => `data-id="${id}"`;
const table = (heads, rows, label) => `<div class="bio-table-scroll" tabindex="0" role="region" aria-label="${label}"><table class="bio-table"><thead><tr>${heads.map((head) => `<th scope="col">${head}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, index) => index ? `<td>${cell}</td>` : `<th scope="row">${cell}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

function sourceTable(numbers, wide = false) {
  const sources = numbers.references.map((item) => textButton(esc(item.name), 'archive-item', picked(item.id)));
  return `<div class="tags">${sources.join(' · ')}</div>` +
    table(['Arbeitspaket', 'Ø Ist-Std.', 'Faktor', 'BioPack-Plan', ...(wide ? ['Kosten'] : [])],
      numbers.groups.map((group) => [`${group.label}<small>${group.reason}</small>`, hours(group.sourceHours), fmt.format(group.factor), hours(group.hours), ...(wide ? [money(group.labor)] : [])]), 'Aufwandskalkulation aus Referenzprojekten');
}

function capacityPreview(state) {
  const slots = makeSchedule(state);
  const recent = slots.filter((row) => row.week < 12);
  const pressure = recent.filter((row) => row.hours > row.available).sort((a, b) => a.week - b.week || a.person.localeCompare(b.person));
  const later = slots.filter((row) => row.week >= 12).reduce((sum, row) => sum + row.hours, 0);
  const grouped = [...new Set(recent.map((item) => item.week))].sort((a, b) => a - b).map((week) => {
    const rows = recent.filter((item) => item.week === week);
    return [caseWeek(week), hours(rows.reduce((sum, row) => sum + row.hours, 0)), rows.length, rows.some((row) => row.hours > row.available) ? badge('Abstimmen', 'yellow') : badge('Passt in Planung', 'green')];
  });
  return `<div class="bio-section"><h3>Kapazitätsvorschau</h3><p>Die Vorschau verteilt die Lieferarbeit auf Personen und Wochen. Überbuchte Einsätze sind für die Abstimmung markiert. ${hours(later)} liegen nach dem dargestellten Kalenderfenster.</p>
    ${table(['Woche', 'BioPack-Stunden', 'Personen', 'Verfügbarkeit'], grouped, 'BioPack-Bedarf je Woche')}
    ${pressure.length ? `<details><summary>${pressure.length} Einsätze mit Abstimmungsbedarf</summary>${table(['Person', 'Woche', 'Bedarf', 'Bisher frei'], pressure.map((row) => [person(row.person).name, caseWeek(row.week), hours(row.hours), hours(row.available)]), 'Kapazitätskonflikte im BioPack-Vorschlag')}</details>` : ''}
    <div class="actions">${button('Auslastungsdashboard öffnen', 'go-dashboard')}${button('Projektkalender öffnen', 'go-calendar')}</div></div>`;
}

export function stageDetails(state, selected, numbers) {
  const data = caseData(state);
  const p = caseProject(state);
  if (selected === 0) return `<div class="bio-mail"><h3>${mail.subject}</h3><small>${mail.from} · ${mail.time}</small><p>${mail.body}</p></div>`;
  if (selected === 2) return `<div class="bio-section"><h3>Lastenheft</h3><p class="preserve">${esc(p.brief)}</p></div>`;
  if (selected === 3) return capacityPreview(state);
  if (selected === 4) return `<div class="bio-section"><h3>Ist-Daten als Angebotsgrundlage</h3>
    <p>Schätzung je Arbeitspaket aus dem Mittel der ausgewählten Ist-Stunden, multipliziert mit dem BioPack-Faktor. Material aus dem Mittel der Referenzen plus 12 % für zusätzliche Komponenten. Reserve von 8 % auf Arbeits- und Materialkosten.</p>
    ${sourceTable(numbers, true)}${details([['Interne Arbeitskosten', money(numbers.labor)], ['Material und Zukauf', money(numbers.material)], ['Reserve', money(numbers.reserve)], ['Vorgeschlagener Preis netto', money(data.price)]])}
    <div class="actions">${data.cursor === selected && state.actor === 'daniel' && state.role === 'employee' ? button('Referenzen und Preis bearbeiten', 'bio-edit-estimate', '', 'primary') : ''}${button('Projektarchiv öffnen', 'go-archive')}</div></div>`;
  if (selected === 5 || selected === 6) return `<div class="bio-section">${details([['Angebot netto', money(data.price)], ['Kalkulierte Kosten inkl. Reserve', money(numbers.budget)], ['Projektbeitrag bei vollem Budget', money(data.price - numbers.budget)],
    ['Kaufmännisch zuständig', data.price > shippingLimit ? 'Geschäftsführung · Angebot über ' + money(shippingLimit) : 'Vertrieb · im Demo-Freigaberahmen']])}</div>`;
  if (selected === 7) return `<div class="bio-section">${details([['Kunde', esc(p.client)], ['Projektleitung', person(caseLead(state)).name], ['Auftrag netto', money(data.price)], ['Geplanter Prototyp', date(bioSteps[11].date)]])}</div>`;
  if (selected >= 8) {
    const planned = numbers.rows.filter((row) => row.step === selected);
    const logged = data.records.filter((row) => row.step === selected);
    return `<div class="bio-section">${details([['Plantermin', date(bioSteps[selected].date)], ['Planaufwand für diesen Schritt', hours(planned.reduce((sum, row) => sum + row.hours, 0))], ['Erfasste Projektzeit', hours(logged.reduce((sum, row) => sum + (row.hours || 0), 0))], ['Ist-Kosten im Schritt', money(logged.reduce((sum, row) => sum + row.amount, 0))]])}
      ${selected === 11 ? '<p>Der Auftrag wurde für den 25.01. angesetzt. Acht Wochen später ist der erste Prototyp für den 22.03. geplant.</p>' : ''}
      ${selected === bioSteps.length - 1 && data.cursor === bioSteps.length ? button('Abschlussakte im Archiv öffnen', 'archive-item', picked('biopack-complete'), 'primary') : ''}</div>`;
  }
  return '';
}

export function caseActorChoices(state, selected) {
  const actor = caseActor(state, selected);
  const role = casePerspective(state, selected);
  if (!actor || (state.actor === actor && state.role === role)) return button(labels[selected], 'bio-advance', `data-step="${selected}"`, 'primary');
  return button('Als ' + person(actor).name + ' fortfahren', 'pick-role', `data-id="${actor}" data-role="${role}"`, 'primary');
}

function flow(state, selected) {
  const data = caseData(state);
  const numbers = projectNumbers(state);
  const stage = bioSteps[selected];
  const actor = caseActor(state, selected);
  const actual = numbers.entries[selected];
  const tag = selected < data.cursor ? badge('Erledigt', 'green') : selected === data.cursor ? badge('Aktueller Schritt', 'blue') : badge('Vorschau');
  return `<div class="bio-flow"><nav class="panel bio-step-list" aria-label="BioPack · Prozessschritte">${groups.map((group) => `<div class="bio-step-group"><h2>${group.title}</h2>${bioSteps.slice(group.from, group.to).map((step, index) => {
    const i = index + group.from;
    return `<button type="button" class="bio-step-option ${i === selected ? 'selected' : ''}" ${i === selected ? 'aria-current="step"' : ''} data-action="bio-select" data-step="${i}"><span class="bio-step-index ${i < data.cursor ? 'done' : ''}">${i < data.cursor ? icon('check', 12) : i + 1}</span><span>${step.short}<small>${date(step.date).slice(0, 6)}</small></span></button>`;
  }).join('')}</div>`).join('')}</nav>
  <div class="panel bio-stage"><header class="bio-stage-header"><div class="tags">${tag}${badge('Schritt ' + (selected + 1) + ' / ' + bioSteps.length)}</div><h2>${stage.title}</h2><p>${stage.human}</p>
  <div class="meta"><span><strong>Plantermin</strong> · ${date(stage.date)}</span>${actor ? `<span><strong>Schritt verbuchen</strong> · ${person(actor).name}</span>` : ''}${actual.done ? badge('Ist ' + date(actual.done.date) + (actual.delay > 0 ? ' · +' + actual.delay + ' Tage' : ''), actual.delay > 0 ? 'yellow' : 'green') : ''}</div></header>
  <div class="bio-stage-body">${phaseNotice(state,caseProject(state),selected)}${stageDetails(state, selected, numbers)}
  <div class="bio-ai"><h3>${icon('sparkle')} KI im Arbeitsschritt ${badge('Simulation')}</h3><p>${stage.ai}</p></div>
  <div class="bio-section"><h3>Ergebnis dieses Schritts</h3><p>${stage.output}</p>${actual.done?.note ? `<small>Vermerk · ${esc(actual.done.note)}</small>` : ''}</div>
  <div class="actions">${selected === data.cursor ? caseActorChoices(state, selected) : data.cursor < bioSteps.length ? button('Zum aktuellen Schritt', 'bio-select', `data-step="${data.cursor}"`) : ''}${selected < bioSteps.length - 1 ? button('Nächsten Schritt ansehen', 'bio-select', `data-step="${selected + 1}"`) : ''}</div>
  </div></div></div>`;
}

function bar(label, value, max, kind = '') {
  return `<div class="bio-cost-row"><span>${label}</span><div class="bio-cost-track"><span class="${kind}" style="width:${Math.min(100, (value / max) * 100)}%"></span></div><strong>${money(value)}</strong></div>`;
}

function finances(state) {
  const numbers = projectNumbers(state);
  const data = caseData(state);
  const max = Math.max(numbers.budget, numbers.actual, numbers.expected, 1);
  const actual = data.records.filter((row) => row.person);
  const actors = [...new Set([...numbers.rows.map((row) => row.person), ...actual.map((row) => row.person)])];
  return `<div class="cols bio-finance"><div class="stack">
  ${panel('Kostenverlauf', `<div class="bio-chart-block">${bar('Planbudget gesamt', numbers.budget, max)}${bar('Plan bis Projektstand', numbers.plannedToDate, max)}${bar('Ist bisher', numbers.actual, max, numbers.actual > numbers.plannedToDate ? 'over' : 'actual')}${bar(data.cursor === bioSteps.length ? 'Abschlusskosten' : 'Erwartete Endkosten', numbers.expected, max, 'forecast')}
    <small>Planbudget mit Reserve. Plan bis Projektstand ohne Reserve. Endkosten aus Ist plus noch geplanter Arbeit und Material.</small></div>
    <div class="panel-body">${details([['Ist-Arbeitskosten', money(numbers.actualLabor)], ['Ist-Materialkosten', money(numbers.actualMaterial)], ['Angebot / Erlös netto', money(data.price)], [data.cursor === bioSteps.length ? 'Realisierter Projektbeitrag' : 'Erwarteter Projektbeitrag', money(numbers.contribution) + ' · ' + fmt.format(Math.round(numbers.contribution / data.price * 1000) / 10) + ' %']])}</div>
    <div class="panel-body"><small>Projektbeitrag = Nettoerlös abzüglich erfasster bzw. erwarteter Projektkosten. Die Demo nutzt hinterlegte interne Stundensätze.</small></div>`)}
  ${panel('Zeit und Kosten je Person', table(['Person', 'Planzeit', 'Ist-Zeit', 'Ist-Arbeitskosten'], actors.map((id) => [
    textButton(person(id).name, 'profile', picked(id)), hours(numbers.rows.filter((row) => row.person === id).reduce((sum, row) => sum + row.hours, 0)), hours(actual.filter((row) => row.person === id).reduce((sum, row) => sum + row.hours, 0)), money(actual.filter((row) => row.person === id).reduce((sum, row) => sum + row.amount, 0)),
  ]), 'Plan- und Ist-Zeit je Person'), data.cursor > 0 && data.cursor < bioSteps.length ? button('Projektzeit erfassen', 'bio-log', '', 'primary') : '')}
  ${panel('Erfasste Nachweise', data.records.length ? table(['Datum', 'Person / Kostenart', 'Arbeitsschritt', 'Zeit', 'Kosten'], [...data.records].reverse().map((row) => [date(row.date), row.person ? person(row.person).name : 'Material', `${bioSteps[row.step].short}<small>${esc(row.note)}</small>`, row.person ? hours(row.hours) : '–', money(row.amount)]), 'Erfasste Projektzeiten und Kosten') : empty('Mit dem ersten bearbeiteten Arbeitsschritt erscheint hier der Leistungsnachweis.'))}
  </div><div class="stack">
  ${panel('Terminplan · Plan und Ist', table(['Meilenstein', 'Plan', 'Ist', 'Abweichung'], numbers.entries.filter((row) => [7, 8, 9, 11, 13, 14, 15, 16, 17].includes(row.index)).map((row) => [
    row.short, date(row.date).slice(0, 6), row.done ? date(row.done.date).slice(0, 6) : 'Offen', row.delay === null ? '–' : row.delay === 0 ? badge('Im Plan', 'green') : badge((row.delay > 0 ? '+' : '') + row.delay + ' T.', 'yellow'),
  ]), 'Meilensteine mit geplantem und tatsächlichem Datum'))}
  ${panel('Kalkulationsquellen', `<div class="panel-body">${sourceTable(numbers)}<div class="actions">${button('Projektarchiv öffnen', 'go-archive')}</div></div>`)}
  </div></div>`;
}

function team(state) {
  const data = caseData(state);
  const p = caseProject(state);
  const ids = caseParticipants(state);
  return panel(data.cursor >= 8 ? 'Eingesetztes Projektteam' : 'Beteiligte der Angebotsphase', ids.length ? `<div class="list">${ids.map((id) => {
    const member = person(id);
    return `<div class="list-item"><div class="meta">${avatar(id)}<div>${textButton(member.name, 'profile', picked(id))}<small>${member.department}</small></div></div>${badge(data.cursor >= 8 && p.owner === id ? 'Projektverantwortung' : id === 'daniel' ? 'Vertrieb' : id === 'robin' ? 'Angebotsfreigabe' : 'Projektmitarbeit', 'blue')}</div>`;
  }).join('')}</div>` : empty('Mit dem Eingang der Kunden-E-Mail wird der Vertrieb zugeordnet.'));
}

export function bioView(state, prefs) {
  const data = caseData(state);
  const p = caseProject(state);
  const n = projectNumbers(state);
  const selected = prefs.bioStep ?? Math.min(data.cursor, bioSteps.length - 1);
  const tab = prefs.bioTab;
  return hero(esc(p.name), esc(p.client) + ' · Sondermaschinenbau', button('Alle Projekte', 'go-projects') + button('Projektarchiv', 'go-archive')) +
    `<div class="bio-summary"><div><small>Prozessfortschritt</small><strong>${data.cursor} / ${bioSteps.length} Schritte</strong><progress max="${bioSteps.length}" value="${data.cursor}" aria-label="Prozessfortschritt"></progress></div><div><small>Planbudget inkl. Reserve</small><strong>${money(n.budget)}</strong></div><div><small>Ist-Kosten</small><strong>${money(n.actual)}</strong><small>${hours(n.actualHours)} erfasst</small></div><div><small>Projektleitung</small><strong>${data.cursor >= 8 ? person(p.owner).name : 'Ab Auftrag'}</strong><small>${data.cursor < 8 ? 'Anfrage bei Daniel Schwarz' : 'Ingenieurkonstruktion'}</small></div></div>
    ${tab === 'finance' ? finances(state) : tab === 'team' ? team(state) : flow(state, selected)}`;
}

export function archiveView(state, prefs) {
  const q = prefs.archiveQuery.trim().toLocaleLowerCase('de');
  const rows = archive(state).filter((entry) => [entry.name, entry.client, entry.fit, ...entry.documents.flat()].join(' ').toLocaleLowerCase('de').includes(q));
  return hero('Projektarchiv', 'Abgeschlossene Projekte mit Arbeitspaketen, Ist-Zeiten, Kosten und Erfahrungen.', button('BioPack öffnen', 'go-project', picked(biopackId), 'primary')) +
    panel('Projekte finden', `<div class="panel-body"><form class="archive-search" data-form="archive-search"><label class="field">Suche nach Projekt, Merkmal oder Dokument<input type="search" name="query" value="${esc(prefs.archiveQuery)}" placeholder="z. B. Chargencode, Tray oder Gültigkeit"></label><button class="btn" type="submit">Suchen</button></form></div>
    ${rows.length ? `<div class="archive-grid">${rows.map((row) => `<article><div class="tags">${badge(String(row.year))}${row.base ? badge('BioPack-Referenz', 'green') : ''}</div><h3>${esc(row.name)}</h3><p>${esc(row.fit)}</p>
      ${details([['Ist-Zeit', hours(row.hours.reduce((sum, value) => sum + value, 0))], ['Ist-Kosten', money(row.labor + row.material)]])}${button('Projektakte öffnen', 'archive-item', picked(row.id))}</article>`).join('')}</div>` : empty('Keine passenden Projekte gefunden.')}`);
}

export function archiveDialog(state, id) {
  const entry = archive(state).find((row) => row.id === id);
  if (!entry) return null;
  return [entry.name, `<p>${esc(entry.client)} · abgeschlossen ${entry.year}</p>${details([['Planbudget', money(entry.plan)], ['Ist-Kosten', money(entry.labor + entry.material)], ['Ist-Arbeitskosten', money(entry.labor)], ['Ist-Materialkosten', money(entry.material)], ['Auftragswert', money(entry.revenue)], ['Projektbeitrag', money(entry.revenue - entry.labor - entry.material)]])}
  ${table(['Arbeitspaket', 'Erfasste Stunden'], packages.map((group, index) => [group.label, hours(entry.hours[index])]), 'Ist-Stunden der Projektakte')}
  <div class="list">${entry.documents.map(([title], index) => `<div class="list-item">${textButton(esc(title), 'archive-doc', `data-id="${id}" data-step="${index}"`)}</div>`).join('')}</div>`];
}

export function archiveDocumentDialog(state, id, index) {
  const entry = archive(state).find((row) => row.id === id);
  const doc = entry?.documents[index];
  return doc ? [doc[0] + ' · ' + entry.name, `<p class="preserve">${esc(doc[1])}</p>` + button('Zur Projektakte', 'archive-item', picked(entry.id))] : null;
}

export function estimateDialog(state) {
  const data = caseData(state);
  return ['Referenzen und Angebotspreis', `<form class="form" data-form="bio-estimate">
    <p>Wähle die Projektakten, deren dokumentierte Ist-Werte in die Schätzung einfließen sollen.</p>
    ${archivedProjects.map((row) => `<label class="inline-check"><input type="checkbox" name="ref" value="${row.id}" ${data.refs.includes(row.id) ? 'checked' : ''}> ${row.name} · ${row.fit}</label>`).join('')}
    <label>Angebotspreis netto in Euro<input name="price" type="number" min="1" max="2000000" required value="${data.price}"></label>
    ${submit('Kalkulation aktualisieren')}</form>`];
}

export function advancementDialog(state) {
  const i = caseData(state).cursor;
  const p = caseProject(state);
  const customerApproval = [9,13,16].includes(i);
  const fields = customerApproval ? '<label>Bestätigung des Kunden<textarea name="note" required maxlength="800" placeholder="Ansprechperson, freigegebener Stand und vereinbarte Restpunkte"></textarea></label>' : i === 2 ? `<label>Bestätigtes Lastenheft<textarea name="brief" required maxlength="2500" rows="5">${esc(p.brief)}</textarea></label>`
    : i === 7 ? `<label>Projektverantwortliche Person<select name="lead">${people.filter((item) => item.area === 'engineering').map((item) => option(item.id, item.name, caseLead(state))).join('')}</select></label>`
      : '';
  return [labels[i], `<form class="form" data-form="bio-advance" data-step="${i}">
    <p>${bioSteps[i].output}</p><p><strong>Datum im Beispiel</strong> · ${date(dateOfStep(i))}</p>${fields}
    ${i > 0 && !customerApproval ? `<label>${i === 5 ? 'Freigabevermerk' : 'Vermerk zur Prüfung (optional)'}<textarea name="note" maxlength="800" ${i === 5 ? 'required' : ''}></textarea></label>` : ''}
    ${i >= 8 ? '<small>Beim Bestätigen werden die vorbereiteten Leistungsnachweise dieses Schritts als Ist-Werte erfasst. Bereits manuell gebuchte Personenzeiten für den Schritt werden übernommen.</small>' : ''}
    ${submit(labels[i])}</form>`];
}

export function timeDialog(state) {
  const data = caseData(state);
  const canBookForTeam = (data.cursor >= 8 && state.actor === caseLead(state) && state.role === 'project') || (data.cursor < 8 && state.actor === 'daniel');
  const eligible = caseParticipants(state).filter((id) => canBookForTeam || id === state.actor);
  if (!eligible.length) return ['Projektzeit erfassen', notice('Wähle die Perspektive eines Projektbeteiligten, um dessen Zeit zu erfassen.')];
  return ['Projektzeit erfassen', `<form class="form" data-form="bio-log"><div class="form-grid">
    <label>Person<select name="member">${eligible.map((id) => option(id, person(id).name + ' · ' + areaForPerson(id).name, state.actor)).join('')}</select></label>
    <label>Arbeitsschritt<select name="step">${bioSteps.slice(1, data.cursor + 1).map((step, index) => option(index + 1, step.title, data.cursor)).join('')}</select></label>
    <label>Datum<input name="date" type="date" min="2027-01-11" max="2027-04-30" value="${dateOfStep(data.cursor)}" required></label>
    <label>Stunden<input name="hours" type="number" min="0.25" max="12" step=".25" required placeholder="z. B. 2,5"></label></div>
    <label>Tätigkeit<input required name="note" maxlength="200" placeholder="z. B. Schnittstellenzeichnung geprüft"></label>${submit('Zeit speichern')}</form>`];
}
