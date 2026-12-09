import { biopackProject } from './biopack-data.js?v=9';
import { areas, organization, people } from './organization-data.js?v=9';
export { areas, people };

export const stages = [
  'Anfrage', 'Lastenheft', 'Angebot', 'Auftrag', 'Konstruktion', 'Beschaffung', 'Bau & Prüfung', 'Inbetriebnahme',
];

export const statuses = ['Offen', 'Übernommen', 'In Bearbeitung', 'Klärungsbedarf', 'Abgeschlossen'];
export const roles = [
  { id: 'employee', label: 'Mitarbeiter', description: 'Aufgaben übernehmen und bearbeiten' },
  { id: 'project', label: 'Projektverantwortlicher', description: 'Projekte und zugesagte Ziele steuern' },
  { id: 'specialist', label: 'Fachverantwortlicher', description: 'Standards prüfen und Ergebnisse freigeben' },
  { id: 'executive', label: 'Geschäftsführung', description: 'Kundentermine und Budgetausnahmen entscheiden' },
];

export const weekStart = '2027-01-11';
export const weeks = Array.from({ length: 12 }, (_, index) => {
  const offset = index * 7 * 86400000;
  const from = new Date(Date.parse(weekStart) + offset);
  const to = new Date(from.getTime() + 6 * 86400000);
  const day = new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
  return { index, number: index + 2, from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10), label: day.format(from) + '–' + day.format(to) };
});

const phase = (stage, start, end = start) => ({ stage, start, end });
const project = (id, name, client, owner, stage, planned, actual, limit, due, goal, phases, risk) => ({
  id, name, client, owner, stage, planned, actual, limit, due, goal, phases, risk, type: 'external', workflow: 'machine',
  contract: stage >= 3 ? 'confirmed' : 'sent',
  brief: goal,
  events: stage >= 3 ? ['Angebot versandt', 'Angebot angenommen und Kapazitäten bestätigt'] : ['Angebot versandt, Kapazitäten vorläufig geplant'],
});

