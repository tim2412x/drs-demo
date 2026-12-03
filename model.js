import { departments, people, seed, weeks, stages } from './data.js';

export const storageKey = 'drs-demo-v1';
export const person = (id) => people.find((item) => item.id === id);
export const project = (state, id) => state.projects.find((item) => item.id === id);
export const isConfirmed = (state, booking) => project(state, booking.project)?.contract === 'confirmed';
export const nextId = () => globalThis.crypto.randomUUID();

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Array.isArray(saved.projects) && Array.isArray(saved.bookings) && Array.isArray(saved.tasks) && Array.isArray(saved.decisions) && Array.isArray(saved.history) && person(saved.actor)?.role === saved.role) return saved;
  } catch {
    // A blocked or invalid store can still run the demo in memory.
  }
  return structuredClone(seed);
}

export function records(state, week, personIds) {
  return state.bookings.filter((item) => item.week === week && personIds.includes(item.person));
}

export function occupancy(state, week, personIds, includeTentative = true) {
  const capacity = personIds.reduce((total, id) => total + person(id).capacity, 0);
  const items = records(state, week, personIds);
  const confirmed = items.filter((item) => isConfirmed(state, item)).reduce((sum, item) => sum + item.hours, 0);
  const tentative = items.filter((item) => !isConfirmed(state, item)).reduce((sum, item) => sum + item.hours, 0);
  return { capacity, confirmed, tentative, hours: confirmed + (includeTentative ? tentative : 0), items };
}

export function problem(state, week, ids, includeTentative = true) {
  const loads = ids.map((id) => ({ id, ...occupancy(state, week, [id], includeTentative) }));
  const confirmed = loads.find((load) => load.confirmed > load.capacity);
  if (confirmed) return { type: 'conflict', ...confirmed };
  const predicted = loads.find((load) => load.hours > load.capacity);
  return predicted ? { type: 'forecast', ...predicted } : null;
}

export const operations = people.filter((item) => departments.includes(item.department)).map((item) => item.id);
export const confirmedIssues = (state) => weeks.flatMap((week) => operations.filter((id) => problem(state, week.index, [id], false)).map((id) => ({ id, week: week.index })));

export function bookingOptions(state, booking) {
  const p = project(state, booking.project);
  return weeks
    .filter((week) => week.index !== booking.week && Math.abs(week.index - booking.week) === 1 && week.from <= p.due)
    .filter((week) => week.index >= (p.phases.find((phase) => phase.stage === 6)?.end ?? 0))
    .filter((week) => occupancy(state, week.index, [booking.person], false).hours + booking.hours <= person(booking.person).capacity);
}

export function moveBooking(state, booking, week) {
  const p = project(state, booking.project);
  booking.week = week;
  const onsite = p.phases.find((phase) => phase.stage === 7);
  if (onsite) onsite.start = onsite.end = week;
}

export function decisionMandate(state, decision) {
  const p = project(state, decision.project);
  if (decision.kind === 'customer' || (decision.kind === 'budget' && decision.amount > p.limit)) return { level: 'red', label: 'Rot', role: 'Geschäftsführung', allowed: state.role === 'executive' };
  if (decision.kind === 'technical') {
    const task = state.tasks.find((item) => item.id === decision.task);
    return { level: 'yellow', label: 'Gelb', role: 'Fachverantwortung', allowed: state.role === 'specialist' && person(state.actor).department === task.department };
  }
  return { level: 'green', label: 'Grün', role: 'Projektverantwortung', allowed: state.role === 'project' && p.owner === state.actor };
}

export function addHistory(state, { project: projectId = '', title, reason, authority }) {
  state.history.unshift({ project: projectId, title, reason, authority, actor: state.actor, timestamp: new Date().toISOString() });
}

export function makeProject(owner, request) {
  return {
    id: nextId(), owner, name: request.name, client: request.client, goal: request.goal, brief: '',
    planned: 0, actual: 0, limit: 0, due: request.due, stage: 0, contract: 'inquiry',
    risk: 'Anforderungen und Machbarkeit mit dem Kunden klären.', phases: [{ stage: 0, start: 0, end: 0 }],
    events: ['Kundenanfrage erfasst'], fromSample: request.fromSample,
  };
}

export function confirmDraft(state, p, brief, packages) {
  p.brief = brief;
  p.stage = 1;
  p.contract = 'draft';
  p.events.push('Lastenheft und Arbeitspakete bestätigt');
  p.phases = [{ stage: 0, start: 0, end: 0 }, { stage: 1, start: 1, end: 1 }, { stage: 2, start: 2, end: 2 }, ...packages.map((item) => ({ stage: item.stage, start: item.week, end: item.week }))];
  for (const item of packages) {
    const member = person(item.person);
    const task = nextId();
    state.tasks.push({
      id: task, project: p.id, title: item.title, department: member.department, status: 'Offen', owner: '',
      hours: item.hours, due: [weeks[item.week].to, p.due].sort()[0], priority: 'Normal', result: item.result,
      mandate: 'Vorgehen innerhalb des bestätigten Lastenhefts wählen. Abweichungen mit der Projektleitung klären.',
    });
    state.bookings.push({ id: nextId(), project: p.id, person: member.id, task, week: item.week, hours: item.hours, label: item.title, flexible: item.stage === 7 });
  }
}

export function moveStage(p) {
  p.stage += 1;
  p.events.push(stages[p.stage] + ' begonnen');
}
