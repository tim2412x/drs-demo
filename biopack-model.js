import { archivedProjects, bioSteps, biopackId, mail, packages } from './biopack-data.js?v=9';
import { weeks, weekStart } from './data.js?v=9';
import { addHistory, areaForPerson, occupancy, person, project, weeklyCapacity, staffedPeople } from './model.js?v=9';

const day = 86400000;
export const shippingLimit = 85000;
export const defaultPrice = 94000;
const roleForArea = { admin: 65, engineering: 88, mechanics: 72, cabinet: 81, plc: 89 };
export const rate = (id) => roleForArea[areaForPerson(id)?.id] ?? 78;
export const dateOfStep = (number) => number === 11 ? '2027-03-24' : bioSteps[number].date;
export const weekOf = (date) => Math.floor((Date.parse(date) - Date.parse(weekStart)) / (7 * day));
export const caseData = (state) => state.biopack ?? { cursor: 0, records: [], checks: [], refs: archivedProjects.filter((item) => item.base).map((item) => item.id), price: defaultPrice };
export const caseProject = (state) => project(state, biopackId);
export const caseLead = (state) => caseData(state).lead || state.organization.areas.engineering.lead;

export function archive(state) {
  const data = caseData(state);
  if (data.cursor < bioSteps.length) return archivedProjects;
  const result = projectNumbers(state);
  const completed = {
    id: 'biopack-complete', name: caseProject(state).name, client: caseProject(state).client, year: 2027,
    fit: 'Zwei Gefäßformate, Chargencode und Integration in eine Bestandslinie', base: false,
    hours: packages.map((group) => data.records.filter((row) => row.person && bioSteps[row.step].work === group.id).reduce((sum, item) => sum + item.hours, 0)),
    labor: result.actualLabor, material: result.actualMaterial, plan: result.budget, revenue: data.price,
    documents: [
      ['Lastenheft', caseProject(state).brief],
      ['Nachkalkulation', 'Die erfassten Ist-Stunden und Materialkosten stehen in der Nachkalkulation. Der erste Prototyp wurde zwei Tage nach dem geplanten Aufbautermin fertig.'],
      ['Übergabeprotokoll', 'Wiederaufbau, Kundenabnahme und Einweisung wurden in der Demo dokumentiert. Die Prüfliste zur Chargenrückmeldung steht für spätere Angebote zur Verfügung.'],
    ],
  };
  return [completed, ...archivedProjects];
}

export function estimate(refs, lead, designer='nina') {
  const selected = archivedProjects.filter((row) => refs.includes(row.id));
  const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const groups = packages.map((group, index) => {
    const sourceHours = average(selected.map((row) => row.hours[index]));
    const hours = Math.round(sourceHours * group.factor);
    const weights = group.crew.reduce((sum, row) => sum + row[2], 0);
    let used = 0;
    const plan = group.crew.map(([step, id, weight], index) => {
      const member = id === 'lea' ? lead : step === 8 && id === 'nina' ? designer : id;
      const h = index === group.crew.length - 1 ? hours - used : Math.floor(hours * weight / weights);
      used += h;
      return { step, note: id === 'lea' ? 'p-biopack' : step===8 && id==='nina' ? 'bio-design' : '', person: member, hours: h, amount: h * rate(member) };
    });
    return { ...group, sourceHours, hours, plan, labor: plan.reduce((sum, row) => sum + row.amount, 0) };
  });
  const labor = groups.reduce((sum, row) => sum + row.labor, 0);
  const material = Math.round(average(selected.map((row) => row.material)) * 1.12 / 100) * 100;
  const reserve = Math.round((labor + material) * .08 / 100) * 100;
  return { groups, rows: groups.flatMap((group) => group.plan), labor, material, reserve, budget: labor + material + reserve,
    hours: groups.reduce((sum, group) => sum + group.hours, 0), references: selected };
}

export function workingEstimate(state) {
  const data = caseData(state);
  return estimate(data.refs, caseLead(state), caseProject(state)?.phaseRoles?.[8]?.worker);
}

