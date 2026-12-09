import { projectTypes, kindOf } from './project-types.js?v=9';
import { afterSales } from './project-sources.js?v=9';
import { bioSteps, biopackId } from './biopack-data.js?v=9';
import { areaOf, person } from './model.js?v=9';
import { canSign, canStaff, currentPhase, ownerRole, phasePlan } from './phase-plan.js?v=9';
import { button, date, esc, icon, option } from './ui.js?v=9';

const spot = (index,p) => `data-id="${esc(p.id)}" data-index="${index}"`;
const attrs = (row,p) => spot(row.index,p) + (row.part ? ` data-part="${row.part}"` : '');
const mark = slot => `<i class="map-mark ${slot}" aria-hidden="true"></i>`;
const statusClass = row => row.signed || row.past ? 'closed' : row.current ? 'active' : 'planned';
export const mapHref = (p,index) => '#projekt/' + encodeURIComponent(p.id) + '/plan' + (Number.isInteger(index) ? '/' + index : '');
const fileHref = (p,index) => '#projekt/' + encodeURIComponent(p.id) + '/' + (p.id === biopackId ? index : 'akte');
export function projectNav(p, selected, currentForFile = 0) {
  const links = [['#projekt/'+encodeURIComponent(p.id),'Arbeitsbereich','arbeit'],[mapHref(p),'Verantwortungsverlauf','plan']];
  if (!p.planSteps) links.push([fileHref(p,Math.min(currentForFile,bioSteps.length - 1)),'Projektakte','akte']);
  if (p.id === biopackId) links.push(['#projekt/biopack/finance','Kosten & Termine','finance'],['#projekt/biopack/team','Team','team']);
  return `<nav class="phase-project-nav" aria-label="Projektansichten">${links.map(([href,label,key])=>`<a href="${href}" ${key===selected?'aria-current="page"':''}>${label}</a>`).join('')}</nav>`;
}

export function phaseNotice(state,p,index) {
  const row=phasePlan(state,p)[index];
  if (!row) return '';
  return `<div class="phase-inline"><span>${mark('worker')} Ausführung <b>${esc(person(row.worker).name)}</b></span><span>${mark('reviewer')} Freigabe <b>${esc(person(row.reviewer)?.name || 'Vertretung offen')}</b></span><span class="map-state ${statusClass(row)}">${row.status}</span><a href="${mapHref(p,index)}">Phase im Verlauf öffnen ${icon('chevron',13)}</a></div>`;
}

function card(row,slot,p) {
  const id = slot === 'worker' ? row.worker : row.reviewer;
  const label = slot === 'worker' ? 'Ausführung' : 'Freigabe';
  const name = person(id)?.name || 'Vertretung fehlt';
  return `<button class="map-node ${slot}" type="button" data-action="map-detail" ${attrs(row,p)} data-drop-slot="${slot}" title="${esc(label+' · '+row.title+' · '+name)}" aria-label="${esc(row.title+' · '+label+' · '+name)}">${mark(slot)}<span>${esc(name)}</span></button>`;
}

function chart(p,rows,focus,areas) {
  const band = 87, width = rows.length * 100;
  const tracks = ['worker','reviewer'].map(slot => {
    const points = rows.map((row,i) => {
      const area = slot === 'worker' ? row.area : person(row.reviewer)?.area;
      const lane = areas.indexOf(area || row.area);
      return [i*100+50, lane*band + (slot === 'worker' ? 26 : 61)];
    });
    const path = points.reduce((path,[x,y],i) => i ? path + ` C ${x-50} ${points[i-1][1]},${x-50} ${y},${x} ${y}` : `M ${x} ${y}`, '');
    return `<path class="${slot}" d="${path}" vector-effect="non-scaling-stroke"/>`;
  }).join('');
  return `<div class="map-scroll" role="region" aria-label="Verantwortungsverlauf nach Abteilung und Phase" tabindex="0"><div class="map-grid" style="--n:${rows.length}">
    <div class="map-y-title">Fachbereich</div><div class="map-x">${rows.map(row=>`<a href="${mapHref(p,row.index)}" class="${row.index===focus?'picked':''}"><small>Phase ${row.index+1}</small><strong>${esc(row.title)}</strong><span class="map-state ${statusClass(row)}">${row.status}</span></a>`).join('')}</div>
    <div class="map-y">${areas.map(id=>`<div class="${areaOf(id).color}"><i></i>${esc(areaOf(id).short)}</div>`).join('')}</div>
    <div class="map-lanes" style="height:${areas.length*band}px"><svg viewBox="0 0 ${width} ${areas.length*band}" preserveAspectRatio="none" aria-hidden="true">${tracks}</svg>
    ${areas.map(id=>rows.map(row=>`<div class="map-cell ${row.index===focus?'picked':''}">${[row,...row.parts].filter(item=>item.area===id).map(item=>card(item,'worker',p)).join('')}${[row,...row.parts].filter(item=>(person(item.reviewer)?.area||item.area)===id).map(item=>card(item,'reviewer',p)).join('')}</div>`).join('')).join('')}</div></div></div>`;
}

