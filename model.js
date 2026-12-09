import { approvalRoles } from './mandates.js?v=9';
import { projectTypes, kindOf, deliveryPhases } from './project-types.js?v=9';
import { areas, draftPackages, people, seed, weeks } from './data.js?v=9';
import { workflows } from './process-data.js?v=9';

export const storageKey = 'drs-demo-v2';
const legacyKey = 'drs-demo-v1';
export const person = (id) => people.find((item) => item.id === id);
export const project = (state, id) => state.projects.find((item) => item.id === id);
export const areaOf = (id) => areas.find((item) => item.id === id || item.name === id);
export const areaForPerson = (id) => areaOf(person(id)?.area);
export const membersOf = (area) => people.filter((item) => item.area === area);
export const isConfirmed = (state, booking) => !booking.project || project(state, booking.project)?.contract === 'confirmed';
export const nextId = () => globalThis.crypto.randomUUID();

export const weeklyCapacity = (state,id) => state.organization.limits?.[id]?.capacity ?? person(id).capacity;

export function userRoles(state, id) {
  const available = ['employee'];
  if (state.biopack?.lead===id || state.projects.some((item) => item.owner === id) || state.organization.committee.includes(id)) available.push('project');
  if (Object.keys(state.organization.areas).some(area=>approvalRoles(state,area).includes(id)) || Object.values(state.organization.areas).some((item) => item.lead === id || item.deputy === id)) available.push('specialist');
  if (id === 'robin') available.push('executive');
  return available;
}

function readStored(key) {
  return JSON.parse(localStorage.getItem(key));
}

function migrate(previous) {
  const fresh = structuredClone(seed);
  if (!previous || !['projects', 'bookings', 'tasks', 'decisions', 'history'].every((field) => Array.isArray(previous[field]))) return fresh;
  for (const field of ['projects', 'bookings', 'tasks', 'decisions']) {
    const byId = new Map(fresh[field].map((item) => [item.id, item]));
    for (const item of previous[field]) {
      const current = byId.get(item.id);
      if (field === 'projects') byId.set(item.id, { type: 'external', workflow: 'machine', ...current, ...item });
      else if (field === 'tasks') {
        const renamed = { Konstruktion: 'Ingenieurkonstruktion', Montage: 'Mechanische Fertigung', Beschaffung: 'Allgemeine Verwaltung', Inbetriebnahme: 'Schaltschrankbau', Projektleitung: 'Ingenieurkonstruktion' };
        byId.set(item.id, { ...current, ...item, department: renamed[item.department] ?? item.department });
      } else byId.set(item.id, { ...current, ...item });
    }
    fresh[field] = [...byId.values()];
  }
  fresh.history = previous.history;
  fresh.actor = person(previous.actor) ? previous.actor : fresh.actor;
  fresh.role = userRoles(fresh, fresh.actor).includes(previous.role) ? previous.role : 'employee';
  return fresh;
}

function upgradeDemo(state) {
  if (state.revision === 5) return state;
  // Existing records keep the phase on which they were originally recorded.
  const oldIndices = [0,1,2,3,4,5,6,7,8,10,11,12,13,16,17];
  const bio = project(state, 'biopack');
  if (bio?.phaseRoles) bio.phaseRoles = Object.fromEntries(Object.entries(bio.phaseRoles).map(([i, row]) => [oldIndices[i], row]));
  if (state.biopack) {
    const data = state.biopack;
    for (const row of [...data.records, ...data.checks]) row.step = oldIndices[row.step];
    // Resume at the next outstanding step, including newly inserted approvals.
    data.cursor = data.cursor === 0 ? 0 : oldIndices[data.cursor - 1] + 1;
  }
  if (state.revision === 4) { state.revision = 5; return state; }
  const sample = seed.projects.find((item) => item.id === 'biopack');
  if (!project(state, sample.id)) state.projects.push(structuredClone(sample));
  const baseline = new Map(seed.bookings.filter((item) => item.id.startsWith('work-')).map((item) => [item.id, item]));
  state.bookings = state.bookings.map((item) => {
    const current = baseline.get(item.id);
    return current ? { ...item, project: current.project, label: current.label } : item;
  });
  state.revision = 5;
  return state;
}

