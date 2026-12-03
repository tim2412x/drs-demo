export const stages = [
  'Anfrage', 'Lastenheft', 'Angebot', 'Auftrag', 'Konstruktion', 'Beschaffung', 'Bau & Prüfung', 'Inbetriebnahme',
];

export const statuses = ['Offen', 'Übernommen', 'In Bearbeitung', 'Klärungsbedarf', 'Abgeschlossen'];
export const departments = ['Projektleitung', 'Konstruktion', 'Beschaffung', 'Montage', 'Inbetriebnahme'];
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

export const people = [
  { id: 'lea', name: 'Lea Berger', initials: 'LB', department: 'Projektleitung', capacity: 40, role: 'project', committee: true },
  { id: 'mara', name: 'Mara Vogel', initials: 'MV', department: 'Projektleitung', capacity: 40, role: 'project', committee: true },
  { id: 'nina', name: 'Nina Keller', initials: 'NK', department: 'Konstruktion', capacity: 40, role: 'employee' },
  { id: 'emil', name: 'Emil Braun', initials: 'EB', department: 'Konstruktion', capacity: 40, role: 'specialist' },
  { id: 'jule', name: 'Jule Hartmann', initials: 'JH', department: 'Beschaffung', capacity: 32, role: 'employee' },
  { id: 'paul', name: 'Paul Neumann', initials: 'PN', department: 'Montage', capacity: 40, role: 'employee' },
  { id: 'sven', name: 'Sven Adler', initials: 'SA', department: 'Inbetriebnahme', capacity: 40, role: 'employee' },
  { id: 'lina', name: 'Lina Koch', initials: 'LK', department: 'Inbetriebnahme', capacity: 40, role: 'employee' },
  { id: 'robin', name: 'Robin Weber', initials: 'RW', department: 'Geschäftsführung', capacity: 40, role: 'executive' },
];

const phase = (stage, start, end = start) => ({ stage, start, end });
const project = (id, name, client, owner, stage, planned, actual, limit, due, goal, phases, risk) => ({
  id, name, client, owner, stage, planned, actual, limit, due, goal, phases, risk,
  contract: stage >= 3 ? 'confirmed' : 'sent',
  brief: goal,
  events: stage >= 3 ? ['Angebot versandt', 'Angebot angenommen und Kapazitäten bestätigt'] : ['Angebot versandt, Kapazitäten vorläufig geplant'],
});