export const seed = {
  revision: 5,
  projects: [
    project('p1', 'Montagelinie Orion', 'Finkenwerk GmbH', 'lea', 7, 186000, 151400, 8000, '2027-02-28',
      'Eine teilautomatische Montagelinie für zwei Varianten eines Ventilgehäuses vor Ort in Betrieb nehmen.',
      [phase(4, 0), phase(5, 1, 2), phase(6, 3, 5), phase(7, 6)],
      'Die Abnahme beim Kunden erfordert eine vollständig geprüfte Sicherheitsdokumentation.'),
    project('p2', 'Prüfstation Vega', 'Lichtbogen Antriebstechnik GmbH', 'mara', 6, 124000, 76700, 6000, '2027-03-07',
      'Eine Prüfstation für drei Baugrößen mit automatischer Ergebnisprotokollierung liefern.',
      [phase(4, 0, 1), phase(5, 2, 3), phase(6, 4, 6), phase(7, 7)],
      'Der Prüfadapter muss vor dem Kundeneinsatz auf allen Baugrößen geprüft werden.'),
    project('p3', 'Handhabungszelle Atlas', 'Kiesel Komponenten GmbH', 'lea', 4, 152000, 28400, 7500, '2027-03-19',
      'Eine Roboterzelle für Palettenwechsel und sortenreine Ablage auslegen, bauen und übergeben.',
      [phase(4, 1, 3), phase(5, 4, 5), phase(6, 6, 8), phase(7, 9)],
      'Die Schnittstelle zur Altanlage muss mit dem Kunden abgestimmt werden.'),
    project('p4', 'Dosiermodul Mira', 'Morgenrot Verfahrenstechnik GmbH', 'lea', 2, 97000, 0, 4500, '2027-03-26',
      'Ein Dosiermodul für zwei Produktvarianten mit einfacher Umrüstung anbieten.',
      [phase(2, 2, 3), phase(4, 4, 5), phase(5, 6), phase(6, 7, 9), phase(7, 10)],
      'Materialproben und Bestellfreigabe des Kunden stehen aus.'),
  ],
  bookings: [],
  tasks: [
    { id: 't1', project: 'p3', title: 'Greifer-Schnittstelle auslegen', department: 'Ingenieurkonstruktion', status: 'Offen', owner: '', hours: 12, due: '2027-02-02', priority: 'Hoch', result: 'Abgestimmte Schnittstellenzeichnung mit Anschlussmaßen.', mandate: 'Bauform im freigegebenen Lastenheft wählen. Änderungen am Lastenheft mit der Projektleitung abstimmen.' },
    { id: 't2', project: 'p2', title: 'Prüfadapter montieren', department: 'Mechanische Fertigung', status: 'Übernommen', owner: 'paul', hours: 10, due: '2027-02-15', priority: 'Normal', result: 'Montierter Adapter für alle drei Baugrößen.', mandate: 'Montagereihenfolge innerhalb des Arbeitsplans festlegen.' },
    { id: 't3', project: 'p3', title: 'CE-Anforderungen abgleichen', department: 'Ingenieurkonstruktion', status: 'In Bearbeitung', owner: 'emil', hours: 8, due: '2027-02-04', priority: 'Normal', result: 'Dokumentierte Liste der Anforderungen für die Konstruktion.', mandate: 'Prüfanforderungen nach interner Arbeitsanweisung festlegen.' },
    { id: 't4', project: 'p2', title: 'Liefertermin Sensorik bestätigen', department: 'Allgemeine Verwaltung', status: 'Klärungsbedarf', owner: 'jule', hours: 4, due: '2027-02-12', priority: 'Hoch', result: 'Bestätigter Liefertermin für alle benötigten Sensoren.', mandate: 'Ersatzlieferanten anfragen. Mehrkosten mit der Projektleitung klären.' },
    { id: 't5', project: 'p1', title: 'Vorabnahme dokumentieren', department: 'Mechanische Fertigung', status: 'Abgeschlossen', owner: 'paul', hours: 6, due: '2027-02-19', priority: 'Normal', result: 'Vollständiges Protokoll der Werksabnahme.', mandate: 'Prüfpunkte nach Freigabeliste abhaken und Abweichungen melden.' },
    { id: 't6', project: 'p4', title: 'Materialproben anfordern', department: 'Allgemeine Verwaltung', status: 'Offen', owner: '', hours: 3, due: '2027-02-04', priority: 'Normal', result: 'Zwei beschriftete Muster für die Machbarkeitsprüfung.', mandate: 'Liefertermin und Menge der Muster mit dem Kunden abstimmen.' },
    { id: 't7', project: 'p2', title: 'Prüfablauf fachlich bewerten', department: 'Ingenieurkonstruktion', status: 'Klärungsbedarf', owner: 'nina', hours: 4, due: '2027-02-18', priority: 'Hoch', result: 'Freigegebener Prüfablauf für drei Baugrößen.', mandate: 'Das Ergebnis fachlich prüfen und bei erfüllt­em Standard freigeben.' },
  ],
  decisions: [
    { id: 'd1', project: 'p3', kind: 'budget', title: 'Mehrkosten für Steuerung freigeben', detail: 'Ein Ersatzlieferant bietet eine kompatible Steuerung mit 12.000 € Mehrkosten an. Für Atlas sind 7.500 € als Freigaberahmen hinterlegt.', amount: 12000, status: 'open' },
    { id: 'd2', project: 'p2', kind: 'customer', title: 'Änderung des Kundentermins prüfen', detail: 'Im Fall einer fehlenden Endprüfung steht ein späterer Kundentermin zur Entscheidung.', proposedDue: '2027-03-12', status: 'open' },
    { id: 'd3', project: 'p2', kind: 'technical', task: 't7', title: 'Prüfablauf fachlich freigeben', detail: 'Der Prüfumfang für die drei Baugrößen liegt zur Prüfung durch die Fachverantwortung Konstruktion vor.', status: 'open' },
    { id: 'd4', project: 'p1', kind: 'budget', title: 'Montagevorrichtung beauftragen', detail: 'Eine Montagevorrichtung kostet zusätzlich 2.000 €. Die Mehrkosten liegen innerhalb des Freigaberahmens von Orion.', amount: 2000, status: 'open' },
  ],
  history: [],
  organization,
  role: 'project',
  actor: 'lea',
};