function editor(state,p,row) {
  if (row.signed || row.past) return '';
  if (!canStaff(state,p)) return button('Zur Projektverantwortung wechseln','pick-role',`data-id="${esc(p.owner)}" data-role="project"`);
  const slot = (key,title,members,selected) =>
    `<fieldset class="map-editor-slot" data-drop-slot="${key}" ${attrs(row,p)}><legend>${mark(key)} ${title}</legend>
    <form data-form="map-assign" ${attrs(row,p)} data-slot="${key}"><label>Person für ${title}<select name="person" required>${members.map(mem=>option(mem.id,mem.name,selected)).join('')}</select></label><button class="btn" type="submit" ${members.length?'':'disabled'}>Zuordnen</button></form></fieldset>`;
  const reviewers = row.reviewers.map(person);
  const pool = [...new Set([...row.candidates.map(item=>item.id), ...row.reviewers])];
  return `<div class="map-edit"><p>Person auf einen Kreis für die Ausführung oder eine Raute für die Freigabe ziehen. Alternativ eine Person auswählen und zuordnen.</p>
    <div class="map-pool">${pool.map(id=>`<span draggable="true" data-drag-person="${id}" data-project="${esc(p.id)}">${icon('people',13)} ${esc(person(id).name)}</span>`).join('')}</div>
    <div class="map-editor-slots">${slot('worker','Ausführung',row.candidates,row.worker)}${slot('reviewer','Freigabe',reviewers,row.reviewer)}</div></div>`;
}

export function phaseSignDialog(p,row) {
  return ['Freigabe dokumentieren',`<form class="form" data-form="map-sign" ${attrs(row,p)}><p><strong>${esc(p.name)} · ${esc(row.title)}</strong></p><p>${esc(row.output)}</p><p>${esc(person(row.reviewer).name)} gibt als ${esc(ownerRole[row.role])} frei.</p><label>Prüfvermerk<textarea name="note" required rows="2" maxlength="500" placeholder="Was wurde geprüft?"></textarea></label><p class="form-error" role="alert" hidden></p><button class="btn primary" type="submit">Freigabe bestätigen</button></form>`];
}

