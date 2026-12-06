# Projektstand

## Startpunkt

Block 1 ist implementiert. Die Demo startet im Projektkalender mit KW 02 bis KW 13 (2027), drei bestätigten Aufträgen, einem offenen Angebot und der vorbereiteten Kundenanfrage Lyra. Die Startrolle ist Lea Berger, Projektverantwortliche und Gremiumsmitglied. Der Vorführkonflikt entsteht durch Vorziehen eines Vega-Einsatzes.

## Datenstruktur

- `data.js` enthält die fiktiven Beispieldaten, Personen, Phasen und Wochen.
- `model.js` berechnet Kapazität aus Belegungen je Person und Woche. Der Status des referenzierten Projekts entscheidet, ob eine Buchung bestätigt oder vorläufig ist.
- `app.js` verarbeitet Änderungen und speichert Projekte, Buchungen, Aufgaben, Entscheidungen, Verlauf und Rolle in einem LocalStorage-Eintrag. `views.js` und `dialogs.js` rendern daraus Ansichten und Aktionen.
- Aufgaben referenzieren Projekt und zuständige Person. Aus dem Angebotsentwurf erzeugte Buchungen können zusätzlich das jeweilige Arbeitspaket referenzieren. Ein dokumentierter Kapazitätsbeschluss ändert die Buchung und den Inbetriebnahme-Meilenstein in derselben Aktion.

## Abnahme

