import { approvalRoles } from './mandates.js?v=9';
import { deliveryPhases, kindOf, projectTypes } from './project-types.js?v=9';
import { bioSteps, biopackId } from './biopack-data.js?v=9';
import { caseData, caseLead, shippingLimit } from './biopack-model.js?v=9';
import { addHistory, membersOf, person, projectTeam, stepsFor } from './model.js?v=9';

const machine = [
  ['sales','self','Kundenanfrage erfasst'], ['engineering','project','Lastenheft abgestimmt'],
  ['sales','project','Kalkulation und Lieferzusage geprüft'], ['management','project','Auftrag und Kapazitäten bestätigt'],
  ['engineering','technical','Zeichnung und Schnittstellen geprüft'], ['buy','self','Bestellung gegen Stückliste geprüft'],
  ['mechanics','technical','Montage und Prüfprotokoll freigegeben'], ['cabinet','project','Übergabeprotokoll mit Kundenabnahme'],
];
const bio = [
  ['sales','self','Anfrage im Vertrieb übernommen'], ['sales','engineering','Technische Machbarkeit beurteilt'],
  ['sales','engineering','Lastenheft mit dem Kunden abgestimmt'], ['sales','self','Kapazität und Lieferfenster geprüft'],
  ['sales','self','Vergleichsprojekte und Kostenansatz geprüft'], ['sales','price','Angebot kaufmännisch freigegeben'],
  ['sales','self','Versand der freigegebenen Angebotsversion'], ['sales','self','Auftrag und Benennung der Projektleitung'],
  ['engineering','technical','Konstruktionszeichnung nach Ingenieurstandard geprüft'], ['engineering','project','Schriftliche Kundenfreigabe zur Zeichnung dokumentiert'], ['buy','self','Bestellung mit freigegebener Stückliste abgeglichen'],
  ['mechanics','technical','Prototyp aufgebaut und Formatwechsel geprüft'], ['cabinet','technical','Schaltplan und SPS-Testprotokoll geprüft'],
  ['mechanics','management','Factory Acceptance und Transportfreigabe dokumentiert'], ['mechanics','project','Abbau und Wiederaufbau protokolliert'], ['plc','technical','Produktionsanlauf mit Durchsatztest dokumentiert'], ['cabinet','management','Kundenabnahme und Einweisung dokumentiert'],
  ['management','management','Nachkalkulation und Abschlussakte vollständig'],
];
const software = [
  ...machine.slice(0,1), ['delivery','project','Anforderungen und Abnahmekriterien bestätigt'], ...machine.slice(2,4),
  ['delivery','self','Implementierung anhand der Anforderungen geprüft'], ['delivery','project','Integration und Schnittstellen geprüft'],
  ['delivery','technical','Release und Testergebnisse freigegeben'], ['delivery','project','Kundenübergabe bestätigt'],
];
const service = [
  ['sales','project','Partneranfrage geklärt'], ['cabinet','technical','Einsatz technisch geprüft'], ...machine.slice(2,4),
  ['cabinet','project','Einsatzfenster mit dem Partner bestätigt'], ['cabinet','self','Werkzeuge und Einsatzunterlagen geprüft'],
  ['cabinet','technical','Vor-Ort-Prüfung dokumentiert'], ['cabinet','project','Partnerübergabe bestätigt'],
];
const internal = [
  ['delivery','self','Bedarf dokumentiert'], ['management','project','Ziel vereinbart'], ['delivery','project','Aufwand und Belegung abgestimmt'],
  ['management','project','Interner Auftrag bestätigt'], ['delivery','self','Arbeitsergebnis dokumentiert'], ['delivery','project','Erprobung ausgewertet'],
  ['delivery','technical','Standard und Prüfergebnis freigegeben'], ['management','project','Übergabe in den Alltag bestätigt'],
];