const booking = (id, project, person, week, hours, label, flexible = false) => ({ id, project, person, week, hours, label, flexible });
seed.bookings = [
  booking('b1', 'p1', 'nina', 0, 20, 'Konstruktionsunterlagen finalisieren'),
  booking('b2', 'p2', 'emil', 0, 16, 'Prüfkonzept'),
  booking('b3', 'p2', 'nina', 1, 15, 'Prüfadapter konstruieren'),
  booking('b4', 'p3', 'nina', 1, 17, 'Greiferkonzept'),
  booking('b5', 'p3', 'emil', 2, 24, 'Schnittstelle zum Kunden'),
  booking('b6', 'p2', 'jule', 2, 15, 'Teilebestellung'),
  booking('b7', 'p3', 'nina', 3, 28, 'Detailkonstruktion'),
  booking('b8', 'p2', 'jule', 3, 16, 'Beschaffung Prüfadapter'),
  booking('b9', 'p1', 'jule', 3, 8, 'Restteile nachhalten'),
  booking('b10', 'p1', 'paul', 4, 18, 'Linie montieren'),
  booking('b11', 'p2', 'paul', 4, 14, 'Prüfstation beginnen'),
  booking('b12', 'p1', 'paul', 5, 16, 'Werksabnahme'),
  booking('b13', 'p2', 'paul', 5, 20, 'Montage der Prüfstation'),
  booking('b14', 'p3', 'jule', 5, 20, 'Roboter und Greifer bestellen'),
  booking('b15', 'p4', 'paul', 5, 16, 'Bemusterung Dosiermodul'),
  booking('b16', 'p2', 'paul', 6, 22, 'Endprüfung der Prüfstation'),
  booking('b17', 'p3', 'paul', 6, 16, 'Rahmen montieren'),
  booking('orion-site', 'p1', 'sven', 6, 24, 'Kundeneinsatz Orion'),
  booking('vega-site', 'p2', 'sven', 7, 24, 'Kundeneinsatz Vega', true),
  booking('b20', 'p2', 'sven', 7, 16, 'Übergabeprotokoll und Einweisung'),
  booking('b21', 'p3', 'paul', 7, 20, 'Zelle verdrahten'),
  booking('b22', 'p4', 'nina', 4, 20, 'Dosiermodul auslegen'),
  booking('b23', 'p4', 'nina', 5, 20, 'Detailkonstruktion Dosierung'),
  booking('b24', 'p4', 'jule', 6, 14, 'Dosierpumpe beschaffen'),
  booking('b25', 'p4', 'paul', 8, 24, 'Dosiermodul montieren'),
  booking('b26', 'p3', 'paul', 8, 12, 'Werksabnahme Atlas'),
  booking('b27', 'p3', 'lina', 9, 24, 'Kundeneinsatz Atlas'),
  booking('b28', 'p4', 'sven', 10, 20, 'Kundeneinsatz Mira'),
  booking('b29', 'p4', 'mara', 2, 8, 'Angebot kalkulieren'),
  booking('b30', 'p1', 'lea', 6, 8, 'Abnahme koordinieren'),
];

export const inquiry = {
  name: 'Verpackungsanlage Lyra',
  client: 'Wiesenpack Manufaktur GmbH',
  goal: 'Eine Anlage zum Verpacken von zwei Kartonformaten mit mindestens 18 Stück pro Minute liefern.',
  brief: 'Die Anlage soll zwei Kartonformate verarbeiten und mindestens 18 Stück pro Minute erreichen. Der Formatwechsel soll in höchstens 10 Minuten möglich sein. Die Anlage erhält einen definierten Übergabepunkt zum vorhandenen Förderband. Im Abnahmetest werden beide Formate mit Kundenmustern geprüft.',
};

export const draftPackages = [
  { title: 'Verpackungskonzept ausarbeiten', person: 'nina', stage: 4, week: 4, hours: 10, result: 'Freigegebene Zeichnung der Formatteile und der Übergabepunkte.' },
  { title: 'Formatteile und Antriebe beschaffen', person: 'jule', stage: 5, week: 5, hours: 6, result: 'Bestätigte Bestellungen mit Lieferterminen.' },
  { title: 'Anlage montieren und Taktzeit prüfen', person: 'paul', stage: 6, week: 8, hours: 14, result: 'Prüfprotokoll mit Taktzeit und Dauer des Formatwechsels.' },
  { title: 'Verpackungsanlage beim Kunden einrichten', person: 'lina', stage: 7, week: 10, hours: 16, result: 'Vor-Ort-Abnahme und Einweisung für beide Formate.' },
];

function addedProject(id, name, client, owner, workflow, start, end, goal, planned, actual) {
  const internal = workflow === 'internal';
  return {
    ...project(id, name, client, owner, 4, planned, actual, internal ? 1000 : 5000,
      weeks[end].to, goal, [phase(3, start), phase(4, start, end)], 'Termine und Abhängigkeiten regelmäßig abgleichen.'),
    workflow, type: internal ? 'internal' : 'external',
    events: [internal ? 'Interner Projektauftrag bestätigt' : 'Kundenauftrag bestätigt'],
  };
}