Am 03.12.2026 auf der [öffentlichen GitHub-Pages-Demo](https://tim2412x.github.io/drs-demo/) im Browser geprüft.

| Ablauf | Beobachtung |
| --- | --- |
| Anfrage bis Auftrag | Lyra erfasst, Lastenheft und Arbeitspaket bearbeitet, Entwurf bestätigt, Versand und Annahme separat erfasst. Das bearbeitete Arbeitspaket erscheint einmal im Whiteboard. Die Testbuchung mit 11 h in KW 05 wechselte von vorläufig zu bestätigt. Die Konstruktion blieb dabei bei insgesamt 39 h statt einer Doppelzählung. |
| Aufgabenübernahme | Nina Keller übernahm die Greifer-Schnittstelle und setzte sie auf „In Bearbeitung“. Person und Status waren im Atlas-Projekt und nach Neuladen sichtbar. |
| Kalender und Konflikt | KW 07 Montage mit 36 bestätigten und 16 vorläufigen Stunden bei 40 h Kapazität. KW 03 mit zwei parallelen Projekten und 32 von 80 h in der Konstruktion. KW 13 frei. Ausblenden der vorläufigen Planung ließ die 36 bestätigten Stunden stehen. |
| Gremienbeschluss | KW 08 zeigte bei Sven Adler zwei bestätigte Einsätze mit insgesamt 48 von 40 h. Für KW 09 standen 24 h zur Verfügung. Nach der bestätigten Umplanung zeigte KW 08 wieder 24 von 40 h ohne Konflikthinweis. Gremium und eintragende Person erschienen getrennt im Verlauf. |
| Freigaben und Reset | Die 12.000 € Mehrkosten für Atlas waren bei 7.500 € Freigaberahmen rot. Die Geschäftsführung bestätigte die Budgetentscheidung. Die Fachverantwortung gab den Prüfablauf von Vega frei. Der Reset stellte Projektliste, Startrolle und Ausgangsplanung wieder her. |
| Tablet | Bei simulierten 820 × 1180 px ließen sich Navigation, Kalenderzellen und Whiteboard bedienen. Die Zeitleiste und das Whiteboard scrollten in ihrer jeweiligen Ansicht. |

Die JavaScript-Dateien wurden syntaktisch geprüft. Bei den geprüften Abläufen sind keine offenen Fehler bekannt. Die Demo arbeitet mit einem festen Zwölfwochen-Zeitraum. Rollen, Angebotsversand und KI-Entwurf sind Simulationen.

## Block 2

1. Personenprofile mit Kompetenzen, Belegungen und grafischer Organisationsansicht ergänzen.
2. Kontextbezogene KI-Regeln an den Arbeitsschritten ausbauen und in einer Assistentenansicht bündeln.
3. Die fachliche Freigabe um Mangel, Korrekturaufgabe, erneute Freigabe und Projektabschluss ergänzen.
4. Wissenssuche mit fiktiven Dokumenten und Projekten ergänzen.
5. Den gesamten Vorführablauf im Browser durchspielen, einschließlich Tablet, Neuladen und Reset.

## Thomas Automation

Die Erweiterung bildet 38 fiktive Profile in sieben Bereichen ab. Der Standardschwerpunkt und die Projektleitungsrolle der Ingenieurin sind getrennte Mandate derselben Person. Fachmandate, Vertretung, Projektleitung und Gremium sind über die Geschäftsführungsperspektive bearbeitbar. Fachfreigaben verlangen eine unabhängige berechtigte Person. Interne und externe Vorhaben erscheinen getrennt, Aufgaben unterscheiden Ausführung, Projektverantwortung und Fachverantwortung.

Auslastung ergibt sich aus eingesetzten Stunden je Person und Woche. Das Dashboard zeigt Teamampel, bestätigte Planstunden, optionale Angebotsstunden und Zwölf-Wochen-Mittel je Bereich. Die Schwellen sind fiktive Planungsvorgaben für diese Demo. Der Partnervorschlag für Schaltschrankbau in KW 04 plant zusätzliche Stunden erst nach bestätigter Abstimmung.

`organization-data.js` enthält Profile und Fachmandate. `process-data.js` enthält die klickbaren Arbeitsprozesse und Beispiele. `organization-views.js` rendert Auslastung, Organisation, Profile und die Prozesshilfe. Die neue Browser-Speicherung ergänzt vorhandene Version-1-Daten um die Thomas-Automation-Struktur. Der Reset lädt den neuen Ausgangsstand.

Syntaktische Prüfung und Modell-/Rendering-Checks durchgeführt. Geprüft wurden Personenzahlen pro Bereich, Mehrfachrollen, interne/externe Projektansichten, Softwareeinsätze in Maschinenbauprojekten, Partnervorschlag sowie der Erhalt des Vega-Konflikts mit 48 von 40 Stunden und der anschließenden Entlastung auf 24 Stunden.

### Browserprüfung der Thomas-Automation-Demo

- Alle sieben Ampeln und der Wechsel zwischen bestätigter und vorläufiger Planung geprüft. Mechanische Fertigung in KW 07 mit 146 bestätigten Stunden bei 160 h Kapazität, mit offener Angebotsplanung 162 h.
- Partnereinsatz in KW 04 mit 16 h bestätigt. Schaltschrankbau stieg von 29 auf 45 von 120 h. Der Einsatz war in den Buchungsdetails sichtbar.
- Doppelmandat und bearbeitetes Fachmandat geprüft. Änderungen blieben nach Neuladen sichtbar. Projektarten und Aufgabenfilter funktionierten.
- Internes Projekt und Projektaufgabe angelegt, Aufgabe im zuständigen Mandat übernommen. Bei der Fachprüfung des Ingenieurstandards gab die unabhängige Vertretung den Entwurf frei.
- Beschaffungsschritt mit KI-Beispiel und menschlicher Freigabe geöffnet. Sieben Prozessansichten, Entscheidungsampel, bisheriger Vega-Konflikt und Reset geprüft.
- Dashboard und Organisation bei simulierten 820 px ohne horizontalen Seitenüberlauf geprüft.

## BioPack, Projektarchiv und Wochenverlauf

- Sieben Kapazitätslinien mit gemeinsamer Skala, hervorgehobener Kalenderwoche, Unterlastzone bei unter 65 %, markierten Überlastwerten und getrennten Linien für bestätigte Planung und Angebotsvorschau. Die Wochendetails zeigen die einzelnen Personen und ihre Buchungen.
- Allgemeines Tagesgeschäft zählt zur Auslastung. Bestehende Browserdaten werden so aktualisiert, dass diese Stunden keine fachfremden Personen mehr in Projektteams aufnehmen. Projektmitglieder kommen aus Projektverantwortung, Aufgaben und Projektbuchungen.
- BioPack führt 15 Arbeitsschritte von einer simulierten E-Mail bis zur archivierten Kundenabnahme vor. Fallzustand, Angebotsauswahl, Zuordnung der Projektleitung, Belegungen, Freigaben, Zeitbuchungen und Abschlussakte bleiben browserlokal gespeichert.
- Die Angebotskalkulation verwendet dokumentierte Ist-Stunden und Materialkosten früherer Projekte, begründete Faktoren je Arbeitspaket und eine ausgewiesene Reserve. Der Demo-Freigaberahmen beträgt 85.000 €. Die Projektkostenansicht zeigt Budget, Plan bis Projektstand, Ist, erwartete Endkosten, Projektbeitrag und Terminabweichungen.
- Modellprüfung des vollständigen Ablaufs vom Mail-Eingang bis zum Archiveintrag durchgeführt. Im unveränderten Beispieldurchlauf liegen das Planbudget bei 76.852 €, die Ist-Kosten bei 74.850 € und der Projektbeitrag bei 19.150 €. Der Prototyp ist für den 22.03. geplant und wird im Beispiel am 24.03. aufgebaut.


## Kurzführung zum Shared-Leadership-Modell

Die Startseite führt über vier Entscheidungen zum Gespräch über den eigenen Betrieb. Die Kurzführung zeigt den Wechsel des Freigaberechts am Angebotspreis, unabhängige Fachprüfung und die Wirkung eines Gremiumsbeschlusses auf zwei Wochen. Die Links führen zum vollständigen Projekt, den Referenzakten, den Mandaten und zur Planung. Die eigene Arbeitsplanung und die wiederholbare Vorführung haben getrennte Zustände.

Modell- und Renderingprüfung für alle Stationen, beide Preiswege, die Wochenlast vor und nach dem Beschluss, das Fazit und die drei Dashboardansichten durchgeführt.


## Verantwortungsverlauf und Phasenfreigaben

Alle Projektarten öffnen mit Fachbereichszeilen, Phasenachse, Linien für Durchführung und Freigabe, Fortschrittsring und ausgewähltem Ergebnis. BioPack zeigt sämtliche 15 Schritte. Die Detailkarte unterstützt berechtigte Umbesetzung per Drag-and-drop und Auswahlfeld. Freigaben werden mit Rolle, Person, Ausführung, Zeit und Prüfvermerk gespeichert. Fachliche Teilfreigaben liegen vor der abschließenden Phasenfreigabe. Der bisherige Projektstand wird auch ohne nachträglich erfundene Freigabevermerke angezeigt.

Alle Phasen der Bestandsprojekte mit den laufenden Demodaten gerendert. Atlas mit Umbesetzung und unabhängiger Freigabe geprüft. Alle 15 BioPack-Phasen einschließlich fachlicher Teilfreigaben, Auftrag, Nachkalkulation und Abschluss im Modell durchgespielt.