export function staffedPeople(p) {
  return [...new Set(Object.values(p.phaseRoles || {}).flatMap(row => [row,...Object.values(row.parts || {})])
    .flatMap(row=>[row.signed?.worker || row.worker,row.signed?.actor || row.reviewer]).filter(id=>person(id)))];
}

export function projectTeam(state, p) {
  const members = new Set([p.owner,...staffedPeople(p)]);
  for (const task of state.tasks.filter((item) => item.project === p.id && item.owner)) members.add(task.owner);
  for (const booking of state.bookings.filter((item) => item.project === p.id)) members.add(booking.person);
  return [...members].filter((id) => person(id));
}

export function loadState() {
  try {
    const saved = readStored(storageKey);
    if (saved?.organization && Array.isArray(saved.projects) && Array.isArray(saved.bookings) && Array.isArray(saved.tasks) && Array.isArray(saved.decisions) && Array.isArray(saved.history) && person(saved.actor)) {
      if (!userRoles(saved, saved.actor).includes(saved.role)) saved.role = 'employee';
      return upgradeDemo(saved);
    }
    return upgradeDemo(migrate(readStored(legacyKey)));
  } catch {
    return upgradeDemo(structuredClone(seed));
  }
}

export function records(state, week, personIds) {
  return state.bookings.filter((item) => item.week === week && personIds.includes(item.person));
}

