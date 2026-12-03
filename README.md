# Thomas Automation · Dynamic Responsibility System

Klickbare Demo für Projektplanung, Zuständigkeiten und operative Selbstorganisation bei Thomas Automation. Die Namen der Mitarbeitenden, Kunden, Projekte sowie Kapazitäts- und Budgetzahlen sind fiktiv.

**[Öffentliche Demo öffnen](https://tim2412x.github.io/drs-demo/)**

## Vorführung

1. **Auslastung.** Das Dashboard zeigt alle sieben Fachbereiche und ihre Auslastungsampeln. Unter 65 % bedeutet unter Ziel, 65–90 % liegt im Zielbereich, über 90–100 % lässt wenig Puffer, über 100 % bedeutet Überlast. Der Strich im Balken markiert den Durchschnitt des jeweiligen Bereichs über zwölf Wochen. Umschalten zwischen bestätigter Planung und Angebotsvorschau aktualisiert Werte, Ampeln und Durchschnitt.
2. **Schaltschrankbau.** In KW 04 den Vorschlag für die externe Inbetriebnahme prüfen. Nach dem Wechsel zur verantwortlichen Mara Vogel lässt sich der Partnereinsatz nach Rücksprache bestätigen. Die 16 Stunden erscheinen in Kalender und Dashboard.
3. **Organisation.** Lea Berger verantwortet den Ingenieurstandard und die meisten Maschinenbauprojekte. Ihr Profil zeigt die getrennten Mandate. In der Perspektive der Geschäftsführung lassen sich Fachverantwortung, Vertretung, Entscheidungsrahmen, Projektleitung und Gremium bearbeiten.
4. **Aufgaben.** Bei den Projekten und im Kalender zwischen internen Vorhaben und externen Kundenprojekten unterscheiden. Auf dem Whiteboard nach Projektart und Verantwortung filtern. Als Nina Keller kann man die offene Greifer-Schnittstelle übernehmen. Eine Projektverantwortliche kann im eigenen Projekt auch Aufgaben mit definiertem Ergebnis und Mandat anlegen.
5. **KI im Prozess.** Unter **Prozesse & KI** oder direkt am Projekt und an der Aufgabe einen Arbeitsschritt öffnen. Beispiel **Bestellung vorbereiten** zeigt Eingabe, KI-Entwurf und menschliche Freigabe. Unter **Führung im Alltag** erklärt die Entscheidungsampel, welche Rolle selbst entscheidet, fachlich abstimmt oder eskaliert.
6. **Ressourcenkonflikt.** Im Projektkalender den Vega-Einsatz in KW 08 vorziehen. Sven Adler steigt auf 48 von 40 Stunden. Das Koordinationsgremium kann die Verschiebung nach KW 09 begründen und bestätigen. Der Kundentermin bleibt bestehen.

## Lokal starten und aktualisieren

```sh
python3 -m http.server 8000
```

Danach [http://localhost:8000](http://localhost:8000/) öffnen. Die Anwendung läuft statisch und speichert Änderungen im Browser. **Demo zurücksetzen** stellt den Ausgangsstand wieder her. KI-Ausgaben sind gekennzeichnete Simulationen. Bestellungen und Kommunikation werden in der Demo vorbereitet und gezeigt. Browserübergreifende Synchronisierung ist für diesen Vorführstand nicht vorgesehen.

GitHub Pages stellt den Ordner **/(root)** auf dem Branch **main** bereit. [Aktueller Entwicklungs- und Abnahmestand](./PROGRESS.md)
