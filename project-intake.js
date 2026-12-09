import {projectTypes} from './project-types.js?v=9';
import {stepsFor,makeProject} from './model.js?v=9';
import {people} from './data.js?v=9';
import {esc,option} from './ui.js?v=9';

export const enquiries=[
  {id:'wiring',client:'Nordfeld Anlagen GmbH',contact:'Lena Voigt',name:'Schaltschrank · Linie Nord',kind:'cabinet',subject:'Anfrage für einen neuen Schaltschrank',body:'Für unsere Linie Nord benötigen wir einen Schaltschrank mit 24 digitalen Ein- und Ausgängen. Bitte prüfen Sie die beiliegende Signalliste und nennen Sie uns Aufwand und Liefertermin.',file:['Signalliste · Linie Nord','24 digitale Ein- und Ausgänge. Versorgung 24 V DC. Übergabepunkt am Bedienplatz.']},
  {id:'software',client:'Birkenhain Werke GmbH',contact:'Jan Berger',name:'Produktionsdaten · Linie 3',kind:'code',subject:'Maschinendaten für die Schichtleitung',body:'Wir möchten Stückzahlen und Stillstandszeiten unserer dritten Linie auswerten. Können Sie uns eine Oberfläche mit CSV-Export anbieten?',file:['Anforderungsliste · Schichtbericht','Stückzahl, Stillstandszeit und Ausschuss pro Schicht. Export als CSV.']},
  {id:'mechanics',client:'Westhain Labortechnik',contact:'Eva Beck',name:'Formatwechsel · Trayführung',kind:'mechanics',subject:'Anpassung der Trayführung',body:'Unsere Trayführung soll ein zweites Format aufnehmen. Der Formatwechsel darf höchstens zehn Minuten dauern. Bitte kalkulieren Sie Umbau und Funktionsprüfung.',file:['Maßblatt · Trayführung','Format A 120 × 80 mm, Format B 150 × 100 mm. Wechselzeit maximal zehn Minuten.']},
];
const options=Object.entries(projectTypes);
function template(kind){
  return stepsFor({kind,workflow:projectTypes[kind].workflow}).map((step,base)=>({base,title:step.title}));
}
const row=r=>`<li><input name="phase" data-base="${r.base??''}" value="${esc(r.title)}" maxlength="90" required aria-label="Phasenname"><button type="button" data-intake="up" aria-label="Nach oben">↑</button><button type="button" data-intake="down" aria-label="Nach unten">↓</button><button type="button" data-intake="remove" aria-label="Phase entfernen">×</button></li>`;
const nav=(back,next)=>`<div class="actions">${back?'<button type="button" class="btn" data-intake="back">Zurück</button>':''}<button class="btn primary">${next}</button></div>`;
export function bindIntake(dialog,showDialog,getState,save,go) {
  let draft=null,page=1;
  function show(n){
    page=n;
    let body;
    if(n===1) body=`<label>Quelle<select name="source">${option('mail','Anfrage per E-Mail',draft.source)}${option('phone','Telefonat',draft.source)}</select></label>
    <div data-mail ${draft.source==='mail'?'':'hidden'}>${enquiries.map(m=>`<label class="inbox-choice"><input type="radio" name="mail" value="${m.id}" ${draft.mail===m.id?'checked':''}><span><b>${esc(m.subject)}</b><small>${esc(m.contact)} · ${esc(m.client)}</small>${esc(m.body)}</span></label>`).join('')}</div>
    <div data-phone ${draft.source==='phone'?'':'hidden'}>${[['client','Unternehmen'],['contact','Ansprechperson'],['name','Projektname']].map(([key,label])=>`<label>${label}<input name="${key}" maxlength="100" value="${esc(draft.phone[key])}"></label>`).join('')}<label>Gesprächsnotiz<textarea name="body" maxlength="3000">${esc(draft.phone.body)}</textarea></label></div>${nav(false,'Weiter zur Projektart')}`;
    else if(n===2) body=`<label>Projektart<select name="kind">${options.map(([k,t])=>option(k,t.name,draft.kind)).join('')}</select></label><p>${esc(draft.name)} · ${esc(draft.client)}</p>${nav(true,'Standardphasen übernehmen')}`;
    else body=`<div class="form-grid"><label>Projektname<input name="name" required maxlength="100" value="${esc(draft.name)}"></label><label>Zieltermin<input type="date" name="due" required value="${draft.due}"></label></div><label>Verantwortlich beim Start<select name="owner">${people.filter(m=>m.area!=='training').map(m=>option(m.id,m.name+' · '+m.job,draft.owner)).join('')}</select></label>
    <label>Phasenplan · ${esc(projectTypes[draft.kind].name)}</label><ol class="intake-phases">${draft.phases.map(row).join('')}</ol><button class="btn" type="button" data-intake="add">Phase ergänzen</button>${nav(true,'Projekt starten')}`;
    showDialog(['Neues Projekt · '+['Anfrage erfassen','Projektart wählen','Phasenplan bestätigen'][n-1],`<div class="intake-progress">${['Anfrage','Projektart','Phasenplan'].map((l,i)=>`<span class="${i+1===n?'current':''}">${i+1} · ${l}</span>`).join('')}</div><form class="form" data-intake-form>${body}<p role="alert"></p></form>`]);
    if(n===1) phoneRequired();
  }
  function phoneRequired(){
    const f=dialog.querySelector('[data-intake-form]');const phone=f.elements.source.value==='phone';
    f.querySelector('[data-mail]').hidden=phone;f.querySelector('[data-phone]').hidden=!phone;
    f.querySelectorAll('[data-phone] input,[data-phone] textarea').forEach(el=>{el.required=phone;el.disabled=!phone;});
  }
  function capture(f){
    const d=new FormData(f);
    if(page===1){
      draft.source=d.get('source');draft.mail=d.get('mail')||draft.mail;
      if(draft.source==='phone')for(const k of ['client','contact','name','body'])draft.phone[k]=String(d.get(k)||'').trim();
      const m=draft.source==='mail'?enquiries.find(x=>x.id===draft.mail):draft.phone;
      const signature=draft.source+JSON.stringify(m);
      if(signature!==draft.signature){Object.assign(draft,{name:m.name,client:m.client,kind:m.kind||'custom',phases:null,signature});}
    }else if(page===2){
      const kind=d.get('kind');if(!draft.phases||kind!==draft.kind)draft.phases=template(kind);
      draft.kind=kind;
    }else{draft.name=d.get('name').trim();draft.owner=d.get('owner');draft.due=d.get('due');
      draft.phases=[...f.querySelectorAll('[name=phase]')].map(e=>({base:e.dataset.base===''?null:Number(e.dataset.base),title:e.value.trim()}));}
  }
  dialog.addEventListener('change',e=>{if(e.target.name==='source'&&e.target.closest('[data-intake-form]'))phoneRequired();});
  dialog.addEventListener('click',e=>{
    const action=e.target.closest('[data-intake]')?.dataset.intake;if(!action)return;
    const f=e.target.form,li=e.target.closest('li'),ol=f.querySelector('ol');
    if(action==='back'){capture(f);show(page-1);}
    if(action==='add'){ol.insertAdjacentHTML('beforeend',row({title:''}));ol.lastElementChild.querySelector('input').focus();}
    if(action==='remove'&&ol.children.length>1)li.remove();
    if(action==='up'&&li.previousElementSibling)ol.insertBefore(li,li.previousElementSibling);
    if(action==='down'&&li.nextElementSibling)ol.insertBefore(li.nextElementSibling,li);
  });
  dialog.addEventListener('submit',e=>{
    const f=e.target;if(!f.matches('[data-intake-form]'))return;e.preventDefault();if(!draft)return;capture(f);
    if(page===1 && draft.source==='phone' && ['client','contact','name','body'].some(k=>!draft.phone[k])){f.querySelector('[role=alert]').textContent='Bitte Unternehmen, Kontakt, Projektname und Gesprächsnotiz eingeben.';return;}
    if(page<3){show(page+1);return;}
    if(!draft.name||!draft.phases.length||draft.phases.some(r=>!r.title)){f.querySelector('[role=alert]').textContent='Projekt und Phasen benötigen einen Namen.';return;}
    const source=draft.source==='mail'?enquiries.find(x=>x.id===draft.mail):draft.phone,internal=draft.kind==='internal';
    const p=makeProject(draft.owner,{...draft,goal:source.body});
    Object.assign(p,{kind:draft.kind,workflow:projectTypes[draft.kind].workflow,type:internal?'internal':'external',contract:internal?'confirmed':'inquiry',brief:source.body,planSteps:draft.phases,
      intake:{source:draft.source,contact:source.contact},messages:[{kind:draft.source==='mail'?'Eingang':'Telefonat',from:source.contact,subject:source.subject||'Gesprächsnotiz',body:source.body,step:0}],
      documents:source.file?[{name:source.file[0],text:source.file[1],step:0}]:[],events:[draft.source==='mail'?'Kunden-E-Mail übernommen':'Telefonische Anfrage erfasst']});
    const s=getState();s.projects.push(p);s.actor=p.owner;s.role='project';draft=null;go('projekt/'+p.id);save('Projekt gestartet.');
  });
  return ()=>{draft={source:'mail',mail:enquiries[0].id,phone:{},due:'2027-03-26',owner:'daniel'};show(1);};
}
