export const biopackId = 'biopack';
export const biopackProject = {
  id: biopackId, name: 'BioPack · Verpackungsmodul', client: 'HelioVial Biotech GmbH', owner: 'daniel',
  type: 'external', workflow: 'machine', stage: 0, contract: 'inquiry', due: '2027-04-23',
  planned: 0, actual: 0, limit: 5000,
  goal: 'Ein Modul zählt verschlossene Biotech-Probengefäße, setzt sie in Kartontrays und übergibt die Trays an eine bestehende Verpackungslinie.',
  brief: 'Verschlossene Probengefäße in zwei Formaten · 25 Stück pro Minute · Formatwechsel in höchstens 10 Minuten · Option für Chargencode und Stückzählung · Schnittstelle zur bestehenden Fördertechnik.',
  risk: 'Mustergefäße, Übergabemaße und Prüfkriterien für die Werksabnahme mit dem Kunden abstimmen.',
  phases: [{ stage: 0, start: 0, end: 0 }], events: [],
};

export const mail = {
  from: 'Mira Stern · HelioVial Biotech GmbH',
  subject: 'Anfrage · Modul für die Verpackung verschlossener Probengefäße',
  time: '11.01.2027, 08:42 Uhr',
  body: 'Guten Morgen, für unsere bestehende Verpackungslinie suchen wir ein Modul, das bereits verschlossene Probengefäße zählt und in Kartontrays setzt. Zum Start benötigen wir zwei Gefäßformate und etwa 25 Stück pro Minute. Die Anlage soll Chargencodes an unser System weitergeben. Können Sie uns ein Konzept, eine grobe Lieferzeit und ein Angebot nennen? Skizze und Muster stellen wir für einen gemeinsamen Termin bereit.',
};

export const packages = [
  { id: 'sales', label: 'Vertrieb & Projektierung', factor: 1.05, reason: 'Technische Vorprüfung und Terminabstimmung', crew: [[1, 'daniel', 2], [3, 'daniel', 3], [4, 'daniel', 2], [6, 'daniel', 1], [3, 'lea', 3]] },
  { id: 'design', label: 'Konstruktion', factor: 1.12, reason: 'Zwei Formatteile und zusätzliche Schnittstellenprüfung', crew: [[2, 'lea', 2], [8, 'lea', 4], [8, 'nina', 7], [9, 'lea', 1], [8, 'finn', 4]] },
  { id: 'buy', label: 'Einkauf', factor: 1, reason: 'Standardkomponenten mit vergleichbarem Beschaffungsumfang', crew: [[10, 'jule', 1]] },
  { id: 'build', label: 'Mechanische Fertigung & Prototyp', factor: 1.10, reason: 'Zusätzliche Format- und Umrüstprüfung', crew: [[11, 'paul', 7], [11, 'merve', 4], [13, 'paul', 1]] },
  { id: 'electric', label: 'Schaltschrank & SPS', factor: 1.18, reason: 'Chargencode und Signalaustausch mit Bestandslinie', crew: [[12, 'sven', 5], [12, 'lina', 3], [12, 'anna', 4]] },
  { id: 'site', label: 'Abnahme & Inbetriebnahme', factor: 1, reason: 'Vergleichbarer Werks- und Vor-Ort-Einsatz', crew: [[13, 'lea', 2], [13, 'anna', 1], [14, 'sven', 4], [15, 'anna', 2], [16, 'lea', 1], [17, 'lea', 1]] },
];

export const archivedProjects = [
  { id: 'helios', name: 'Traybelader Helios', client: 'Westhain Labortechnik', year: 2026, fit: 'Zwei Formate, Trayzuführung, kleiner Bauraum', base: true,
    hours: [30, 138, 23, 138, 98, 61], material: 21400, labor: 38110, plan: 58400, revenue: 76500,
    documents: [
      ['Lastenheft', 'Automatische Traybeladung von bereits verschlossenen Gefäßen. Zwei Formatteile und eine Schnittstelle zum Staurollenförderer.'],
      ['Nachkalkulation', 'Die Umrüstung benötigte 12 zusätzliche Konstruktionsstunden. Die tatsächlichen Stunden nach Arbeitspaket stammen aus dem dokumentierten Projektabschluss.'],
      ['Abnahmeprotokoll', 'Beide Gefäßformate wurden beim Kunden geprüft. Die Formatteile wurden farblich markiert, um Verwechslungen beim Wechsel zu vermeiden.'],
    ] },
  { id: 'vega-past', name: 'Vial-Packer Lumen', client: 'Talgrund Diagnostik', year: 2026, fit: 'Verschlossene Gefäße, Chargencode, Übergabe an Bestandslinie', base: true,
    hours: [34, 152, 25, 150, 117, 69], material: 23800, labor: 44790, plan: 64700, revenue: 84900,
    documents: [
      ['Lastenheft', 'Sekundärverpackung für verschlossene Gefäße mit Stückzählung und Übermittlung des Chargencodes an eine bestehende Linie.'],
      ['Nachkalkulation', 'Ein fehlendes Bereitschaftssignal machte zusätzliche SPS-Tests erforderlich. Der Aufwand für Signalabgleich und Chargencode ist in den erfassten Ist-Stunden enthalten.'],
      ['Abnahmeprotokoll', 'Chargencode und Störmeldungen wurden in einem gemeinsamen Test mit dem Kunden freigegeben. Eine Testmatrix für Signalverlust blieb als Vorlage erhalten.'],
    ] },
  { id: 'atlas-past', name: 'Handhabungszelle Komet', client: 'Nordhain Komponenten', year: 2025, fit: 'Ähnliche Greifermechanik, einfachere Schnittstelle', base: false,
    hours: [28, 122, 18, 114, 55, 45], material: 17800, labor: 27490, plan: 46800, revenue: 62000,
    documents: [
      ['Lastenheft', 'Greifer übernimmt Teile von einem Band und setzt diese in einen Ladungsträger. Nur ein Format und keine Chargencode-Erfassung.'],
      ['Nachkalkulation', 'Die Greifermechanik ist als technischer Vergleich relevant. Der SPS-Aufwand ist wegen der einfacheren Schnittstelle nur bedingt übertragbar.'],
    ] },
];

