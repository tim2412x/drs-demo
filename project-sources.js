import { biopackId, mail } from './biopack-data.js?v=9';
import { person } from './model.js?v=9';
import { projectTypes, kindOf } from './project-types.js?v=9';
import { phasePlan } from './phase-plan.js?v=9';
import { esc, details, button, badge, date } from './ui.js?v=9';

const channels = { mail: 'E-Mail-Plugin', requirements: 'Anforderungen', files: 'Projektdateien', crm: 'CRM-Vorgang' };

export function sources(p, row) {
  return `<section class="project-sources"><header><strong>Projektquellen · ${esc(row.title)}</strong><small>Demo-Anbindungen</small></header><div>${Object.entries(channels).map(([id, label]) =>
    button(label, 'project-source', `data-id="${esc(p.id)}" data-index="${row.index}" data-source="${id}"`)).join('')}</div></section>`;
}

export function documents(p, row) {
  const hardware = !['code','internal','service'].includes(kindOf(p));
  const bio = p.id === biopackId;
  const file = (name, content) => `<details class="source-file"><summary>${esc(name)}</summary>${content}</details>`;
  const sketch = '<svg viewBox="0 0 380 78" role="img" aria-label="Prinzipskizze mit drei verbundenen Baugruppen"><path d="M56 40H323" stroke="#28665e" stroke-width="3"/>' +
    (bio ? ['Zuführung','Modul','Förderband'] : ['Eingang','Baugruppe','Ausgang']).map((s,i) => `<rect x="${5+130*i}" y="15" width="104" height="48" rx="4" fill="#e1eeea" stroke="#447c72"/><text x="${57+130*i}" y="44" text-anchor="middle" fill="#163b3a" font-size="15">${s}</text>`).join('') + '</svg>';
  return (hardware ? file('Zeichnung · Systemübersicht', sketch) +
    file('Materialliste · Auszug', details(bio ? [['Formatteile','2 Sätze'],['Übergabesensor','1 Stück'],['Tragrahmen','1 Stück']] : [['Baugruppe','1 Satz'],['Anschlussmaterial','1 Satz']])) :
    file('Schnittstellen und Leistungsumfang', `<p>${esc(p.goal)}</p>`)) +
    file('Prüfblatt · ' + row.title, `<p>${esc(row.output)}</p><p>${esc(row.signed?.note || 'Prüfvermerk noch nicht erfasst.')}</p>`);
}

export function sourceDialog(state,p,index,channel) {
  const row = phasePlan(state,p)[index];
  if (!row || !Object.hasOwn(channels,channel)) return;
  const bio = p.id === biopackId, brief = p.brief || p.goal;
  const approval = bio && ({9:'Konstruktionsfreigabe zur Zeichnung',13:'Protokoll der Factory Acceptance',16:'Abnahmeprotokoll am Einsatzort'}[index]);
  const confirmation = bio && state.biopack?.checks?.find(check => check.step === index)?.note;
  const body = {
    mail: () => `${approval ? `<article><h3>${approval}</h3><small>${esc(p.client)} · ${row.past || row.signed ? 'Beispielkorrespondenz' : 'Vorschau der vorgesehenen Korrespondenz'}</small><p>${confirmation ? esc(confirmation) : 'Bitte gleichen Sie den dokumentierten Stand mit den vereinbarten Abnahmekriterien ab und bestätigen Sie die Freigabe oder nennen Sie offene Punkte.'}</p></article>` : ''}<article><h3>${esc(bio ? mail.subject : 'Projektanfrage · ' + p.name)}</h3><small>${esc(bio ? mail.from+' · '+mail.time : p.client)}</small><p>${esc(bio ? mail.body : p.goal)}</p></article>`,
    requirements: () => `<h3>${p.type === 'internal' ? 'Interner Projektauftrag' : 'Kundenanforderungen'}</h3><p class="preserve">${esc(brief)}</p><h3>Prüfergebnis dieser Phase</h3><p>${esc(row.output)}</p>`,
    files: () => documents(p,row),
    crm: () => details([['Organisation',esc(p.client)],['Projekt',esc(p.name)],['Projektart',projectTypes[kindOf(p)].name],['Zuständig',esc(person(p.owner).name)],['Zieltermin',date(p.due)],['Status',p.afterSales ? 'An After Sales übergeben' : p.completed ? 'Abgeschlossen' : ({inquiry:'Anfrage',draft:'Angebot in Vorbereitung',sent:'Angebot versandt',confirmed:'Auftrag bestätigt'}[p.contract])]]),
  };
  return [channels[channel], `<p>${badge('Demodaten')} ${esc(p.name)} · Phase ${index+1} · ${esc(row.title)}</p>${body[channel]()}${sources(p,row)}`];
}

export function afterSales(p) {
  if (!p.completed) return '';
  return `<section class="handover"><div><strong>${p.afterSales ? 'An After Sales übergeben' : 'Projekt abgeschlossen'}</strong><small>${p.afterSales ? esc(person(p.afterSales.actor).name)+' · '+date(p.afterSales.at) : 'Projektakte, Abnahmen und CRM-Vorgang für den Service bereitstellen.'}</small></div>${p.afterSales ? badge('Im After Sales', 'green') : button('In After Sales übergeben','after-sales',`data-id="${esc(p.id)}"`,'primary')}</section>`;
}
