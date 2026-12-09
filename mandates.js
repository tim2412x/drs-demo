export const categories = { fach:'Fachverantwortung', projekt:'Projektleitung', aufgabe:'Projektaufgaben', strategie:'Strategie' };
export const defaults = { fach:5, projekt:3, aufgabe:6, strategie:3 };
const disciplines = {
  plc:['SPS-Releases fachlich freigeben','SPS-Bibliotheken pflegen','Schnittstellenstandards pflegen','Testregeln und Simulation pflegen'],
  engineering:['Konstruktion fachlich freigeben','CAD-Standards pflegen','Zeichnungsrevisionen verwalten'],
  cabinet:['Elektrische Prüfungen freigeben','Elektrische Prüfprotokolle erstellen','Verdrahtungsstandards pflegen'],
  mechanics:['Fertigung fachlich freigeben','Messmittel überwachen','Montagestandards pflegen'],
  software:['Software-Releases freigeben','Code-Reviews organisieren','API-Verträge pflegen'],
  admin:['Kaufmännische Prüfung freigeben','Lieferanten bewerten','Wareneingänge prüfen','Rechnungen abstimmen'],
  training:['Ausbildungsnachweise prüfen','Lernaufträge planen'],
};
export function mandates(state) {
  const org=state.organization;
  const notes=Object.entries(disciplines).flatMap(([area,titles])=>titles.map((title,i)=>({
    key:'fach-'+area+'-'+i,cat:'fach',title,area,owner:org.areas[area].lead
  })));
  for (const [i,[title,owner]] of [
    ['Liquidität steuern','pia'],['Vertriebsprozess entwickeln','daniel'],['Unternehmensstrategie','robin'],
    ['Personalstrategie','robin'],['Fertigungskapazität planen','paul'],['Lieferkettenstrategie','jule'],
    ['IT- und Datenstrategie','ines'],['Qualitätsstrategie','lea']
  ].entries()) notes.push({key:'strategie-'+i,cat:'strategie',title,owner});
  return notes.map(n=>({...n,owner:org.mandates?.[n.key] || n.owner}));
}
export function approvalRoles(state,area) {
  const old=state.organization.areas[area];
  if (!old) return [];
  const holder = state.organization.mandates?.['fach-'+area+'-0'] || old.lead;
  const deputy = holder === old.deputy ? old.lead : old.deputy;
  return [...new Set([holder,deputy].filter(Boolean))];
}
