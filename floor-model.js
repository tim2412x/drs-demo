import {people,weeks} from './data.js?v=9';
import {addHistory,areaOf,hasAreaMandate,occupancy,person,project,taskResponsibility} from './model.js?v=9';
import {categories,defaults,mandates,approvalRoles} from './mandates.js?v=9';
import {phasePlan} from './phase-plan.js?v=9';
import {caseData} from './biopack-model.js?v=9';

export const rooms=[
  ['bureau','Büro', ['daniel','jule','pia',''],2],
  ['open','Büro · offene Fläche',people.filter(m=>['plc','software'].includes(m.area)).map(m=>m.id).concat(['','']),3],
  ['assist','Assistenz',['alina'],1],['chief','Geschäftsführung',['robin'],1],
  ['extension','Konstruktionsbüro',people.filter(m=>m.area==='engineering').map(m=>m.id).concat(['']),3],
  ['hall','Konstruktionshalle',people.filter(m=>['mechanics','cabinet','training'].includes(m.area)).map(m=>m.id).concat(['','']),4],
];
export const initialSeats=Object.fromEntries(rooms.flatMap(([room,,ids])=>ids.map((id,i)=>[room+'-'+i,id])));
export const seats=s=>({...initialSeats,...s.organization.seats});
export const limits=(s,id)=>({...defaults,...s.organization.limits?.[id]});
export function notes(s) {
  const list=mandates(s);
  for(const p of s.projects.filter(p=>!p.completed)) list.push({key:'p-'+p.id,cat:'projekt',title:p.name,project:p.id,owner:p.id==='biopack'&&caseData(s).cursor<8 ? caseData(s).lead || s.organization.areas.engineering.lead : p.owner});
  for(const t of s.tasks.filter(t=>t.status!=='Abgeschlossen')) list.push({key:'t-'+t.id,cat:'aufgabe',title:t.title,project:t.project,owner:t.owner,task:t.id,area:areaOf(t.department)?.id});
  const p=project(s,'biopack');
  if(p && caseData(s).cursor<=8 && !p.phaseRoles?.[8]?.signed) {
    const row=phasePlan(s,p)[8];
    list.push({key:'bio-design',cat:'aufgabe',title:'Konstruktion · BioPack',project:p.id,owner:row.worker,area:'engineering',phase:8});
  }
  return list;
}
export function canTransfer(s,n) {
  if(s.role==='executive') return true;
  if(n.cat!=='aufgabe') return false;
  return (s.role==='project' && project(s,n.project)?.owner===s.actor) || hasAreaMandate(s,n.area);
}
function blocked(s,n,id) {
  const m=person(id),p=project(s,n.project);
  if(n.cat==='projekt' && (m.area==='training'||(p.id==='biopack' && m.area!=='engineering'))) return 'Projektleitung außerhalb des zulässigen Fachbereichs';
  if(n.area && m.area!==n.area && !(n.cat==='fach' && n.area==='training' && ['mechanics','cabinet','engineering'].includes(m.area))) return 'Fachbereich passt nicht';
  if(n.task) {
    const task=s.tasks.find(t=>t.id===n.task);
    if(taskResponsibility(task)==='technical' && !approvalRoles(s,n.area).some(r=>r!==id && r!==p.owner)) return 'Keine unabhängige fachliche Freigabe möglich';
    if(taskResponsibility(task)==='project' && id!==p.owner) return 'Aufgabe der Projektleitung';
  }
  if(n.phase!==undefined && !phasePlan(s,p)[n.phase].candidates.some(m=>m.id===id)) return 'Unabhängige Prüfung erforderlich';
  return '';
}
// Existing task bookings are authoritative. For unitemized plans, carve the task
// out of its project allocation before adding any previously unscheduled hours.
export function transfers(s,n,week) {
  const rows=[];
  const tasks=n.task ? s.tasks.filter(t=>t.id===n.task) : n.cat==='projekt' ? s.tasks.filter(t=>t.project===n.project && taskResponsibility(t)==='project' && t.status!=='Abgeschlossen' && t.owner===n.owner) : [];
  const pool=new Map();
  for(const task of tasks) {
    const linked=s.bookings.filter(b=>b.task===task.id);
    if(linked.length) {
      for(const b of linked.filter(b=>b.week>=week && !b.actual && !b.completed)) rows.push({booking:b,h:b.hours,week:b.week,task});
      continue;
    }
    let left=task.hours || 0;
    for(const b of s.bookings.filter(b=>b.week===week && b.person===task.owner && b.project===task.project && !b.task && !b.note && !b.actual && !b.completed)) {
      const room=pool.get(b.id)??b.hours,h=Math.min(room,left);
      if(h) rows.push({booking:b,h,week,task,split:true});
      pool.set(b.id,room-h);left-=h;
      if(!left) break;
    }
    if(left) rows.push({h:left,week,task});
  }
  for(const b of s.bookings.filter(b=>b.note===n.key && b.week>=week && !b.actual && !b.completed)) rows.push({booking:b,h:b.hours,week:b.week});
  return rows;
}
export function assessment(s,n,id,week,list,rows) {
  const reason=blocked(s,n,id), max=limits(s,id)[n.cat], count=list.filter(x=>x.cat===n.cat && x.owner===id).length+Number(n.owner!==id);
  const warnings=count>max ? [count+' von '+max+' · '+categories[n.cat]] : [];
  if(n.cat==='projekt') {
    const accompanying=s.tasks.filter(t=>t.project===n.project && t.owner===n.owner && t.status!=='Abgeschlossen' && taskResponsibility(t)==='project').length;
    const total=list.filter(x=>x.cat==='aufgabe' && x.owner===id).length+accompanying;
    if(accompanying && total>limits(s,id).aufgabe) warnings.push(total+' von '+limits(s,id).aufgabe+' · Projektaufgaben');
  }
  const deltas=new Map([[week,0]]);
  for(const r of rows) deltas.set(r.week,(deltas.get(r.week)||0)+(r.booking?.person===id?0:r.h));
  for(const [w,h] of deltas) {
    const o=occupancy(s,w,[id],true);
    if(o.hours+h>o.capacity) warnings.push((o.hours+h)+' von '+o.capacity+' h · KW '+(weeks[w]?.number??w+2));
  }
  return {reason,warnings,count,max};
}
export function transfer(s,n,id,week,note='') {
  const list=notes(s),current=list.find(x=>x.key===n.key);
  if(!current || current.owner!==n.owner || !person(id) || id===n.owner || !canTransfer(s,current)) return false;
  const rows=transfers(s,current,week),check=assessment(s,current,id,week,list,rows);
  if(check.reason || (check.warnings.length && !note.trim())) return false;
  for(const row of rows) {
    const b=row.booking;
    if(b && !row.split) { b.person=id; continue; }
    if(b) b.hours-=row.h;
    s.bookings.push({id:crypto.randomUUID(),week:row.week,project:n.project,person:id,task:row.task.id,hours:row.h,label:row.task.title});
  }
  s.bookings=s.bookings.filter(b=>b.hours!==0);
  const p=project(s,n.project);
  if(n.cat==='projekt'){
    if(p.id==='biopack') { s.biopack=caseData(s);s.biopack.lead=id; }
    if(p.id!=='biopack'||caseData(s).cursor>=8) p.owner=id;
    for(const t of s.tasks.filter(t=>t.project===p.id && taskResponsibility(t)==='project' && t.status!=='Abgeschlossen')) {
      if(t.owner===n.owner) t.owner=id;
      t.department=person(id).department;
    }
  } else if(n.task) {
    const t=s.tasks.find(t=>t.id===n.task);t.owner=id;if(t.status==='Offen') t.status='Übernommen';
  } else if(n.phase!==undefined) {
    ((p.phaseRoles ||= {})[n.phase] ||= {}).worker=id;
  } else (s.organization.mandates ||= {})[n.key]=id;
  addHistory(s,{project:n.project,title:n.title+' übertragen',reason:(person(n.owner)?.name||'Offen')+' → '+person(id).name+(note?' · '+note:''),authority:person(s.actor).name});
  return true;
}