export function phaseDetail(state,p,row,edit=false,workspace=false) {
  let gate = '';
  if (row.signed) gate = `<p class="map-receipt">${icon('check',15)} ${esc(person(row.signed.actor).name)} · ${date(row.signed.at)} · ${esc(row.signed.note)}</p>`;
  else if (row.past) gate = '<small>Bereits im bisherigen Projektverlauf abgeschlossen.</small>';
  else if (row.future) gate = '<small>Die Freigabe wird fällig, sobald diese Phase erreicht ist.</small>';
  else if (row.parts.some(part=>!part.signed)) gate = '<small>Zuerst die ausstehenden Fachprüfungen bestätigen.</small>';
  else if (!row.reviewer) gate = '<small>Eine unabhängige fachliche Vertretung in der Organisation benennen.</small>';
  else if (canSign(state,row)) gate = button('Ergebnis prüfen und freigeben','map-sign',attrs(row,p),'primary');
  else gate = button('Als '+person(row.reviewer).name+' zur Freigabe wechseln','pick-role',`data-id="${row.reviewer}" data-role="${row.role}"`);
  if (row.signed && row.current && !workspace) gate += `<a class="btn primary" href="#projekt/${encodeURIComponent(p.id)}/arbeit/${row.index}">Im Arbeitsbereich fortfahren ${icon('chevron',14)}</a>`;
  const party = (label,id,text,slot) => `<div class="map-party"><small>${mark(slot)} ${label}</small><b>${esc(person(id)?.name || 'Unbesetzt')}</b><span>${esc(text)}</span></div>`;
  const reviewer = person(row.reviewer);
  const partials = row.parts.map(part => {
    const action = part.signed ? `<span class="map-state closed">Freigegeben · ${esc(person(part.signed.actor).name)}</span>`
      : canSign(state,part) ? button('Fachprüfung freigeben','map-sign',attrs(part,p))
      : part.current && part.reviewer ? button('Zur Fachprüfung wechseln','pick-role',`data-id="${part.reviewer}" data-role="specialist"`) : '';
    return `<div class="map-part"><b>${esc(part.title)}</b><span>${esc(person(part.worker).name)} führt aus · ${esc(person(part.reviewer)?.name || 'Vertretung offen')} prüft</span>${action}</div>`;
  }).join('');
  return `<section class="map-detail" id="phase-detail" tabindex="-1"><div class="map-detail-head"><div><small>Ausgewählte Phase ${row.index+1}</small><h2>${esc(row.title)}</h2></div>
    ${workspace ? `<a href="${mapHref(p,row.index)}">Besetzung ansehen</a>` : !row.past && !row.signed ? button(edit?'Bearbeitung schließen':'Besetzung ändern','map-edit',attrs(row,p),'subtle'):''}</div>
    <div class="map-decision-grid">${party('Ausführung',row.worker,areaOf(row.area).name,'worker')}${party('Freigabe',row.reviewer,reviewer ? reviewer.department+' · '+ownerRole[row.role] : 'Unabhängige Vertretung erforderlich','reviewer')}
    <div class="map-outcome"><small>Erforderliches Ergebnis</small><strong>${esc(row.output)}</strong></div></div>
    ${partials}<div class="map-gate">${gate}</div>${edit? [row,...row.parts].map(item=>(item.part?'<h3 class="map-part-title">'+item.title+'</h3>':'') +editor(state,p,item)).join(''):''}</section>`;
}

export function phaseView(state,p,picked,edit=false) {
  const plan=phasePlan(state,p), cursor=currentPhase(state,p), active=plan[cursor], last=plan.length-1;
  const focus=Number.isInteger(picked) && plan[picked] ? picked : Math.min(cursor,last);
  const rows=plan, row=plan[focus];
  const areas=[...new Set(rows.flatMap(r=>[r,...r.parts].flatMap(item=>[item.area,person(item.reviewer)?.area])).filter(Boolean))];
  const closed=plan.filter(r=>r.past||r.signed).length;
  return `<div class="phase-hero"><div><small>${esc(p.client)} · ${projectTypes[kindOf(p)].name}</small><h1>${esc(p.name)}</h1><p>${p.id===biopackId && cursor<8?'Anfrageverantwortung':'Projektleitung'} · <b>${esc(person(p.owner).name)}</b></p></div><div class="phase-ring-group"><span class="phase-ring" style="--portion:${closed/plan.length*100}%"><b>${closed}/${plan.length}</b></span><span>Phasen<br>abgeschlossen oder freigegeben</span></div></div>
    ${projectNav(p,'plan',cursor)}${afterSales(p)}
    <section class="map-panel"><div class="map-top"><div><h2>Wer übernimmt, wer gibt frei?</h2><p>${active?'Aktuell · '+esc(active.title)+' · '+esc(active.signed?'Freigabe liegt vor':person(active.reviewer)?.name || 'Vertretung offen'):'Alle Projektphasen abgeschlossen'}</p></div>
    <label>Phase ansehen<select data-field="map-phase" data-id="${esc(p.id)}">${plan.map(r=>option(r.index,(r.index+1)+' · '+r.title,focus)).join('')}</select></label></div>
    <div class="phase-overview">${rows.map(r => `<a href="${mapHref(p,r.index)}" class="phase-tile ${statusClass(r)}" ${r.index===focus?'aria-current="step"':''}>
      <small>Phase ${r.index+1} · ${esc(r.status)}</small><strong>${esc(r.title)}</strong>
      <span>${mark('worker')} <span>Ausführung · ${esc(areaOf(r.area).short)}<b>${esc(person(r.worker).name)}</b></span></span>
      <span>${mark('reviewer')} <span>Freigabe · ${esc(person(r.reviewer)?.department)}<b>${esc(person(r.reviewer)?.name || 'Vertretung offen')}</b></span></span></a>`).join('')}</div>
    <details class="full-map"><summary>Verlauf nach Fachbereich anzeigen</summary>${chart(p,rows,focus,areas)}</details></section>${phaseDetail(state,p,row,edit)}`;
}
