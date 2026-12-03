# Dynamic Responsibility System

Klickbare Demo für einen fiktiven Sondermaschinenbauer. Sie zeigt, wie feste Fachzuständigkeiten und operative Selbstorganisation in einem Maschinenprojekt zusammenwirken.

**[Öffentliche Demo öffnen](https://tim2412x.github.io/drs-demo/)**

## Lokal starten

Öffne im Repository einen Terminal und starte einen statischen HTTP-Server.

```sh
python3 -m http.server 8000
```

Danach [http://localhost:8000](http://localhost:8000/) öffnen. Die App hat keine Build-Abhängigkeiten. Sie nutzt relative Pfade, browserlokale Speicherung und URL-Hashes für die Ansichten. Der Rollenwechsel simuliert die Perspektive und dient der Vorführung. **Demo zurücksetzen** stellt den Ausgangsstand in diesem Browser wieder her.

## Demoablauf

1. **Kalender.** In **Montage · KW 07** laufen Orion und Vega mit zusammen 36 von 40 Stunden. Das offene Angebot Mira erhöht die Vorschau auf 52 Stunden. Den Schalter **Vorläufige Planung** nutzen, um den Unterschied zu sehen. In **Konstruktion · KW 03** laufen Vega und Atlas gleichzeitig innerhalb der Kapazität. **KW 13** ist unbelegt.
2. **Konflikt.** Unter **Vorführfall · Inbetriebnahme** den Vega-Einsatz probeweise in KW 08 vorziehen. Sven Adler steigt auf 48 von 40 Stunden. Über **Konflikt besprechen** und **Für das Gremium öffnen** KW 09 wählen, gemeinsam bestätigen und begründen. Der Kundentermin bleibt bestehen. Der Beschluss ist unter **Entscheidungen** und im Vega-Projekt dokumentiert. Mara Vogel kann als verantwortliche Person auch einvernehmlich umplanen.
3. **Auftrag.** Als Lea Berger **Neue Anfrage** öffnen und das Beispiel **Verpackungsanlage Lyra** auswählen. Lastenheft, Arbeitspakete und Einsatzwochen prüfen und bestätigen. Angebot als versandt markieren und die Annahme separat erfassen. Im Kalender wechseln dieselben Buchungen von vorläufig zu bestätigt.
4. **Aufgaben.** Zu **Nina Keller** wechseln. Auf dem Whiteboard **Greifer-Schnittstelle auslegen** übernehmen und **In Bearbeitung** wählen. Das Projekt **Handhabungszelle Atlas** zeigt die Zuständigkeit. Als **Emil Braun** lassen sich Aufgaben der Konstruktion projektübergreifend einsehen und der Vega-Prüfablauf fachlich freigeben.
5. **Geschäftsführung.** Die Budgetentscheidung **Mehrkosten für Steuerung freigeben** prüfen. 12.000 € liegen außerhalb des sichtbaren Freigaberahmens von 7.500 €. Als **Robin Weber** kann der Beschluss begründet und bestätigt werden.

## Funktionsstand

Block 1 umfasst Projektkalender und Kapazitätsplanung, Dashboard, Anfrage bis Auftragsannahme, Projektphasen, Lastenheft, Whiteboard, Rollenwechsel und dokumentierte Entscheidungen. Namen, Dokumente, Zahlen und Termine sind erfunden. Der KI-Entwurf besteht aus vorbereiteten Regeln und Textbausteinen. Er lässt sich vor der Bestätigung vollständig bearbeiten. Der Versand eines Angebots wird als Status im Projektverlauf erfasst. Block 2 für Organisationsansicht, weitere KI-Aktionen, Wissenssuche und Projektabschluss ist in [PROGRESS.md](./PROGRESS.md) beschrieben.

## GitHub Pages

In **Settings → Pages** unter **Build and deployment** die Quelle **Deploy from a branch** wählen. **main** und **/(root)** auswählen und speichern. Die Startdatei ist `index.html`. Eine leere `.nojekyll` sorgt für die direkte Bereitstellung der statischen Dateien. Nach der Bereitstellung zeigt GitHub die öffentliche URL auf der Pages-Einstellungsseite an. [GitHub-Dokumentation zur Veröffentlichungsquelle](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
