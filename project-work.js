import {biopackId,mail,bioSteps} from './biopack-data.js?v=9';
import {archive,caseData,caseLead,estimate,projectNumbers,syncCaseBookings} from './biopack-model.js?v=9';
import {caseActorChoices,stageDetails} from './biopack-views.js?v=9';
import {phasePlan,currentPhase} from './phase-plan.js?v=9';
import {projectNav,phaseDetail} from './phase-view.js?v=9';
import {afterSales,documents} from './project-sources.js?v=9';
import {projectTypes,kindOf} from './project-types.js?v=9';
import {person,project,stepsFor,ownsProject,addHistory} from './model.js?v=9';
import {esc,money,button,date} from './ui.js?v=9';

const href=(p,i,tab)=>'#projekt/'+encodeURIComponent(p.id)+'/arbeit/'+i+(tab?'/'+tab:'');
const attrs=p=>'data-id="'+esc(p.id)+'"';
const sum=a=>a.reduce((x,y)=>x+y,0);
const samples={
  plc:[['SPS-Retrofit Isar','SPS-Migration und Signaltest',196,16660,4700,24500],['Antriebsumbau Süd','Zusätzliche Inbetriebnahmetage',226,19210,5600,23200]],
  code:[['Leitstand Mira','Maschinendaten und CSV-Export',242,20570,1250,28500],['Schichtmonitor Rhein','Datenanbindung an zwei Bestandslinien',187,15895,2100,17600]],
  cabinet:[['Schaltfeld Delta','Verdrahtung und elektrische Prüfung',142,11360,12800,29200],['Linienverteiler Ost','Materialmehrbedarf und Nachprüfung',169,13520,14400,26800]],
  service:[['Inbetriebnahme Ost','Vor-Ort-Einsatz mit Funktionsprüfung',42,3570,780,5200],['Serviceeinsatz Nord','Zusätzlicher Reisetag',32,2720,640,3200]],
  contract:[['Kleinserie Formatplatten','CNC-Fertigung mit Maßprüfung',84,5880,2900,11200],['Gehäuseserie B','Nacharbeit an Passungen',108,7560,3800,10900]],
  internal:[['Prüfvorlagen 2026','Interner Standardisierungsauftrag',78,5850,320,null],['Werkstattplanung','Interne Prozessverbesserung',95,7125,450,null]]
};
function references(s,p){
  const k=kindOf(p);
  if(samples[k])return samples[k].map(([name,fit,h,labor,material,revenue],i)=>({id:k+'-'+i,name,fit,hours:[h],labor,material,revenue}));
  return archive(s).filter(a=>a.id!=='biopack-complete'||p.id!==biopackId);
}
function initialThread(p){
  if(p.messages)return p.messages;
  const bio=p.id===biopackId;
  return [{kind:'Eingang',from:bio?mail.from:p.client,subject:bio?mail.subject:'Anfrage · '+p.name,body:bio?mail.body:p.goal,step:0},
    {kind:'Ausgang · Demo',from:'Daniel Schwarz · Vertrieb',subject:'Rückfrage zu den Abnahmekriterien',body:'Wir prüfen den beschriebenen Umfang. Welche Schnittstellen und Prüfkriterien sollen wir für die Kalkulation berücksichtigen?',step:0},
    {kind:'Eingang',from:p.client,subject:'Re: Rückfrage zu den Abnahmekriterien',body:p.brief||p.goal,step:0}];
}
function form(s,p,row,action,fields,submit){
  return `<form class="form work-form" data-work-form="${action}" ${attrs(p)} data-index="${row.index}">${fields}<p class="form-error" role="alert" hidden></p><button class="btn primary">${submit}</button></form>`;
}
function correspondence(s,p,row){
  const msgs=[...initialThread(p)];
  if(p.id===biopackId){
    const d=caseData(s),add=(step,kind,subject,body)=>{if(d.cursor>step)msgs.push({step,kind,subject,body,from:kind==='Eingang'?mail.from:person('daniel').name});};
    add(6,'Ausgang · Demo','Angebot · BioPack', 'Angebot für das Verpackungsmodul über '+money(d.price)+' netto.');
    add(7,'Eingang','Auftrag für das Verpackungsmodul','Wir bestätigen den Auftrag zum vereinbarten Angebotsumfang.');
    for(const [i,title] of [[9,'Konstruktionsfreigabe'],[13,'Factory Acceptance'],[16,'Abnahme bei Kunde']]){
      const check=d.checks.find(c=>c.step===i);if(check)add(i,'Eingang',title,check.note||'Freigabe dokumentiert.');
    }
  }
  msgs.sort((a,b)=>a.step-b.step);
  return `<section class="panel work-pane"><h2>Korrespondenz <small>${msgs.length}</small></h2><small>E-Mail-Plugin · Demo-Postfach und lokale Entwürfe</small>${msgs.map((m,i)=>`<details class="work-message" ${i===msgs.length-1||i===0?'open':''}><summary><small>${esc(m.kind)} · ${esc(m.from)} · Phase ${m.step+1}</small><b>${esc(m.subject)}</b></summary><p class="preserve">${esc(m.body)}</p></details>`).join('')}
  <details class="work-action"><summary>Nachricht oder Telefonnotiz erfassen</summary>${form(s,p,row,'message',`<label>Art<select name="kind"><option>Antwortentwurf</option><option>Eingang</option><option>Telefonat</option></select></label><label>Betreff<input name="subject" required maxlength="160" value="Re: ${esc(msgs[0]?.subject||p.name)}"></label><label>Nachricht<textarea name="body" required maxlength="5000" rows="4"></textarea></label>`,'Im Projekt speichern')}</details></section>`;
}
function customerRecord(s,p,row){
  const contact=p.intake?.contact||(p.id===biopackId?mail.from.split(' · ')[0]:'');
  const status=p.completed?'Abgeschlossen':({inquiry:'Anfrage',draft:'Angebot in Vorbereitung',sent:'Angebot versandt',confirmed:'Auftrag bestätigt'}[p.contract]||'Offen');
  return `<section class="panel work-pane"><h2>CRM · ${esc(p.client)}</h2><p>${esc(contact||'Ansprechperson offen')} · ${esc(status)} · ${esc(person(p.owner).name)}</p>${p.contactEmail||p.contactPhone?`<p>${[p.contactEmail,p.contactPhone].filter(Boolean).map(esc).join(' · ')}</p>`:''}<details class="work-action"><summary>Kontaktdaten pflegen</summary>${form(s,p,row,'crm',`<label>Organisation<input required name="client" maxlength="120" value="${esc(p.client)}"></label><label>Ansprechperson<input name="contact" maxlength="120" value="${esc(contact)}"></label><label>E-Mail<input type="email" name="email" maxlength="200" value="${esc(p.contactEmail||'')}"></label><label>Telefon<input type="tel" name="phone" maxlength="50" value="${esc(p.contactPhone||'')}"></label>`,'Kontaktdaten speichern')}</details></section>`;
}
function phaseTasks(s,p,row){
  const items=s.tasks.filter(t=>t.project===p.id && (t.step===row.index||t.step==null));
  const add=ownsProject(s,p)&&row.current?button('Aufgabe anlegen','new-task',attrs(p)):'';
  if(!items.length&&!add)return '';
  return `<section class="panel work-pane"><h2>Projektaufgaben</h2>${items.map(t=>`<div class="list-item">${button(esc(t.title),'task','data-id="'+esc(t.id)+'"')}<small>${esc(person(t.owner)?.name||'Noch zu verteilen')} · ${esc(t.status)}</small></div>`).join('')}${add}</section>`;
}
function files(s,p,row){
  return `<section class="panel work-pane"><h2>Projektdateien</h2>${(p.documents||[]).map(d=>`<details class="source-file"><summary>${esc(d.name)}</summary><p class="preserve">${esc(d.text)}</p></details>`).join('')}${p.planSteps?'':documents(p,row)}
    ${phasePlan(s,p).filter(r=>r.signed && r.index!==row.index).map(r=>`<details class="source-file"><summary>Prüfvermerk · ${esc(r.title)}</summary><p>${esc(r.signed.note)} · ${esc(person(r.signed.actor).name)}</p></details>`).join('')}
    <div data-upload-list="${esc(p.id)}"></div><label class="work-upload">Dateien hinzufügen<input type="file" multiple data-upload="${esc(p.id)}"></label><small data-upload-status role="status"></small>
    <details class="work-action"><summary>Projektdokument schreiben</summary>${form(s,p,row,'document','<label>Dateiname<input name="name" required maxlength="140"></label><label>Inhalt<textarea name="text" required maxlength="12000" rows="4"></textarea></label>','Dokument ablegen')}</details></section>`;
}
function calcValues(refs){
  const h=sum(refs.map(r=>sum(r.hours))),labor=sum(refs.map(r=>r.labor));
  return {hours:Math.round(h/refs.length),rate:h?Math.round(labor/h*100)/100:0,material:Math.round(sum(refs.map(r=>r.material))/refs.length),price:Math.round(sum(refs.map(r=>r.revenue||0))/refs.length)};
}
const calcInput=(key,label,value)=>`<label>${label}<input required type="number" step=".01" min="0" name="${key}" value="${value}"></label>`;
function calculation(s,p,row){
  const refs=references(s,p),bio=p.id===biopackId,data=caseData(s),saved=p.calculation;
  const ids=bio?data.refs:saved?.refs||refs.map(r=>r.id);
  const selected=refs.filter(r=>ids.includes(r.id)),draft=saved||calcValues(selected.length?selected:refs);
  const unlocked=!p.completed && (!bio || data.cursor===4);
  const editable=unlocked && (bio?s.actor==='daniel' && s.role==='employee':ownsProject(s,p));
  const owner=bio?'daniel':p.owner;
  const budget=bio?projectNumbers(s).budget:draft.hours*draft.rate+draft.material;
  const diff=(bio?data.price:draft.price)-budget;
  const historical=refs.map(r=>{const cost=r.labor+r.material,res=r.revenue==null?null:r.revenue-cost;
    return `<tr><th><label><input type="checkbox" name="ref" value="${esc(r.id)}" ${ids.includes(r.id)?'checked':''}> ${esc(r.name)}</label><small>${esc(r.fit)}</small></th><td>${sum(r.hours)} h</td><td>${money(cost)}</td><td>${r.revenue==null?'Intern':money(r.revenue)}</td><td class="${res<0?'negative':'positive'}">${res==null?'–':(res<0?'Verlust ':'Gewinn ')+money(Math.abs(res))}</td></tr>`;}).join('');

  return `<section class="panel work-pane"><h2>Kalkulation</h2><form data-work-form="calculation" ${attrs(p)} data-index="${row.index}"><fieldset ${editable?'':'disabled'}><legend>Vergleichbare abgeschlossene Projekte</legend><div class="work-table"><table><thead><tr><th>Projekt und Vergleichsgrund</th><th>Ist-Stunden</th><th>Ist-Kosten</th><th>Erlös</th><th>Projektergebnis</th></tr></thead><tbody>${historical}</tbody></table></div><small>Projektergebnis = Nettoerlös abzüglich erfasster Arbeits- und Materialkosten.</small>
    <h3>Kalkulation für ${esc(p.name)}</h3>${bio?`<p>Aus den gewählten Referenzen, den BioPack-Zuschlägen und der Reserve ergibt sich das Planbudget.</p>`: '<button class="btn" type="button" data-average>Referenzmittel übernehmen</button>'}
    <div class="work-numbers">${bio?'':calcInput('hours','Planstunden',draft.hours)+calcInput('rate','Stundensatz (€)',draft.rate)+calcInput('material','Material (€)',draft.material)}${calcInput('price',p.type==='internal'?'Budgetrahmen (€)':'Angebotspreis netto (€)',bio?data.price:draft.price)}</div>
    <output data-calc-result>Plankosten ${money(budget)} · ${p.type==='internal'?'Budgetreserve':diff>=0?'Erwarteter Gewinn':'Erwarteter Verlust'} ${money(p.type==='internal'?diff:Math.abs(diff))}</output><p role="alert" class="form-error" hidden></p>${editable?'<button class="btn primary">Kalkulation speichern</button>':''}</fieldset></form>${unlocked&&!editable?button('Als '+person(owner).name+' kalkulieren','pick-role',`data-id="${owner}" data-role="${bio?'employee':'project'}"`):''}</section>`;
}
function advance(s,p,r) {
  if(!r.current||p.completed)return '';
  if(p.id===biopackId)return caseActorChoices(s,r.index);
  if(!ownsProject(s,p))return button('Zur Projektverantwortung wechseln','pick-role',`data-id="${p.owner}" data-role="project"`);
  if(p.planSteps)return r.signed?button('Nächste Phase starten','work-advance',attrs(p)+' data-index="'+r.index+'"','primary'):'';
  const actions={inquiry:['Lastenheft entwerfen','draft'],draft:['Angebot vorbereiten','offer'],sent:['Angebotsannahme erfassen','accept']};
  const action=actions[p.contract]||(r.index<stepsFor(p).length-1?['Nächste Phase starten','stage']:null);
  return action?button(...action,attrs(p),'primary'):'';
}
export function workView(s,p,index,tab){
  const plan=phasePlan(s,p),cursor=currentPhase(s,p),r=plan[index]||plan[Math.min(cursor,plan.length-1)],bio=p.id===biopackId;
  const costing=bio?r.index===4:(p.planSteps?p.planSteps[r.index].base:r.index)===2 || /kalkul/i.test(r.title);
  const tabs={vorgang:'Vorgang',post:'Korrespondenz',dateien:'Dateien',kalkulation:'Kalkulation'};
  const active=Object.hasOwn(tabs,tab)?tab:costing?'kalkulation':'vorgang';
  return `<header class="phase-hero"><div><small>${esc(p.client)} · ${esc(projectTypes[kindOf(p)].name)}</small><h1>${esc(p.name)}</h1><p>${esc(p.intake?.contact||p.client)} · ${p.contract==='inquiry'?'Anfrage bei':'Verantwortlich'} ${esc(person(p.owner).name)} · Zieltermin ${date(p.due)}</p></div><a class="btn" href="#projekte">Alle Projekte</a></header>${projectNav(p,'arbeit',cursor)}${afterSales(p)}
  <div class="work-layout"><nav class="work-phases panel" aria-label="Alle Projektphasen"><h2>Projektphasen</h2>${plan.map(x=>`<a href="${href(p,x.index)}" ${x.index===r.index?'aria-current="step"':''}><span>${x.past?'✓':x.index+1}</span><div><b>${esc(x.title)}</b><small>${esc(person(x.worker).name)} · Freigabe ${esc(person(x.reviewer)?.name||'offen')}</small></div></a>`).join('')}</nav>
  <div class="work-main"><header class="panel work-pane"><small>Phase ${r.index+1} von ${plan.length} · ${esc(r.status)}</small><h2>${esc(r.title)}</h2><p>${esc(r.output)}</p><nav class="work-tabs">${Object.entries(tabs).map(([id,label])=>`<a class="btn" href="${href(p,r.index,id)}" ${active===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav></header>
  ${active==='vorgang'?`<section class="panel work-pane"><h2>${p.type==='internal'?'Projektauftrag':'Kundenanforderungen'}</h2><p class="preserve">${esc(p.brief||p.goal)}</p><details class="work-action"><summary>Anforderungen bearbeiten</summary>${form(s,p,r,'brief',`<textarea required name="brief" maxlength="4000" aria-label="Anforderungen">${esc(p.brief||p.goal)}</textarea>`,'Speichern')}</details></section>${phaseTasks(s,p,r)}`:active==='post'?correspondence(s,p,r):active==='dateien'?files(s,p,r):calculation(s,p,r)}
  ${bio&&active==='vorgang'&&r.index>=3 && r.index!==4?stageDetails(s,r.index,projectNumbers(s)):''}
  <details class="panel work-pane"><summary>Arbeitsergebnis · ${esc(r.title)}</summary>${!r.current||r.signed?esc(p.workResults?.[r.index]?.body||r.signed?.note||'Kein Ergebnis erfasst.'):form(s,p,r,'result',`<label>Ergebnis und offene Punkte<textarea name="result" required maxlength="5000">${esc(p.workResults?.[r.index]?.body||'')}</textarea></label>`,'Ergebnis speichern')}</details>
  ${phaseDetail(s,p,r,false,true)}<div class="actions">${advance(s,p,r)}</div>${active==='vorgang'?customerRecord(s,p,r)+correspondence(s,p,r)+files(s,p,r):''}</div></div>`;
}
let db;
function fileStore(){
  if(!db) db=new Promise((resolve,reject)=>{
    const req=indexedDB.open('drs-project-files',1);
    req.onupgradeneeded=()=>{const store=req.result.createObjectStore('files',{keyPath:'id'});store.createIndex('project','project');};
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>{db=null;reject(req.error);};
  });
  return db;
}
export async function clearProjectFiles(){
  if(!globalThis.indexedDB) return;
  const database=await fileStore();
  await new Promise((ok,fail)=>{
    const tx=database.transaction('files','readwrite');tx.oncomplete=ok;tx.onabort=()=>fail(tx.error);tx.objectStore('files').clear();
  });
}
async function storedFiles(id){
  const database=await fileStore();
  return new Promise((ok,fail)=>{const req=database.transaction('files').objectStore('files').index('project').getAll(id);req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error);});
}
export async function showUploads(root){
  const el=root.querySelector('[data-upload-list]');if(!el)return;
  try {const files=await storedFiles(el.dataset.uploadList);
    el.innerHTML=files.map(f=>`<button class="btn work-download" type="button" data-download="${esc(f.id)}">${esc(f.file.name)} · ${Math.ceil(f.file.size/1024)} KB ↓</button>`).join('');
  } catch {el.textContent='Der lokale Dateispeicher ist in diesem Browser nicht verfügbar.';}
}
export function bindWork(root,getState,save,go){
  function refreshCalc(f,adopt=false){
    const s=getState(),p=project(s,f.dataset.id),data=new FormData(f);
    const refs=references(s,p).filter(r=>data.getAll('ref').includes(r.id));
    if(!refs.length){f.querySelector('output').textContent='Mindestens ein Vergleichsprojekt auswählen.';return;}
    if(adopt && p.id!==biopackId) {
      const avg=calcValues(refs);for(const k of ['hours','rate','material','price'])f.elements[k].value=avg[k];
    }
    const value=k=>Number(f.elements[k].value);
    const cost=p.id===biopackId?estimate(refs.map(r=>r.id),caseLead(s),p.phaseRoles?.[8]?.worker).budget:value('hours')*value('rate')+value('material');
    const diff=value('price')-cost;
    f.querySelector('output').textContent='Plankosten '+money(cost)+' · '+(p.type==='internal'?'Budgetreserve ':diff>=0?'Erwarteter Gewinn ':'Erwarteter Verlust ')+money(p.type==='internal'?diff:Math.abs(diff));
  }
  root.addEventListener('input',e=>{const f=e.target.closest('[data-work-form="calculation"]');if(f)refreshCalc(f);});
  root.addEventListener('click',async e=>{
    if(e.target.closest('[data-average]'))refreshCalc(e.target.form,true);
    const dl=e.target.closest('[data-download]');
    if(dl){
      try{const id=dl.closest('[data-upload-list]').dataset.uploadList,file=(await storedFiles(id)).find(f=>f.id===dl.dataset.download)?.file;
        if(!file)throw Error();const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      }catch{dl.closest('.work-pane').querySelector('[data-upload-status]').textContent='Datei konnte nicht geöffnet werden.';}
    }
    const next=e.target.closest('[data-action="work-advance"]');if(!next)return;
    const s=getState(),p=project(s,next.dataset.id),i=Number(next.dataset.index);
    if(!p?.planSteps||p.completed||p.stage!==i||!ownsProject(s,p)||!p.phaseRoles?.[i]?.signed||!p.planSteps[i+1])return;
    if(p.type==='external'){
      const status={1:'draft',2:'sent',3:'confirmed'}[p.planSteps[i].base];
      if(status)p.contract=status;
    }
    p.stage++;p.events.push(p.planSteps[p.stage].title+' begonnen');go('projekt/'+p.id);save('Nächste Phase gestartet.');
  });
  root.addEventListener('change',async e=>{
    const id=e.target.dataset.upload;if(!id||!e.target.files?.length)return;
    const files=[...e.target.files],el=e.target,info=el.closest('.work-pane').querySelector('[data-upload-status]');
    el.disabled=true;
    try{const database=await fileStore();await new Promise((ok,fail)=>{
      const tx=database.transaction('files','readwrite');tx.oncomplete=ok;tx.onerror=()=>fail(tx.error);tx.onabort=()=>fail(tx.error);
      for(const file of files)tx.objectStore('files').add({id:crypto.randomUUID(),project:id,file});
    });await showUploads(root);info.textContent=files.length+' Datei(en) im Projekt abgelegt.';}
    catch{info.textContent='Datei konnte nicht gespeichert werden. Bitte den verfügbaren Browserspeicher prüfen.';}
    finally{el.value='';el.disabled=false;}
  });
  root.addEventListener('submit',e=>{
    const f=e.target,action=f.dataset.workForm;if(!action)return;e.preventDefault();
    const s=getState(),p=project(s,f.dataset.id),step=Number(f.dataset.index),data=new FormData(f),read=k=>String(data.get(k)||'').trim();
    if(!p||!phasePlan(s,p)[step])return;
    const error=t=>{const el=f.querySelector('[role=alert]');el.hidden=false;el.textContent=t;};
    if(action==='message'){
      if(!read('body')||!read('subject'))return error('Betreff und Nachricht eingeben.');
      p.messages=initialThread(p);p.messages.push({step,kind:read('kind'),from:read('kind')==='Eingang'?p.intake?.contact||p.client:person(s.actor).name,subject:read('subject'),body:read('body')});
    }else if(action==='crm'){
      if(!read('client'))return error('Organisation eingeben.');
      p.client=read('client');(p.intake||={}).contact=read('contact');p.contactEmail=read('email');p.contactPhone=read('phone');
    }else if(action==='document'){
      if(!read('name')||!read('text'))return error('Name und Inhalt eingeben.');
      (p.documents||=[]).push({step,name:read('name'),text:read('text')});
    }else if(action==='brief'){if(!read('brief'))return error('Anforderungen eingeben.');p.brief=read('brief');}
    else if(action==='result'){
      if(!phasePlan(s,p)[step].current||phasePlan(s,p)[step].signed)return error('Die Phase ist nicht zur Bearbeitung offen.');
      if(!read('result'))return error('Ergebnis eingeben.');
      (p.workResults||={})[step]={body:read('result'),author:s.actor};
    }else if(action==='calculation'){
      const refs=references(s,p).filter(r=>data.getAll('ref').includes(r.id)).map(r=>r.id);
      if(!refs.length)return error('Mindestens ein Vergleichsprojekt auswählen.');
      const price=Number(read('price'));
      if(p.completed||!Number.isFinite(price)||price<0)return error('Preis und Projektstatus prüfen.');
      if(p.id===biopackId){
        if(caseData(s).cursor!==4||s.actor!=='daniel'||s.role!=='employee'||price<=0)return error('Im Kalkulationsschritt als Daniel einen positiven Preis festlegen.');
        const d=caseData(s);d.refs=refs;d.price=price;s.biopack=d;syncCaseBookings(s);p.planned=projectNumbers(s).budget;
      }else{
        if(!ownsProject(s,p))return error('Zur Projektverantwortung wechseln.');
        const values=Object.fromEntries(['hours','rate','material'].map(k=>[k,Number(read(k))]));
        if(Object.values(values).some(v=>!Number.isFinite(v)||v<0))return error('Planwerte prüfen.');
        p.calculation={refs,price,...values};p.planned=values.hours*values.rate+values.material;
      }
    }else return;
    addHistory(s,{project:p.id,title:({crm:'CRM-Kontakt aktualisiert',message:'Korrespondenz ergänzt',document:'Projektdokument abgelegt',brief:'Anforderungen aktualisiert',result:'Phasenergebnis dokumentiert',calculation:'Kalkulation gespeichert'})[action],reason:phasePlan(s,p)[step].title,authority:person(s.actor).name});
    save('Im Projekt gespeichert.');
  });
}
