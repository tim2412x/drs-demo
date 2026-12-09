import {people,weeks} from './data.js?v=9';
import {occupancy,person,project} from './model.js?v=9';
import {esc,kw,option} from './ui.js?v=9';
import {categories,defaults} from './mandates.js?v=9';
import {rooms,seats,limits,notes,assessment,transfers,canTransfer,transfer} from './floor-model.js?v=9';

const ui={week:5,pinned:'',hover:'',active:'',moving:'',drag:false,source:null};
const groupName=k=>categories[k];
const personName=id=>person(id)?.name || 'Unbesetzt';
function sticky(s,n) {
  const sub=n.task || n.phase!==undefined ? project(s,n.project)?.name : '';
  return `<button type="button" class="fp-note ${n.cat}" draggable="true" data-note="${esc(n.key)}"><b>${esc(n.title)}</b><small>${sub?esc(sub)+' · ':''}${esc(personName(n.owner))}</small></button>`;
}
function inspector(s,id,list) {
  if(!id) return '<div class="fp-empty">Person auf dem Plan berühren oder anklicken, um Aufgaben und Auslastung zu sehen.</div>';
  const m=person(id),o=occupancy(s,ui.week,[id]),lim=limits(s,id);
  return `<div class="fp-inside"><header><div><h3>${esc(m.name)}</h3><small>${esc(m.job)}</small></div><button data-floor="close" aria-label="Personenkarte schließen">×</button></header>
    <div class="fp-load"><b>${kw(ui.week)}</b><span>${o.hours} / ${o.capacity} h</span></div><meter value="${o.hours}" max="${Math.max(o.hours,o.capacity)}" aria-label="Wochenlast"></meter>
    ${Object.keys(categories).map(k=>{const assigned=list.filter(n=>n.owner===id && n.cat===k);return `<section class="fp-group ${k}"><strong>${groupName(k)} <small>${assigned.length} / ${lim[k]}</small></strong>${assigned.map(n=>sticky(s,n)).join('')}</section>`}).join('')}
    <footer><button data-floor="settings" data-member="${id}">Einstellungen</button><button data-floor="move" data-member="${id}">Platz wechseln</button></footer></div>`;
}
function room(s,[key,label,ids,cols],layout) {
  return `<section class="fp-room fp-${key}" style="--cols:${cols}"><h3>${label}</h3><div class="fp-desks">${ids.map((_,i)=>{
    const seat=key+'-'+i,id=layout[seat],m=person(id);
    const o=m && occupancy(s,ui.week,[id]),pct=o?Math.round(o.hours/o.capacity*100):0;
    return `<button type="button" class="fp-seat ${m?'':'vacant'}" data-seat="${seat}" data-occupant="${id}" draggable="${!!m}" aria-label="${esc(m?m.name+' · '+kw(ui.week)+' · '+o.hours+' von '+o.capacity+' Stunden':'Freier Arbeitsplatz '+label)}">
    ${m?`<span class="fp-person-name">${esc(m.name)}</span><small>${pct} %</small><i style="--used:${Math.min(100,pct)}%;--ink:${pct>100?'#bc3d33':pct>90?'#bb762d':'#3e897a'}"></i>`:'<span>Freier Platz</span>'}</button>`;
  }).join('')}</div></section>`;
}
export function floorView(s) {
  ui.pinned=ui.hover=ui.active=ui.moving='';ui.drag=false;
  const list=notes(s),layout=seats(s),section=id=>room(s,rooms.find(r=>r[0]===id),layout);
  const open=list.filter(n=>!n.owner),assigned=list.filter(n=>n.owner);
  const groups=(items,expanded)=>Object.entries(categories).map(([k,label])=>{
    const group=items.filter(n=>n.cat===k);
    return group.length ? `<details class="fp-group ${k}" ${expanded?'open':''}><summary>${label} <small>${group.length}</small></summary>${group.map(n=>sticky(s,n)).join('')}</details>` : '';
  }).join('');
  return `<section class="fp-board"><header class="fp-heading"><div><h2>Arbeitsplätze & Zuständigkeiten</h2><p>Personen auf Plätze ziehen. Verantwortlichkeiten als Post-it einer Person zuordnen.</p></div><label>Planungswoche<select data-floor-week>${weeks.map(w=>option(w.index,kw(w.index),ui.week)).join('')}</select></label></header>
  <div class="fp-workspace"><div class="fp-canvas"><div class="fp-map-title">Bürogebäude <span>▾ Eingang</span></div><div class="fp-building">
    ${section('bureau')}<div class="fp-passage">Flur</div><div class="fp-kitchen">Küche</div><div class="fp-wc">WC</div>
    ${section('open')}<div class="fp-stair"><i></i>Treppe</div><div class="fp-meeting"><span>Konferenz</span><i></i></div>${section('assist')}${section('chief')}${section('extension')}</div>
    ${section('hall')}</div>
    <div class="fp-inspector" role="region" aria-label="Personenkarte" hidden></div>
    <aside class="fp-rail"><section class="fp-legend"><h3>Noch zu verteilen <span>${open.length}</span></h3><p role="status">${open.length ? assigned.length+' von '+list.length+' zugeordnet' : 'Fertig · alle Zuständigkeiten sind verteilt.'}</p><progress value="${assigned.length}" max="${list.length||1}" aria-label="Verteilungsfortschritt"></progress>
    ${groups(open,true)}</section><details class="fp-legend"><summary>Verteilte Zuständigkeiten (${assigned.length})</summary>${groups(assigned,false)}</details></aside>
    </div><div class="fp-status" role="status" aria-live="polite"></div></section>`;
}