export const ownerRole = { employee: 'Eigenes Mandat', project: 'Projektleitung', specialist: 'Fachverantwortung', executive: 'Geschäftsführung' };
export const currentPhase = (state, p) => p.id === biopackId ? caseData(state).cursor : p.completed ? stepsFor(p).length : p.stage;

function deliveryArea(p) {
  if (p.workflow === 'software') return p.id === 'sps' ? 'plc' : p.id === 'code' ? 'software' : person(p.owner).area;
  return p.id === 'training' ? 'training' : p.id === 'standard' ? 'engineering' : p.id === 'office' ? 'admin' : person(p.owner).area;
}

function operators(group, state, p, lead) {
  if (group === 'sales') return [person('daniel')];
  if (group === 'buy') return ['jule','pia'].map(person);
  if (group === 'management') return [person(lead)];
  const area = group === 'delivery' ? deliveryArea(p) : group;
  const team = new Set([p.owner,...state.bookings.filter(b=>b.project===p.id).map(b=>b.person),
    ...state.tasks.filter(t=>t.project===p.id && t.owner).map(t=>t.owner)]);
  const suggested = { engineering: 'nina', cabinet: 'lina', mechanics: 'merve', plc: 'tobias', software: 'zoe', admin: 'jule', training: 'sara' }[area];
  const rank = id => (id === suggested && (team.has(id) || p.id === biopackId) ? 0 : team.has(id) && id !== lead && id !== state.organization.areas[area]?.lead ? 1 : id === suggested ? 2 : 3);
  return membersOf(area).filter(member => member.id !== 'robin').sort((a,b) => rank(a.id) - rank(b.id));
}

function partialChecks(state,p,index,lead,cursor,record) {
  const relevant = projectTeam(state,p).map(id => person(id).area);
  const extra = p.id === biopackId ? ({12:['plc'],13:['cabinet','plc'],14:['plc']}[index] || [])
    : p.workflow === 'machine' && !deliveryPhases(p) && (p.planSteps ? p.planSteps[index]?.base : index) === 6 ? ['cabinet','plc'].filter(area=>relevant.includes(area)) : [];
  return extra.map(area=>{
    const candidates=operators(area,state,p,lead);
    const reviewersForArea=approvalRoles(state,area);
    const valid=candidates.filter(m=>reviewersForArea.some(id=>id && id!==m.id && id!==lead));
    const memo=record.parts?.[area] || {}, signed=memo.signed;
    const worker=valid.find(m=>m.id===memo.worker)?.id || valid[0]?.id || candidates[0].id;
    const reviewers=reviewersForArea.filter(id=>id && id!==worker && id!==lead);
    const reviewer=reviewers.includes(memo.reviewer)?memo.reviewer:reviewers[0];
    const output=area==='plc'?'SPS-Signale und Testergebnisse geprüft':'Elektrische Prüfung und Übergabeprotokoll geprüft';
    return {index,part:area,title:area==='plc'?'SPS-Prüfung':'Elektrische Prüfung',output,worker:signed?.worker||worker,area,
      reviewer:signed?.actor||reviewer,role:'specialist',candidates:valid,reviewers,signed,current:index===cursor,past:index<cursor,future:index>cursor,parts:[]};
  });
}