export function occupancy(state, week, personIds, includeTentative = true) {
  const capacity = personIds.reduce((total, id) => total + weeklyCapacity(state,id), 0);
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

export const operations = people.map((item) => item.id);
export const confirmedIssues = (state) => weeks.flatMap((week) => operations.filter((id) => problem(state, week.index, [id], false)).map((id) => ({ id, week: week.index })));

export function bookingOptions(state, booking) {
  const p = project(state, booking.project);
  return weeks
    .filter((week) => week.index !== booking.week && Math.abs(week.index - booking.week) === 1 && week.from <= p.due)
    .filter((week) => week.index >= (p.phases.find((phase) => phase.stage === 6)?.end ?? 0))
    .filter((week) => occupancy(state, week.index, [booking.person], false).hours + booking.hours <= weeklyCapacity(state,booking.person));
}

export function moveBooking(state, booking, week) {
  const p = project(state, booking.project);
  booking.week = week;
  const onsite = p.phases.find((phase) => phase.stage === 7);
  if (onsite) onsite.start = onsite.end = week;
}

export const taskResponsibility = (task) => task.responsibility ?? (task.id === 't7' ? 'technical' : 'execution');
export const responsibilityLabels = { project: 'Projektverantwortung', technical: 'Fachverantwortung', execution: 'Ausführung' };
export const ownsProject = (state, p) => Boolean(p && state.role === 'project' && state.actor === p.owner);
export const inCommittee = (state) => state.role === 'project' && state.organization.committee.includes(state.actor);
export const hasAreaMandate = (state, areaId) => {
  const assignment = state.organization.areas[areaId];
  return Boolean(assignment && state.role === 'specialist' && [assignment.lead, assignment.deputy].includes(state.actor));
};

export function taskCandidates(state, task) {
  const kind = taskResponsibility(task);
  if (kind === 'project') return [person(project(state, task.project).owner)];
  return people.filter((member) => member.department === task.department);
}

export function canClaimTask(state, task) {
  if (!task || task.owner || task.status !== 'Offen') return false;
  const kind = taskResponsibility(task);
  if (kind === 'project') return ownsProject(state, project(state, task.project));
  if (kind === 'technical') return hasAreaMandate(state, areaOf(task.department)?.id);
  return state.role === 'employee' && person(state.actor).department === task.department;
}

export function taskAuthority(state, task) {
  const kind = taskResponsibility(task);
  if (kind === 'project') return person(project(state, task.project).owner).name;
  if (kind === 'technical') {
    const assignment = state.organization.areas[areaOf(task.department)?.id];
    return person(assignment?.lead)?.name ?? 'Zuständige Fachverantwortung';
  }
  return person(task.owner)?.name ?? 'Übernehmende Person im Fachbereich';
}

export function decisionMandate(state, decision) {
  const p = project(state, decision.project);
  if (decision.kind === 'customer' || (decision.kind === 'budget' && decision.amount > p.limit)) return { level: 'red', label: 'Rot', role: 'Geschäftsführung', owner: person('robin').name, allowed: state.role === 'executive' };
  if (decision.kind === 'technical') {
    const task = state.tasks.find((item) => item.id === decision.task);
    const area = areaOf(task.department);
    const assignment = state.organization.areas[area?.id];
    const reviewers = approvalRoles(state,area?.id).filter((id) => id && id !== p.owner && id !== task.owner);
    return { level: 'yellow', label: 'Gelb', role: 'Fachverantwortung', owner: reviewers.map((id) => person(id).name).join(' / ') || 'Unabhängige Vertretung festlegen',
      allowed: state.role === 'specialist' && reviewers.includes(state.actor) };
  }
  return { level: 'green', label: 'Grün', role: 'Projektverantwortung', owner: person(p.owner).name, allowed: ownsProject(state, p) };
}

export const percent = ({ hours, capacity }) => capacity ? Math.round(hours / capacity * 100) : 0;

export function loadSignal(load) {
  if (load.hours > load.capacity) return { light: 'red', title: 'Überlast' };
  if (load.hours * 100 > load.capacity * 90) return { light: 'yellow', title: 'Wenig Puffer' };
  if (load.hours * 100 < load.capacity * 65) return { light: 'yellow', title: 'Unter Ziel' };
  return { light: 'green', title: 'Im Zielbereich' };
}

export function partnerCandidate(state, week) {
  if (state.bookings.some((item) => item.id === 'partner-extra-' + week)) return null;
  const p = project(state, 'field');
  if (!p || week < 2 || weeks[week].from > p.due) return null;
  const cabinet = membersOf('cabinet');
  const load = occupancy(state, week, cabinet.map((item) => item.id), true);
  if (load.hours * 100 >= load.capacity * 65) return null;
  const best = cabinet.filter((item) => item.skills.toLowerCase().includes('inbetriebnahme')).map((item) => ({ item, ...occupancy(state, week, [item.id], true) }))
    .filter((entry) => entry.capacity - entry.hours >= 16)
    .sort((a, b) => a.hours - b.hours || Number(b.item.id === 'lina') - Number(a.item.id === 'lina'))[0];
  return best ? { p, person: best.item, hours: 16, load } : null;
}

export function stepsFor(p) {
  if (p.planSteps) {
    const standard=stepsFor({...p,planSteps:undefined});
    return p.planSteps.map(row=>({...((row.base!=null && standard[row.base]) || {
      when:'Die vorherige Phase ist abgeschlossen.',assist:'Prüfpunkte zusammenstellen.',example:'Ergebnis und offene Punkte im Projekt dokumentieren.',human:'Die Projektleitung bestätigt das Ergebnis.',owner:'Projektverantwortung'
    }),title:row.title}));
  }
  const base = (workflows[p.workflow] || workflows.machine).steps;
  const phases = deliveryPhases(p);
  if (!phases) return base;
  return [...base.slice(0, 4), ...phases.map((title, i) => ({
    ...base[Math.min(i + 4, base.length - 1)], title,
    when: 'Die vorausgehende Phase ist abgeschlossen.',
    assist: 'Anforderungen und offene Prüfpunkte für diesen Schritt zusammenstellen.',
    example: 'Die aktuelle Unterlage mit der vereinbarten Anforderung abgleichen.',
    human: 'Das Team dokumentiert das Ergebnis. Die im Verantwortungsverlauf benannte Person prüft die Freigabe.',
  }))];
}

export function packagesFor(p) {
  const area = projectTypes[kindOf(p)].area;
  return stepsFor(p).slice(4).map((step, i) => {
    const base = draftPackages[Math.min(i, draftPackages.length - 1)];
    return { ...base, stage: i + 4, title: step.title, person: area ? membersOf(area)[0].id : base.person,
      result: 'Dokumentiertes Ergebnis für „' + step.title + '“.', week: Math.min(base.week, 11) };
  });
}

export function addHistory(state, { project: projectId = '', title, reason, authority }) {
  state.history.unshift({ project: projectId, title, reason, authority, actor: state.actor, timestamp: new Date().toISOString() });
}

export function makeProject(owner, request) {
  return {
    id: nextId(), owner, name: request.name, client: request.client, goal: request.goal, brief: '',
    planned: 0, actual: 0, limit: 0, due: request.due, stage: 0, contract: 'inquiry', type: 'external', workflow: 'machine',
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
  p.events.push(stepsFor(p)[p.stage].title + ' begonnen');
}