export function bindFloor(root,dialog,getState,render,save,showDialog) {
  const board=()=>root.querySelector('.fp-board');
  const status=t=>{const el=board()?.querySelector('.fp-status');if(el) el.textContent=t;};
  let activeNote=null,rows=[],catalog=[],pending=null;
  const clear=()=>{ui.active='';ui.moving='';ui.drag=false;activeNote=null;const card=board()?.querySelector('.fp-inspector');if(card)card.style.pointerEvents='';board()?.querySelectorAll('[data-verdict]').forEach(x=>{delete x.dataset.verdict;x.removeAttribute('title')});status('');};
  function showPerson(id,pin) {
    if(!board()||!person(id))return;
    if(pin) ui.pinned=id;
    ui.hover=id;
    const card=board().querySelector('.fp-inspector');
    const seat=board().querySelector('[data-occupant="'+id+'"]');
    card.innerHTML=inspector(getState(),id,notes(getState()));card.hidden=false;
    const rect=seat.getBoundingClientRect(),width=Math.min(300,window.innerWidth-20);
    card.style.width=width+'px';
    card.style.left=Math.max(8,rect.right+width+10<innerWidth ? rect.right+6 : rect.left-width-6)+'px';
    card.style.top=Math.max(8,Math.min(rect.top,innerHeight-card.offsetHeight-8))+'px';
  }
  function selectNote(el) {
    clear(); const s=getState();catalog=notes(s);activeNote=catalog.find(n=>n.key===el.dataset.note);if(!activeNote)return;
    if(!ui.drag && !el.closest('.fp-inspector'))board().querySelector('.fp-inspector').hidden=true;
    ui.active=activeNote.key;ui.source=el.getBoundingClientRect();rows=transfers(s,activeNote,ui.week);
    for(const seat of board().querySelectorAll('[data-occupant]')){
      const id=seat.dataset.occupant;if(!id || id===activeNote.owner)continue;
      const a=assessment(s,activeNote,id,ui.week,catalog,rows);
      seat.dataset.verdict=a.reason?'locked':a.warnings.length?'over':'ok';seat.title=a.reason||a.warnings.join(' · ')||'Zuweisung möglich';
    }
    status(activeNote.title+' · Zielperson wählen. Rot = Limit überschritten, Schloss = fachlich gesperrt.');
  }
  function chooseTarget(id){
    if(!activeNote || !id)return;
    const s=getState(),n=activeNote;
    const latest=notes(s).find(x=>x.key===n.key);
    if(!latest||latest.owner!==n.owner){clear();status('Die Zuständigkeit hat sich geändert. Post-it erneut auswählen.');return;}
    if(n.owner===id){clear();return;}
    const a=assessment(s,n,id,ui.week,catalog,rows);
    if(a.reason){showDialog(['Zuordnung gesperrt','<p>'+esc(a.reason)+'</p>']);clear();return;}
    pending={key:n.key,owner:n.owner,id,week:ui.week,source:ui.source};
    const deltas=new Map();
    for(const r of rows){const pair=deltas.get(r.week)||[0,0];if(r.booking?.person===n.owner)pair[0]+=r.h;if(r.booking?.person!==id)pair[1]+=r.h;deltas.set(r.week,pair);}
    const changes=[...deltas].sort(([a],[b])=>a-b).map(([w,[out,inc]])=>`<li>${weeks[w]?kw(w):'KW '+(w+2)} · ${out?esc(personName(n.owner))+' −'+out+' h · ':''}${esc(personName(id))} +${inc} h</li>`).join('');
    clear();
    const body=`<p><b>${esc(n.title)}</b></p><p>${esc(personName(n.owner))} → <b>${esc(personName(id))}</b></p>${changes?'<ul>'+changes+'</ul>':''}`;
    if(!canTransfer(s,n)){
      const role=n.cat==='aufgabe'?'project':'executive',actor=role==='project'?project(s,n.project).owner:'robin';
      showDialog(['Mandat für die Übergabe',body+`<button class="btn primary" data-floor="role" data-member="${actor}" data-role="${role}">Als ${esc(personName(actor))} fortfahren</button>`]);return;
    }
    showDialog(['Übergabe bestätigen',body+`<form class="form" data-floor-form="transfer">${a.warnings.length?'<p class="fp-warning">'+esc(a.warnings.join(' · '))+'</p><label>Ausnahme begründen<textarea required name="reason" maxlength="400"></textarea></label>':''}<p role="alert"></p><button class="btn primary">Übertragung bestätigen</button></form>`]);
  }
  function moveSeat(slot){
    const s=getState(),map=seats(s),from=Object.keys(map).find(k=>map[k]===ui.moving);
    if(!from||!(slot in map)||slot===from){clear();return;}
    const occupied=map[slot],moving=ui.moving;clear();
    const apply=()=>{const current=seats(s);if(current[from]!==moving||current[slot]!==occupied)return;Object.assign(s.organization.seats||={}, {[slot]:moving,[from]:occupied});ui.pinned=moving;save('Sitzordnung gespeichert.');};
    if(!occupied){apply();return;}
    showDialog(['Arbeitsplätze tauschen',`<p>${esc(personName(moving))} und ${esc(personName(occupied))} tauschen ihre Plätze.</p><button class="btn primary" data-floor="swap">Platztausch bestätigen</button>`]);
    dialog.querySelector('[data-floor="swap"]').onclick=apply;
  }
  function settings(id){
    const s=getState(),m=person(id),lim=limits(s,id);
    if(!m)return;
    if(s.actor!==id && s.role!=='executive'){showDialog(['Personeneinstellungen',`<button class="btn" data-action="pick-role" data-id="${id}" data-role="employee">Zur Perspektive von ${esc(m.name)} wechseln</button>`]);return;}
    const recurring=notes(s).filter(n=>n.owner===id && ['fach','strategie'].includes(n.cat));
    showDialog(['Einstellungen · '+m.name,`<form class="form" data-floor-form="limits" data-member="${id}"><label>Wochenkapazität (Stunden)<input type="number" name="capacity" min="1" max="80" required value="${occupancy(s,ui.week,[id]).capacity}"></label>
    <h3>Maximale Anzahl je Art</h3>${Object.keys(defaults).map(k=>`<label>${categories[k]}<input required type="number" min="0" max="100" name="${k}" value="${lim[k]}"></label>`).join('')}
    ${recurring.length?`<h3>Wochenaufwand ab ${kw(ui.week)}</h3>`+recurring.map(n=>`<label>${esc(n.title)} · h/Woche<input required type="number" min="0" max="40" step=".25" name="${n.key}" value="${s.bookings.find(b=>b.note===n.key&&b.week===ui.week)?.hours||0}"></label>`).join(''):''}<button class="btn primary">Einstellungen speichern</button></form>`]);
  }
  root.addEventListener('pointerover',e=>{const id=e.target.closest('[data-occupant]')?.dataset.occupant;if(id && !ui.pinned && !ui.active && !ui.moving && id!==ui.hover)showPerson(id,false);});
  root.addEventListener('pointerout',e=>{
    if(ui.pinned||ui.active||ui.moving||!board())return;
    if(e.target.closest('[data-occupant],.fp-inspector')&&!e.relatedTarget?.closest?.('[data-occupant],.fp-inspector')){
      ui.hover='';board().querySelector('.fp-inspector').hidden=true;
    }
  });
  root.addEventListener('focusin',e=>{const id=e.target.dataset.occupant;if(id&&!ui.pinned&&!ui.active&&!ui.moving)showPerson(id,false);});
  root.addEventListener('dragstart',e=>{
    const el=e.target.closest('[data-note],[data-seat]');if(!el)return;
    if(el.dataset.note){selectNote(el);requestAnimationFrame(()=>{const card=board()?.querySelector('.fp-inspector');if(card && ui.drag)card.style.pointerEvents='none';});}else{clear();ui.moving=el.dataset.occupant;}
    if(!ui.active&&!ui.moving)return;ui.drag=true;
    e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',ui.active||ui.moving);
  });
  root.addEventListener('dragover',e=>{const seat=e.target.closest('[data-seat]');if(seat&&(ui.active||ui.moving)){e.preventDefault();e.dataTransfer.dropEffect='move';status(seat.title || (ui.moving?'Arbeitsplatz wählen':'Zielperson wählen'));}});
  root.addEventListener('drop',e=>{const el=e.target.closest('[data-seat]');if(!el)return;e.preventDefault();if(ui.moving)moveSeat(el.dataset.seat);else chooseTarget(el.dataset.occupant);});
  root.addEventListener('dragend',()=>{if(ui.drag)clear();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&board()){clear();ui.pinned='';ui.hover='';board().querySelector('.fp-inspector').hidden=true;}});
  root.addEventListener('change',e=>{if(e.target.matches('[data-floor-week]')){clear();ui.week=Number(e.target.value);render();}});
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-note],[data-seat],[data-floor]');if(!el||!board())return;
    if(el.dataset.note){if(ui.active===el.dataset.note)clear();else { selectNote(el);board().querySelector('.fp-inspector').hidden=true;ui.hover=ui.pinned='';if(matchMedia('(max-width:760px)').matches)board().querySelector('.fp-canvas').scrollIntoView(); }return;}
    if(el.dataset.seat){if(ui.moving)moveSeat(el.dataset.seat);else if(ui.active)chooseTarget(el.dataset.occupant);else showPerson(el.dataset.occupant,true);return;}
    const id=el.dataset.member;
    if(el.dataset.floor==='settings')settings(id);
    if(el.dataset.floor==='move'){clear();ui.pinned=ui.hover='';board().querySelector('.fp-inspector').hidden=true;ui.moving=id;status('Neuen Arbeitsplatz für '+personName(id)+' wählen.');}
    if(el.dataset.floor==='close'){ui.pinned='';ui.hover='';board().querySelector('.fp-inspector').hidden=true;}
    if(el.dataset.floor==='role' && pending){const s=getState();s.actor=id;s.role=el.dataset.role;const prev=pending;save('Perspektive gewechselt.');catalog=notes(s);activeNote=catalog.find(n=>n.key===prev.key);if(activeNote){rows=transfers(s,activeNote,ui.week);chooseTarget(prev.id);}}
  });
  document.addEventListener('submit',e=>{
    const form=e.target;if(!form.dataset.floorForm)return;e.preventDefault();const s=getState(),data=new FormData(form);
    if(form.dataset.floorForm==='limits'){
      const id=form.dataset.member;if(s.actor!==id && s.role!=='executive')return;
      (s.organization.limits||={})[id]=Object.fromEntries([...Object.keys(defaults),'capacity'].map(k=>[k,Number(data.get(k))]));
      for(const n of notes(s).filter(n=>n.owner===id && data.has(n.key))){
        const hours=Number(data.get(n.key));s.bookings=s.bookings.filter(b=>b.note!==n.key || b.week<ui.week);
        if(hours)for(const w of weeks.slice(ui.week))s.bookings.push({id:n.key+'-'+w.index,person:id,week:w.index,project:'',hours,note:n.key,label:n.title});
      }
      save('Persönliche Limits und Wochenaufwand gespeichert.');return;
    }
    if(!pending)return;
    const n=notes(s).find(x=>x.key===pending.key),{id,week,owner,source}=pending;
    if(!n || n.owner!==owner || !transfer(s,n,id,week,String(data.get('reason')||''))){form.querySelector('[role=alert]').textContent='Zuordnung geändert. Bitte die Übergabe erneut auswählen.';return;}
    pending=null;ui.pinned=id;save('Übergeben an '+personName(id)+'.');showPerson(id,true);
    const target=board()?.querySelector('[data-occupant="'+id+'"]');
    if(target && !matchMedia('(prefers-reduced-motion: reduce)').matches){
      const t=target.getBoundingClientRect();const ghost=document.createElement('span');ghost.className='fp-flight '+n.cat;ghost.textContent=n.title;document.body.append(ghost);
      ghost.style.left=t.left+'px';ghost.style.top=t.top+'px';
      ghost.animate([{transform:'translate('+((source?.left??t.left+60)-t.left)+'px,'+((source?.top??t.top-40)-t.top)+'px) scale(1)',opacity:1},{transform:'translate(0,0) scale(.12)',opacity:0}],{duration:480,easing:'ease-in',fill:'forwards'}).onfinish=()=>ghost.remove();
    }
  });
  return (projectId,id)=>{
    catalog=notes(getState());activeNote=catalog.find(n=>n.key==='p-'+projectId);
    if(!activeNote)return false;
    ui.source=null;rows=transfers(getState(),activeNote,ui.week);chooseTarget(id);return true;
  };
}