export function phasePlan(state, p) {
  const special = p.id === biopackId;
  const base = ({ machine, software, service, internal }[p.workflow] || machine);
  const steps = special ? bioSteps : stepsFor(p);
  const phases = deliveryPhases(p);
  const area = projectTypes[kindOf(p)].area || 'delivery';
  const standard = special ? bio : phases ? [...base.slice(0, 4), ...phases.map((title, i) =>
    [area, i === phases.length - 1 ? 'project' : 'technical', 'Prüfvermerk und Ergebnis zu „' + title + '“ dokumentiert'])] : base;
  const plan=p.planSteps ? p.planSteps.map(r=>r.base!=null && standard[r.base] || ['management','project','Ergebnis für „'+r.title+'“ dokumentiert']) : standard;
  const cursor = currentPhase(state,p);
  const lead = special ? caseLead(state) : p.owner;
  return plan.map(([group, policy, output], index) => {
    const record = p.phaseRoles?.[index] || {};
    let candidates = operators(group, state, p, lead);
    if (policy === 'technical') {
      const reviewersForArea = approvalRoles(state,person(candidates[0].id).area);
      const independent = candidates.filter(m => reviewersForArea.some(id => id && id !== lead && id !== m.id));
      if (independent.length) candidates = independent;
    }
    const worker = candidates.find(mem => mem.id === record.worker)?.id || candidates[0]?.id;
    const area = person(worker)?.area;
    let role = 'employee', reviewers = [worker];
    if (['project','management'].includes(policy)) { role = 'project'; reviewers = [lead]; }
    if (policy === 'price' && caseData(state).price > shippingLimit) { role = 'executive'; reviewers = ['robin']; }
    if (policy === 'technical' || policy === 'engineering') {
      role = 'specialist';
      const reviewArea = policy === 'engineering' ? 'engineering' : area;
      const reviewersForArea = approvalRoles(state,reviewArea);
      // Before order, the engineering specialist may review the sales team's requirements.
      reviewers = reviewersForArea.filter(id => id && id !== worker && (policy === 'engineering' || id !== lead));
    }
    const reviewer = reviewers.includes(record.reviewer) ? record.reviewer : reviewers[0];
    const signed = record.signed;
    const title = special ? steps[index].short : steps[index].title;
    return { index, title, output, worker: signed?.worker || worker, area: signed?.area || area,
      parts: partialChecks(state,p,index,lead,cursor,record), reviewer: signed?.actor || reviewer, role: signed?.role || role, candidates, reviewers, signed, current: index === cursor,
      past: index < cursor, future: index > cursor, status: signed ? 'Freigegeben' : index < cursor ? 'Abgeschlossen' : index === cursor ? 'Freigabe fällig' : 'Geplant' };
  });
}

export function editPhase(state, p, phase, slot, id) {
  if (!phase || phase.past || phase.signed || !canStaff(state,p) || !['worker','reviewer'].includes(slot)) return false;
  const allowed = slot === 'worker' ? phase.candidates.some(item => item.id === id) : phase.reviewers.includes(id);
  if (!allowed) return false;
  const roles = p.phaseRoles ||= {};
  const stage = roles[phase.index] ||= {};
  const record = phase.part ? ((stage.parts ||= {})[phase.part] ||= {}) : stage;
  record[slot] = id;
  addHistory(state,{project:p.id,title: phase.title + ' · Besetzung geändert', reason:(slot === 'worker' ? 'Ausführung' : 'Freigabe') + ' durch ' + person(id).name, authority:state.role === 'executive' ? 'Geschäftsführung' : 'Projektverantwortung'});
  return true;
}

export const canStaff = (state,p) => state.role === 'executive' || (state.role === 'project' && (state.actor === p.owner || (p.id === biopackId && caseData(state).cursor < 8 && state.actor === caseLead(state))));
export const canSign = (state, phase) => Boolean(phase?.current && !phase.signed && phase.parts.every(part => part.signed) && phase.reviewer === state.actor && phase.role === state.role);

export function signPhase(state, p, phase, note) {
  if (!canSign(state,phase) || !note.trim()) return false;
  const roles = p.phaseRoles ||= {};
  const stage = roles[phase.index] ||= {};
  const record = phase.part ? ((stage.parts ||= {})[phase.part] ||= {}) : stage;
  record.signed = { actor:state.actor, worker:phase.worker, role:phase.role, area:phase.area, at:new Date().toISOString(), note:note.trim() };
  addHistory(state,{project:p.id, title:phase.title + ' · freigegeben', reason:phase.output + '. ' + note.trim(), authority:ownerRole[phase.role]});
  if (!phase.part && p.id !== biopackId && phase.index === stepsFor(p).length - 1) p.completed = true;
  return true;
}