const phase = (short, title, date, work, human, ai, output) => ({ short, title, date, work, human, ai, output });
export const bioSteps = [
  phase('E-Mail', 'Kunden-E-Mail erfassen', '2027-01-11', 'sales', 'Die Demo legt aus der eingehenden Anfrage automatisch eine Aufgabe für Daniel Schwarz an.', 'Anfrage erkennen, Kunde und gewünschtes Modul extrahieren, Rückfragen markieren und an den Vertrieb weiterleiten.', 'Vertriebsaufgabe mit Original-E-Mail, den zwei Formaten und der offenen Schnittstellenfrage.'),
  phase('Machbarkeit', 'Technische Machbarkeit abstimmen', '2027-01-12', 'sales', 'Daniel klärt mit der Ingenieur-Fachverantwortung, ob Greifer, Taktzeit und Anbindung umsetzbar sind.', 'Ähnliche Gefäßhandhabung und offene technische Risiken aus Helios und Lumen zusammenfassen.', 'Machbar unter Vorbehalt der Musterprüfung. Übergabehöhe, Abmessungen und Signal „Betriebsbereit“ klären.'),
  phase('Lastenheft', 'Kundentermin und Lastenheft', '2027-01-15', 'design', 'Vertrieb und Ingenieur-Fachverantwortung vereinbaren einen Termin und bestätigen die Anforderungen mit dem Kunden.', 'Terminmail, Fragenliste und Lastenheftentwurf aus der E-Mail und den Gesprächsnotizen vorbereiten.', 'Zwei Formate, 25 Stück pro Minute, zehn Minuten Formatwechsel und ein definierter Abnahmetest.'),
  phase('Kapazität', 'Kapazität und Liefertermin planen', '2027-01-18', 'sales', 'Vertrieb und Ingenieur-Fachverantwortung legen den geplanten Ressourcenbedarf fest und prüfen mögliche Engpässe.', 'Archiv-Aufwände auf Personen und Kalenderwochen verteilen und mit bestehenden Belegungen abgleichen.', 'Besetzung nach Arbeitspaketen, Prototyp acht Wochen nach Auftrag und Zeitfenster für den Kundeneinsatz.'),
  phase('Kalkulation', 'Angebot aus früheren Projekten kalkulieren', '2027-01-19', 'sales', 'Daniel prüft mit der Ingenieur-Fachverantwortung Vergleichbarkeit, Zuschläge und Preis.', 'Ist-Stunden, Ist-Kosten und Lernpunkte aus dokumentierten Vorgängerprojekten übernehmen und Abweichungen für BioPack erklären.', 'Nachvollziehbare Projektkalkulation mit Quellen, geplanten Stunden, Materialkosten, Reserve und Angebotspreis.'),
  phase('Freigabe', 'Angebot kaufmännisch freigeben', '2027-01-20', 'sales', 'In der Demo gibt die Geschäftsführung Angebote über 85.000 € frei. Darunter bestätigt der Vertrieb die Prüfung im Mandat.', 'Angebotspreis, erwarteten Projektbeitrag und wesentliche Annahmen für die Freigabe kompakt aufbereiten.', 'Dokumentierte Freigabe und nachvollziehbare Preisentscheidung.'),
  phase('Versand', 'Angebot an den Kunden senden', '2027-01-21', 'sales', 'Daniel prüft Leistungsumfang und Zusagetermine und vermerkt den simulierten Versand.', 'Angebotsanschreiben mit Leistungsumfang, Liefermeilensteinen und Zahlungsbedingungen entwerfen.', 'Versandvermerk zum Angebot für HelioVial Biotech.'),
  phase('Auftrag', 'Auftrag annehmen und Projektleitung einsetzen', '2027-01-25', 'design', 'Der Vertrieb erfasst die Annahme. Die Projektverantwortung geht an die ausgewählte Person aus der Ingenieurkonstruktion.', 'Bestellung mit Angebot vergleichen, Projektakte anlegen und geplante Belegungen als bestätigt kennzeichnen.', 'Auftrag bestätigt, Projektleitung benannt und Projektteam informiert.'),
  phase('Konstruktion', 'Modul konstruieren', '2027-02-19', 'design', 'Das Ingenieursteam bearbeitet Greifer, Gestell und Formatwechsel. Die zuständige Fachverantwortung prüft die Lösung.', 'Prüfliste für CAD, Schnittstellen und Abweichungen vom Ingenieurstandard vorbereiten.', 'Montagezeichnungen, Stückliste, Signalliste und Prüfvermerk.'),
  phase('Konstruktionsabnahme durch den Kunden', 'Konstruktionsabnahme durch den Kunden', '2027-02-22', 'design', 'Die Projektleitung legt Zeichnung und Schnittstellen vor und dokumentiert die schriftliche Kundenfreigabe.', 'Offene Kommentare mit dem Zeichnungsstand abgleichen.', 'Freigabenachweis des Kunden zur Zeichnungsrevision als Grundlage für den Einkauf.'),
  phase('Einkauf', 'Teile beschaffen', '2027-02-26', 'buy', 'Einkauf prüft freigegebene Stücklisten, löst Bestellungen aus und klärt Liefertermine mit der Projektleitung.', 'Bestellzeilen aus der Stückliste, Lieferantenmail und Abweichungsliste vorbereiten.', 'Zuordnung von Bestellung, Liefertermin, Wareneingang und Materialkosten.'),
  phase('Prototyp', 'Nach acht Wochen den Prototyp aufbauen', '2027-03-22', 'build', 'Die mechanische Fertigung baut den Prototyp und prüft Bewegungsablauf und Formatwechsel.', 'Montagecheckliste, Messprotokoll und Hinweise aus früheren Formatwechseltests vorbereiten.', 'Erster betriebsfähiger Prototyp. Die Demo erfasst den Aufbau am 24.03., zwei Tage nach Plan.'),
  phase('Elektrik & SPS', 'Schaltschrank und SPS integrieren', '2027-04-02', 'electric', 'Schaltschrankbau und SPS-Team verdrahten das Modul, testen Steuerung und signalisieren die Übergabebereitschaft.', 'Verdrahtungsprüfliste, Signalmatrix und Test für den Chargencode entwerfen.', 'Geprüfter Schaltschrank, erfasste SPS-Tests und dokumentierte Restpunkte.'),
  phase('Factory Acceptance', 'Factory Acceptance', '2027-04-09', 'site', 'Team und Kunde prüfen das Modul im Werk anhand der vereinbarten Kriterien.', 'Messwerte und Restpunkte im Prüfprotokoll bündeln.', 'Factory-Acceptance-Protokoll mit Transportfreigabe.'),
  phase('Abbau im Werk und Aufbau beim Kunden', 'Abbau im Werk und Aufbau beim Kunden', '2027-04-16', 'site', 'Das Team kennzeichnet die Baugruppen, zerlegt das Modul und baut es beim Kunden wieder auf.', 'Packliste und Montageplan aus der Zeichnungsrevision ableiten.', 'Dokumentierter Aufbau und geprüfte Anschlüsse am Einsatzort.'),
  phase('Produktionsanlauf beim Kunden', 'Produktionsanlauf beim Kunden', '2027-04-19', 'site', 'SPS und Produktion fahren beide Formate unter Betriebsbedingungen und dokumentieren Durchsatz und Formatwechsel.', 'Soll- und Ist-Werte aus dem Probelauf vergleichen.', 'Anlaufprotokoll mit Messwerten, Abweichungen und Maßnahmen.'),
  phase('Abnahme beim Kunden', 'Abnahme beim Kunden', '2027-04-21', 'site', 'Die Projektleitung bespricht die Prüfergebnisse und hält die Abnahmeentscheidung des Kunden fest.', 'Abnahmebericht und Restpunkteliste vorbereiten.', 'Kundenabnahme mit Einweisung, Restpunkten und bestätigtem Übergabestand.'),
  phase('Abschluss', 'Nachkalkulieren und Projekt archivieren', '2027-04-23', 'site', 'Die Projektleitung prüft Zeiten, Bestellungen, Abnahme und Abschlussdokumentation.', 'Plan und Ist vergleichen, Abweichungen erklären und die Projektakte als künftige Angebotsreferenz aufbereiten.', 'Abschlussakte mit dokumentierten Ist-Stunden, Kosten, Projektbeitrag und Erfahrungen.'),
];
