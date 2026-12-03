# Projektstand

## Startpunkt

Block 1 ist implementiert. Die Demo startet im Projektkalender mit KW 02 bis KW 13 (2027), drei bestätigten Aufträgen, einem offenen Angebot und der vorbereiteten Kundenanfrage Lyra. Die Startrolle ist Lea Berger, Projektverantwortliche und Gremiumsmitglied. Der Vorführkonflikt entsteht durch Vorziehen eines Vega-Einsatzes.

## Datenstruktur

- `data.js` enthält die fiktiven Beispieldaten, Personen, Phasen und Wochen.
- `model.js` berechnet Kapazität aus Belegungen je Person und Woche. Der Status des referenzierten Projekts entscheidet, ob eine Buchung bestätigt oder vorläufig ist.
- `app.js` verarbeitet Änderungen und speichert Projekte, Buchungen, Aufgaben, Entscheidungen, Verlauf und Rolle in einem LocalStorage-Eintrag. `views.js` und `dialogs.js` rendern daraus Ansichten und Aktionen.
- Aufgaben referenzieren Projekt und zuständige Person. Aus dem Angebotsentwurf erzeugte Buchungen können zusätzlich das jeweilige Arbeitspaket referenzieren. Ein dokumentierter Kapazitätsbeschluss ändert die Buchung und den Inbetriebnahme-Meilenstein in derselben Aktion.

## Abnahme

Browserprüfung folgt nach der ersten Bereitstellung. Die JavaScript-Dateien wurden syntaktisch geprüft.

## Block 2

1. Personenprofile mit Kompetenzen, Belegungen und grafischer Organisationsansicht ergänzen.
2. Kontextbezogene KI-Regeln an den Arbeitsschritten ausbauen und in einer Assistentenansicht bündeln.
3. Die fachliche Freigabe um Mangel, Korrekturaufgabe, erneute Freigabe und Projektabschluss ergänzen.
4. Wissenssuche mit fiktiven Dokumenten und Projekten ergänzen.
5. Den gesamten Vorführablauf im Browser durchspielen, einschließlich Tablet, Neuladen und Reset.