seed.projects.push(
  addedProject('sps', 'Retrofit SPS · Linie West', 'Nordfeld Anlagen GmbH', 'selin', 'software', 0, 9,
    'Eine Bestandsanlage mit einer neuen SPS, Antriebsanbindung und Bedienoberfläche modernisieren.', 89000, 34600),
  addedProject('code', 'Produktionsdatenplattform Puls', 'Birkenhain Werke GmbH', 'ines', 'software', 0, 10,
    'Produktionsdaten erfassen, auswerten und in einer Kundenanwendung darstellen.', 121000, 48300),
  addedProject('field', 'Externe Inbetriebnahme · Linie Delta', 'Talwerk Sondermaschinen GmbH', 'mara', 'service', 2, 10,
    'Eine Partneranlage bei geringer eigener Schaltschrankauslastung in Betrieb nehmen. Der Partner gibt den Termin und die Übergabe frei.', 18500, 3600),
  addedProject('standard', 'Standards & Prüfvorlagen', 'Thomas Automation', 'lea', 'internal', 0, 10,
    'Ingenieurstandard, SPS-Bibliothek und Prüfvorlagen vereinheitlichen. Fachverantwortliche bestätigen Änderungen in ihrem Bereich.', 18000, 7600),
  addedProject('office', 'Einkauf und interne Abläufe', 'Thomas Automation', 'alina', 'internal', 0, 10,
    'Bestellungen, Lagerabgleich, Vertriebsübergaben und Rechnungsabläufe organisieren und dokumentieren.', 12000, 5300),
  addedProject('training', 'Ausbildungswerkstatt', 'Thomas Automation', 'otto', 'internal', 0, 10,
    'Praxisaufträge und betreute Lernzeit für drei Auszubildende planen.', 8500, 3200),
);

const taskExamples = [
  ['tp1', 'p1', 'Projektplan und Kundenübergabe abstimmen', 'lea', 'project', 'In Bearbeitung', 5, 'Bestätigter Übergabeplan mit benannten Verantwortlichen.', 'communication', 7],
  ['tp2', 'p3', 'SPS-Schnittstelle zur Roboterzelle testen', 'anna', 'execution', 'In Bearbeitung', 12, 'Testprotokoll für Signalliste und Übergabepunkte.', 'machine', 4],
  ['tp3', 'sps', 'SPS-Bibliothek für Retrofit prüfen', 'tobias', 'technical', 'In Bearbeitung', 8, 'Fachlich geprüfte Bibliothek mit dokumentierten Abweichungen.', 'software', 6],
  ['tp4', 'code', 'Kundenupdate zur Datenanbindung vorbereiten', 'zoe', 'execution', 'Offen', 4, 'Abgestimmter Entwurf mit Fortschritt und offenen Punkten.', 'communication', 4],
  ['tp5', 'field', 'Übergabeprotokoll mit Partner abstimmen', 'lina', 'execution', 'Offen', 6, 'Bestätigte Checkliste für die Inbetriebnahme beim Partner.', 'service', 7],
  ['tp6', 'standard', 'Ingenieurstandard für Design-Reviews aktualisieren', 'lea', 'technical', 'In Bearbeitung', 6, 'Überarbeitete Prüfliste mit fachlicher Freigabe und Version.', 'standards', 6],
  ['tp7', 'office', 'Bestellung aus freigegebener Stückliste vorbereiten', 'jule', 'execution', 'Offen', 3, 'Bestellentwurf mit Menge, Freigabestatus und Liefertermin.', 'purchasing', 5],
  ['tp8', 'training', 'Messprotokoll an Übungsbaugruppe erstellen', 'sara', 'execution', 'Übernommen', 5, 'Ausgefülltes Messprotokoll zur Besprechung mit der Ausbildungsbetreuung.', 'standards', 6],
  ['tp9', 'sps', 'SPS-Abnahme mit dem Kunden koordinieren', 'selin', 'project', 'Offen', 3, 'Kundenseitig bestätigte Abnahmeagenda.', 'communication', 7],
];
for (const [id, projectId, title, member, responsibility, status, hours, result, process, step] of taskExamples) {
  seed.tasks.push({
    id, project: projectId, title, department: people.find((item) => item.id === member).department,
    owner: status === 'Offen' ? '' : member, responsibility, status, hours, result, process, step,
    due: weeks[5].to, priority: 'Normal',
    mandate: responsibility === 'project' ? 'Ziele, Termine und Budget im Projektmandat steuern. Änderungen an Kundenzusagen eskalieren.'
      : responsibility === 'technical' ? 'Fachliche Standards anwenden. Freigabe durch die zuständige Fachverantwortung einholen.'
        : 'Ausführung im freigegebenen Rahmen selbst organisieren. Ausnahmen der zuständigen Rolle vorlegen.',
  });
}