export const seed = {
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
    project('p4', 'Dosiermodul Mira', 'Morgenrot Verfahrenstechnik GmbH', 'mara', 2, 97000, 0, 4500, '2027-03-26',
      'Ein Dosiermodul für zwei Produktvarianten mit einfacher Umrüstung anbieten.',
      [phase(2, 2, 3), phase(4, 4, 5), phase(5, 6), phase(6, 7, 9), phase(7, 10)],
      'Materialproben und Bestellfreigabe des Kunden stehen aus.'),
  ],
  bookings: [],
  tasks: [
    { id: 't1', project: 'p3', title: 'Greifer-Schnittstelle auslegen', department: 'Konstruktion', status: 'Offen', owner: '', hours: 12, due: '2027-02-02', priority: 'Hoch', result: 'Abgestimmte Schnittstellenzeichnung mit Anschlussmaßen.', mandate: 'Bauform im freigegebenen Lastenheft wählen. Änderungen am Lastenheft mit der Projektleitung abstimmen.' },
    { id: 't2', project: 'p2', title: 'Prüfadapter montieren', department: 'Montage', status: 'Übernommen', owner: 'paul', hours: 10, due: '2027-02-15', priority: 'Normal', result: 'Montierter Adapter für alle drei Baugrößen.', mandate: 'Montagereihenfolge innerhalb des Arbeitsplans festlegen.' },
    { id: 't3', project: 'p3', title: 'CE-Anforderungen abgleichen', department: 'Konstruktion', status: 'In Bearbeitung', owner: 'emil', hours: 8, due: '2027-02-04', priority: 'Normal', result: 'Dokumentierte Liste der Anforderungen für die Konstruktion.', mandate: 'Prüfanforderungen nach interner Arbeitsanweisung festlegen.' },
    { id: 't4', project: 'p2', title: 'Liefertermin Sensorik bestätigen', department: 'Beschaffung', status: 'Klärungsbedarf', owner: 'jule', hours: 4, due: '2027-02-12', priority: 'Hoch', result: 'Bestätigter Liefertermin für alle benötigten Sensoren.', mandate: 'Ersatzlieferanten anfragen. Mehrkosten mit der Projektleitung klären.' },
    { id: 't5', project: 'p1', title: 'Vorabnahme dokumentieren', department: 'Montage', status: 'Abgeschlossen', owner: 'paul', hours: 6, due: '2027-02-19', priority: 'Normal', result: 'Vollständiges Protokoll der Werksabnahme.', mandate: 'Prüfpunkte nach Freigabeliste abhaken und Abweichungen melden.' },
    { id: 't6', project: 'p4', title: 'Materialproben anfordern', department: 'Beschaffung', status: 'Offen', owner: '', hours: 3, due: '2027-02-04', priority: 'Normal', result: 'Zwei beschriftete Muster für die Machbarkeitsprüfung.', mandate: 'Liefertermin und Menge der Muster mit dem Kunden abstimmen.' },
    { id: 't7', project: 'p2', title: 'Prüfablauf fachlich bewerten', department: 'Konstruktion', status: 'Klärungsbedarf', owner: 'emil', hours: 4, due: '2027-02-18', priority: 'Hoch', result: 'Freigegebener Prüfablauf für drei Baugrößen.', mandate: 'Das Ergebnis fachlich prüfen und bei erfüllt­em Standard freigeben.' },
  ],
  decisions: [
    { id: 'd1', project: 'p3', kind: 'budget', title: 'Mehrkosten für Steuerung freigeben', detail: 'Ein Ersatzlieferant bietet eine kompatible Steuerung mit 12.000 € Mehrkosten an. Für Atlas sind 7.500 € als Freigaberahmen hinterlegt.', amount: 12000, status: 'open' },
    { id: 'd2', project: 'p2', kind: 'customer', title: 'Änderung des Kundentermins prüfen', detail: 'Im Fall einer fehlenden Endprüfung steht ein späterer Kundentermin zur Entscheidung.', proposedDue: '2027-03-12', status: 'open' },
    { id: 'd3', project: 'p2', kind: 'technical', task: 't7', title: 'Prüfablauf fachlich freigeben', detail: 'Der Prüfumfang für die drei Baugrößen liegt zur Prüfung durch die Fachverantwortung Konstruktion vor.', status: 'open' },
    { id: 'd4', project: 'p1', kind: 'budget', title: 'Montagevorrichtung beauftragen', detail: 'Eine Montagevorrichtung kostet zusätzlich 2.000 €. Die Mehrkosten liegen innerhalb des Freigaberahmens von Orion.', amount: 2000, status: 'open' },
  ],
  history: [],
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
  { title: 'Verpackungskonzept ausarbeiten', person: 'nina', stage: 4, week: 4, hours: 14, result: 'Freigegebene Zeichnung der Formatteile und der Übergabepunkte.' },
  { title: 'Formatteile und Antriebe beschaffen', person: 'jule', stage: 5, week: 5, hours: 10, result: 'Bestätigte Bestellungen mit Lieferterminen.' },
  { title: 'Anlage montieren und Taktzeit prüfen', person: 'paul', stage: 6, week: 8, hours: 18, result: 'Prüfprotokoll mit Taktzeit und Dauer des Formatwechsels.' },
  { title: 'Verpackungsanlage beim Kunden einrichten', person: 'lina', stage: 7, week: 10, hours: 16, result: 'Vor-Ort-Abnahme und Einweisung für beide Formate.' },
];