export function caseActor(state, step = caseData(state).cursor) {
  const responsibilities = { 0: null, 2: state.organization.areas.engineering.lead, 5: caseData(state).price > shippingLimit ? 'robin' : 'daniel',
    8: caseLead(state), 9: caseLead(state), 10: 'jule', 11: state.organization.areas.mechanics.lead,
    12: state.organization.areas.cabinet.lead, 15: caseLead(state), 16: caseLead(state), 17: caseLead(state), 13: caseLead(state), 14: caseLead(state),
  };
  return Object.hasOwn(responsibilities, step) ? responsibilities[step] : 'daniel';
}

export function casePerspective(state, step) {
  if (step === 5 && caseActor(state, step) === 'robin') return 'executive';
  if ([8, 9, 13, 14, 15, 16, 17].includes(step)) return 'project';
  if ([2, 11, 12].includes(step)) return 'specialist';
  return 'employee';
}

export function projectNumbers(state) {
  const data = caseData(state);
  const plan = workingEstimate(state);
  const records = data.records;
  const actualLabor = records.filter((row) => row.person).reduce((sum, row) => sum + row.amount, 0);
  const actualMaterial = records.filter((row) => !row.person).reduce((sum, row) => sum + row.amount, 0);
  const actualHours = records.reduce((sum, row) => sum + (row.hours || 0), 0);
  const bookedPlan = plan.rows.filter((row) => row.step < data.cursor);
  const plannedToDate = bookedPlan.reduce((sum, row) => sum + row.amount, 0) + (data.cursor > 10 ? plan.material : 0);
  const actual = actualLabor + actualMaterial;
  const expected = data.cursor >= bioSteps.length ? actual : actual + Math.max(0, plan.labor + plan.material - plannedToDate);
  const entries = bioSteps.map((step, index) => {
    const done = data.checks.find((row) => row.step === index);
    const delay = done ? (Date.parse(done.date) - Date.parse(step.date)) / day : null;
    return { ...step, index, done, delay };
  });
  return { ...plan, actual, actualHours, actualLabor, actualMaterial, plannedToDate, expected, entries,
    contribution: data.price - expected };
}

export function caseParticipants(state) {
  const data = caseData(state);
  const staffed = staffedPeople(caseProject(state));
  if (data.cursor === 0) return staffed;
  const team = new Set(['daniel', state.organization.areas.engineering.lead,...staffed]);
  if (data.cursor >= 4) {
    for (const row of workingEstimate(state).rows) team.add(row.person);
    team.add(state.organization.areas.mechanics.lead);
    team.add(state.organization.areas.cabinet.lead);
  }
  if (data.price > shippingLimit && data.cursor >= 5) team.add('robin');
  return [...team];
}

export function makeSchedule(state) {
  const work = workingEstimate(state);
  const rows = new Map();
  const keyOf = (id, week) => id + '-' + week;
  const caseId = biopackId;
  // Early sales and concept hours are logged separately. Here we reserve delivery capacity only.
  for (const row of work.rows.filter((item) => item.step >= 8)) {
    const last = weekOf(bioSteps[row.step].date);
    const span = { 8: 4, 9: 1, 10: 2, 11: 4, 12: 2, 13: 1, 14: 1, 15: 1, 16: 1, 17: 1 }[row.step];
    const first = Math.max(2, last - span + 1);
    let remaining = row.hours;
    for (let week = first; week <= last; week++) {
      const key = keyOf(row.person, week) + (row.note ? '-'+row.note : '');
      const current = rows.get(key);
      const plannedElsewhere = occupancy(state, week, [row.person], true).items.filter((item) => item.project !== caseId).reduce((sum, item) => sum + item.hours, 0);
      const available = Math.max(0, weeklyCapacity(state,row.person) - plannedElsewhere - [...rows.values()].filter(b=>b.person===row.person && b.week===week).reduce((sum,b)=>sum+b.hours,0));
      const target = Math.ceil(remaining / (last - week + 1));
      const hours = week === last ? remaining : Math.min(target, available);
      if (!hours) continue;
      rows.set(key, { id: 'biopack-slot-' + key, project: caseId, note: row.note, person: row.person, week, hours: (current?.hours || 0) + hours, label: 'BioPack · geplante Projektzeit', available: available + (current?.hours || 0) });
      remaining -= hours;
    }
  }
  return [...rows.values()];
}