seed.bookings.push(
  booking('partner-lina', 'field', 'lina', 9, 8, 'Inbetriebnahme beim Partner Talwerk'),
  booking('p4-plc', 'p4', 'selin', 6, 16, 'SPS-Konzept für das offene Angebot Mira'),
);

// The workload profiles are planned hours. Every bar resolves to named project bookings.
const workload = {
  cabinet: [44, 63, 24, 41, 66, 83, 80, 83, 71, 74, 62, 18],
  mechanics: [49, 66, 58, 71, 86, 91, 87, 79, 74, 63, 44, 20],
  plc: [59, 72, 81, 87, 90, 94, 97, 88, 85, 76, 63, 20],
  software: [69, 75, 79, 86, 88, 92, 83, 90, 84, 79, 65, 27],
  engineering: [62, 76, 79, 88, 86, 84, 81, 75, 71, 58, 43, 21],
  admin: [61, 69, 74, 77, 81, 86, 88, 80, 77, 69, 59, 25],
  training: [49, 60, 64, 69, 74, 76, 78, 70, 65, 68, 61, 38],
};
const deliveryTeams = {
  p1: ['lea', 'nina', 'emil', 'paul', 'merve', 'sven', 'jasmin', 'ben', 'jule'],
  p2: ['mara', 'nina', 'emil', 'paul', 'otto', 'sven', 'lina', 'tobias', 'zoe', 'jule'],
  p3: ['lea', 'nina', 'finn', 'emil', 'paul', 'jan', 'lina', 'anna', 'eva', 'jule'],
  sps: ['selin', 'tobias', 'ben', 'noah', 'amina', 'max', 'anna'],
  code: ['ines', 'lukas', 'zoe', 'omar', 'mira', 'felix', 'lara', 'deniz', 'mia', 'jonas'],
  standard: ['lea', 'emil', 'selin', 'ines', 'otto', 'alina', 'jasmin'],
  office: ['alina', 'robin', 'daniel', 'jule', 'pia'],
  training: ['otto', 'leon', 'sara', 'tom'],
};
const streams = {
  cabinet: ['p1', 'p2', 'p3', 'standard'], mechanics: ['p1', 'p2', 'p3', 'standard'],
  plc: ['sps', 'sps', 'sps', 'standard', 'p3'],
  software: ['code', 'code', 'code', 'standard', 'p2'],
  engineering: ['p1', 'p2', 'p3', 'standard'],
  admin: ['office', 'office', 'standard', 'p3'], training: ['training'],
};
const workLabels = {
  cabinet: 'Schaltplan, Verdrahtung und Prüfung', mechanics: 'Fertigung und Baugruppenmontage',
  plc: 'SPS-Programmierung und Integration', software: 'Entwicklung und Integration',
  engineering: 'Konstruktion und Projektarbeit', admin: 'Koordination, Einkauf und Verwaltung', training: 'Begleitete Lern- und Praxiszeit',
};

for (const { id: area } of areas) {
  const roster = people.filter((item) => item.area === area);
  workload[area].forEach((percentage, week) => {
    const total = roster.reduce((sum, item) => sum + item.capacity, 0);
    const assigned = (id) => seed.bookings.filter((item) => item.week === week && item.person === id && item.project !== 'p4').reduce((sum, item) => sum + item.hours, 0);
    const initial = new Map(roster.map((member) => [member.id, assigned(member.id)]));
    let remaining = Math.max(0, Math.round(total * percentage / 100) - [...initial.values()].reduce((sum, hours) => sum + hours, 0));
    const eligible = roster.filter((member) => !(member.id === 'sven' && [6, 7].includes(week)));
    for (const [index, member] of eligible.entries()) {
      const room = member.capacity - initial.get(member.id);
      const hours = Math.min(room, Math.ceil(remaining / (eligible.length - index)));
      if (hours <= 0) continue;
      const candidates = streams[area].filter((id) => deliveryTeams[id].includes(member.id) &&
        seed.projects.find((item) => item.id === id).phases.some((phase) => phase.start <= week && week <= phase.end));
      const chosen = candidates.length ? candidates[(week + index + 1) % candidates.length] : '';
      seed.bookings.push(booking('work-' + member.id + '-' + week, chosen, member.id, week, hours, chosen ? workLabels[area] : 'Tagesgeschäft · ' + workLabels[area]));
      remaining -= hours;
    }
  });
}


seed.projects.push(biopackProject);