export function syncCaseBookings(state) {
  const schedule = makeSchedule(state);
  state.bookings = state.bookings.filter((item) => !item.id.startsWith('biopack-slot-')).concat(schedule.map(({ available, ...entry }) => entry));
}

export function completeCaseStep(state, actor, role, lead = '', note = '') {
  const data = caseData(state);
  const cursor = data.cursor;
  if (cursor >= bioSteps.length || (cursor > 0 && (caseActor(state) !== actor || casePerspective(state, cursor) !== role))) return false;
  const p = caseProject(state);
  state.biopack = data;
  if (cursor === 0) {
    state.tasks.push({ id: 'biopack-intake', project: p.id, title: 'BioPack-Anfrage prüfen und Machbarkeit abstimmen', department: person('daniel').department,
      status: 'Übernommen', owner: 'daniel', hours: 2, due: bioSteps[1].date, priority: 'Normal', responsibility: 'execution',
      result: 'Abgestimmte erste Einschätzung für ' + mail.from, mandate: 'Kundenanfrage aufnehmen, technischen Bedarf klären und bei der Ingenieur-Fachverantwortung abstimmen.',
      process: 'machine', step: 0 });
  }
  if (cursor === 1) state.tasks.find((item) => item.id === 'biopack-intake').status = 'Abgeschlossen';
  if (cursor === 3) {
    p.contract = 'draft';
    p.stage = 1;
    p.phases = [{ stage: 0, start: 0, end: 0 }, { stage: 1, start: 0, end: 1 }, { stage: 2, start: 1, end: 2 }, { stage: 4, start: 2, end: 5 }, { stage: 5, start: 5, end: 6 }, { stage: 6, start: 7, end: 11 }];
    syncCaseBookings(state);
  }
  if (cursor === 4) { p.stage = 2; p.planned = workingEstimate(state).budget; }
  if (cursor === 6) p.contract = 'sent';
  if (cursor === 7) {
    if (person(lead)?.area === 'engineering') data.lead = lead;
    else data.lead = caseLead(state);
    p.owner = data.lead;
    p.contract = 'confirmed';
    p.stage = 4;
    syncCaseBookings(state);
  }
  if (cursor === 8) p.stage = 5;
  if (cursor === 10) p.stage = 6;
  if (cursor === 13) p.stage = 7;
  if (cursor === bioSteps.length - 1) p.completed = true;

  const plan = workingEstimate(state);
  const when = dateOfStep(cursor);
  const actualFactors = { 1: 1.10, 2: 1.04, 3: .95, 4: 1.04, 6: 1, 8: 1.06, 9: 1, 11: 1.09, 12: 1.07, 13: .98, 15: 1.03, 14: 1 };
  for (const row of plan.rows.filter((entry) => entry.step === cursor)) {
    if (data.records.some((entry) => entry.step === cursor && entry.person === row.person)) continue;
    const hours = Math.round(row.hours * (actualFactors[cursor] ?? 1) * 2) / 2;
    data.records.push({ step: cursor, person: row.person, hours, amount: Math.round(hours * rate(row.person)), date: when, note: 'Vorbereiteter Leistungsnachweis' });
  }
  if (cursor === 10) data.records.push({ step: cursor, amount: plan.material + 1250, date: when, note: 'Material und Zukaufteile laut Beispielsrechnung' });
  data.checks.push({ step: cursor, date: when, actor, note });
  data.cursor += 1;
  p.actual = projectNumbers(state).actual;
  p.events.push(bioSteps[cursor].title + ' · abgeschlossen');
  if (cursor === 5) addHistory(state, { project: biopackId, title: 'Angebot kaufmännisch freigegeben', reason: note || 'Angebot und Kostenannahmen geprüft.', authority: role === 'executive' ? 'Geschäftsführung' : 'Vertrieb' });
  return true;
}

export function caseWeek(week) {
  if (weeks[week]) return 'KW ' + String(weeks[week].number).padStart(2, '0');
  return 'KW ' + (week + 2);
}
