const step = (title, when, assist, example, human, owner) => ({ title, when, assist, example, human, owner });

export const workflows = {
  machine: {
    name: 'Sondermaschinenbau', color: 'mechanical',
    steps: [
      step('Kundenanfrage', 'Eine Anfrage oder Gesprächsnotiz geht ein.', 'Anforderungen und offene Rückfragen strukturieren.', 'Zwei Formate erkannt. Zieltakt und vorhandene Fördertechnik als Rückfragen übernehmen.', 'Vertrieb prüft die Angaben und übergibt die Anfrage.', 'Vertrieb'),
      step('Lastenheft', 'Anforderungen und Abnahmekriterien liegen vor.', 'Lastenheft, Abnahmekriterien und Arbeitspakete entwerfen.', 'Formatwechsel unter zehn Minuten als messbares Kriterium aufnehmen.', 'Die Projektverantwortung bestätigt Umfang und Planung.', 'Projektverantwortung'),
      step('Angebot', 'Aufwand, Stückliste und Liefertermine können geschätzt werden.', 'Aufwände bündeln und Angebots- sowie E-Mail-Entwurf vorbereiten.', 'Beschaffungsrisiko im Angebot kennzeichnen und Rückfrage zum Liefertermin ergänzen.', 'Die Projektverantwortung prüft Preis und Zusagen im Freigaberahmen. Der Vertrieb versendet.', 'Projektverantwortung und Vertrieb'),
      step('Auftrag', 'Der Kunde nimmt das Angebot an.', 'Annahme mit Angebotsversion abgleichen und Kapazitätsänderungen zusammenfassen.', 'Vier vorläufige Einsätze werden nach Bestätigung als Auftragsstunden gezählt.', 'Die Projektverantwortung bestätigt die Annahme und die Einsatzplanung.', 'Projektverantwortung'),
      step('Konstruktion', 'Anforderungen, Zeichnungen und Schnittstellen werden bearbeitet.', 'Passende Prüfstandards und frühere Schnittstellenfehler aus dem Standardbestand heraussuchen.', 'Für die Greiferzeichnung die Prüfpunkte Anschlussmaße und Zugänglichkeit vorschlagen.', 'Fachverantwortliche bestätigen technische Standards und prüfen kritische Ergebnisse.', 'Ingenieurkonstruktion'),
      step('Beschaffung', 'Eine freigegebene Stückliste liegt vor.', 'Bestellzeilen, Lieferantenrückfragen und Terminabweichungen vorbereiten.', 'Beim Sensor die Freigabe und Lieferzeit prüfen. Bei Abweichung einen Rückfrageentwurf anzeigen.', 'Der Einkauf prüft Mengen, Preise und Freigabe. Die Projektverantwortung entscheidet Zusatzaufwand im Rahmen.', 'Einkauf'),
      step('Bau & Prüfung', 'Montage und Abnahmetests sind angelaufen.', 'Prüfprotokolle aus Checklisten entwerfen und offene Abweichungen bündeln.', 'Zwei fehlende Prüfergebnisse im Entwurf markieren, sodass das Team sie nachtragen kann.', 'Das Team dokumentiert Messwerte. Die Fachverantwortung gibt das Prüfergebnis frei.', 'Fertigung und Fachverantwortung'),
      step('Inbetriebnahme', 'Die Anlage wird beim Kunden übergeben.', 'Übergabedokumentation, Kundenupdate und offene Punkte als Entwurf vorbereiten.', 'Protokoll mit Einweisung, Restpunkten und benannter Zuständigkeit erstellen.', 'Projektverantwortung und Kunde bestätigen Übergabe und Zusagen.', 'Projektverantwortung'),
    ],
  },
  software: {
    name: 'Software-Kundenauftrag', color: 'software',
    steps: [
      step('Anfrage', 'Ein Kunde beschreibt einen Bedarf an Automatisierung oder Software.', 'Ziele, Systemumgebung und offene Schnittstellenfragen bündeln.', 'SPS-Bestand, Datenquellen und gewünschte Auswertung als Rückfragen auflisten.', 'Vertrieb und Projektverantwortung klären Umfang und Ansprechpartner.', 'Vertrieb'),
      step('Anforderungen', 'Das Team klärt Schnittstellen und Erwartungen.', 'Abnahmekriterien, Datenfelder und Akzeptanztests entwerfen.', 'Testfälle für fehlerhafte Eingangsdaten und Benutzerrechte vorschlagen.', 'Projekt- und Fachverantwortung bestätigen die Anforderungen.', 'Projektverantwortung'),
      step('Angebot', 'Das Team hat Architektur und Aufwand grob eingegrenzt.', 'Aufwand, Abhängigkeiten und Annahmen im Angebotsentwurf bündeln.', 'Lizenz-, Test- und Integrationsaufwand als getrennte Positionen vorbereiten.', 'Die Projektverantwortung prüft den Aufwand und der Vertrieb versendet.', 'Projektverantwortung und Vertrieb'),
      step('Auftrag', 'Der Kunde bestätigt den Leistungsumfang.', 'Sprintziele, Belegungen und offene Abhängigkeiten vorbereiten.', 'Den Termin für SPS-Simulation mit der kundenseitigen Hardware-Lieferung abgleichen.', 'Die Projektverantwortung bestätigt Planung und Prioritäten.', 'Projektverantwortung'),
      step('Entwicklung', 'SPS-Software oder Anwendungen werden umgesetzt.', 'Passende Bibliotheksbausteine, Code-Standards und Testfälle vorschlagen.', 'Einen Test für unterbrochene Feldbusverbindung sowie eine Prüfliste zur Fehlerbehandlung vorschlagen.', 'Das Team entscheidet die Umsetzung im freigegebenen Rahmen.', 'Software-Team'),
      step('Integration', 'Software und Zielanlage werden gekoppelt.', 'Schnittstellenlisten vergleichen und offene Signale dokumentieren.', 'Im Abgleich fehlt die Rückmeldung „Betriebsbereit“. Als Klärpunkt aufnehmen.', 'Das Team prüft die Signale und stimmt Abweichungen ab.', 'Software-Team und Kunde'),
      step('Fachprüfung', 'Ein Release steht zum Review an.', 'Tests, Abweichungen und betroffene Standards als Review-Unterlage aufbereiten.', 'Erfolgreiche Simulation zeigen und ungeprüften Wiederanlauf markieren.', 'Die zuständige Fachverantwortung prüft und bestätigt das Release.', 'Fachverantwortung Software'),
      step('Auslieferung', 'Die abgenommene Version wird übergeben.', 'Release Notes, Rollback-Hinweise und Kundenkommunikation entwerfen.', 'Versionsstand, bekannte Einschränkungen und Maßnahmen in einer Übergabe bündeln.', 'Projektverantwortung und Kunde bestätigen die Übergabe.', 'Projektverantwortung'),
    ],
  },
  service: {
    name: 'Externe Inbetriebnahme', color: 'cabinet',
    steps: [
      step('Partneranfrage', 'Ein anderes Maschinenbauunternehmen fragt Unterstützung an.', 'Einsatzumfang, Kompetenzen und fehlende Unterlagen zusammenstellen.', 'Schaltplan, Termin und Ansprechpartner am Einsatzort zurückfragen.', 'Vertrieb und Projektverantwortung klären den Auftrag.', 'Projektverantwortung'),
      step('Einsatz klären', 'Der Partner übermittelt Aufgaben und Termine.', 'Einsatzpaket und offene Voraussetzungen entwerfen.', 'Unterlagen, Übergabepunkt und Prüfschritte in eine Checkliste übernehmen.', 'Der Schaltschrankbau bestätigt die Machbarkeit.', 'Schaltschrankbau'),
      step('Angebot', 'Stunden und Aufgaben sind eingegrenzt.', 'Aufwand und Leistungsgrenzen ins Angebot übernehmen.', '16 Einsatzstunden und den vereinbarten Abnahmeschritt aufführen.', 'Projektverantwortung und Vertrieb prüfen die Zusage.', 'Projektverantwortung'),
      step('Auftrag', 'Der Partner beauftragt den Einsatz.', 'Auslastung und verfügbare Kompetenzen abgleichen.', 'Bei geringer eigener Auslastung einen Einsatz für Lina Koch vorschlagen.', 'Projektverantwortung bestätigt die Belegung nach Abstimmung.', 'Projektverantwortung'),
      step('Einsatzplanung', 'Eine passende Woche ist verfügbar.', 'Auslastung und Einsatzfenster auf einen Blick zusammenführen.', 'In einer ruhigen Woche 16 Stunden einplanen, sofern der vereinbarte Rahmen gewahrt bleibt.', 'Die Projektverantwortung entscheidet nach Rücksprache mit Schaltschrankbau und Partner.', 'Projektverantwortung'),
      step('Vorbereitung', 'Die Einsatzwoche ist bestätigt.', 'Werkzeuge, Prüfliste und fehlende Unterlagen zusammenfassen.', 'Eine Checkliste mit der aktuellen Stücklisten- und Schaltplanversion entwerfen.', 'Die eingesetzte Person prüft die Vorbereitung.', 'Schaltschrankbau'),
      step('Inbetriebnahme', 'Der Einsatz startet beim Partner.', 'Messwerte und offene Punkte im Protokoll strukturieren.', 'Eine ausstehende Bestätigung separat aufführen.', 'Das Team führt die Prüfung vor Ort durch.', 'Schaltschrankbau'),
      step('Übergabe', 'Der Partner soll den Einsatz abnehmen.', 'Protokoll, Stundenübersicht und Rückmeldung entwerfen.', '16 Stunden und erledigte Prüfpunkte in einer Übergabe dokumentieren.', 'Partner und Projektverantwortung geben die Übergabe frei.', 'Projektverantwortung'),
    ],
  },
  internal: {
    name: 'Internes Verbesserungsprojekt', color: 'neutral',
    steps: [
      step('Bedarf', 'Im Tagesgeschäft tritt ein wiederkehrendes Problem auf.', 'Beispiele und betroffene Abläufe bündeln.', 'Doppelte Datenerfassung bei Bestellungen als Verbesserungsthema zusammenfassen.', 'Die meldende Person prüft und beschreibt den Bedarf.', 'Mitarbeitende'),
      step('Ziel', 'Das Team benennt das gewünschte Ergebnis.', 'Ein überprüfbares Ziel und betroffene Rollen vorschlagen.', 'Die Bestellfreigabe soll im Ablauf sofort erkennbar sein.', 'Projektverantwortung legt das Ziel fest.', 'Projektverantwortung'),
      step('Planung', 'Aufwand, Zeit und Ressourcen werden geschätzt.', 'Arbeitspakete, Prüfschritte und freie Kapazität vorschlagen.', 'Vorlage erstellen, an einem Auftrag prüfen und Rückmeldungen einholen.', 'Projektverantwortung bestätigt den Plan.', 'Projektverantwortung'),
      step('Interner Auftrag', 'Das Vorhaben erhält einen Auftrag.', 'Eine kurze Auftragsübersicht mit Ziel und Beteiligten erstellen.', 'Verbesserung der Bestellvorlage mit Verantwortlichen und Frist erfassen.', 'Die zuständige Rolle bestätigt Projektauftrag und Budget.', 'Projektverantwortung'),
      step('Umsetzung', 'Das Team bearbeitet die vereinbarten Arbeitspakete.', 'Entwürfe vergleichen und offene Aufgaben benennen.', 'Abweichungen der neuen Vorlage zum bestehenden Ablauf zeigen.', 'Die zuständige Person bearbeitet und dokumentiert ihre Aufgabe.', 'Projektteam'),
      step('Erprobung', 'Der neue Ablauf wird intern angewendet.', 'Rückmeldungen und Fehlerfälle strukturieren.', 'Aus fünf Testfällen zwei wiederkehrende Rückfragen ableiten.', 'Anwendende prüfen, ob der Ablauf im Alltag funktioniert.', 'Projektteam'),
      step('Fachfreigabe', 'Eine Vorlage oder ein Standard ist zur Freigabe bereit.', 'Änderungen, Prüfpunkte und Gültigkeitsbereich zusammenfassen.', 'Aktuelle Fassung und letzte Änderungen zur Prüfung anzeigen.', 'Die Fachverantwortung prüft und gibt die neue Fassung frei.', 'Fachverantwortung'),
      step('Dokumentation', 'Das Projekt übergibt die Lösung in den Alltag.', 'Arbeitsanweisung, Lernpunkte und Übergabedokument entwerfen.', 'Eine Anleitung mit Verantwortlichen und Eskalationsweg vorbereiten.', 'Die Projektverantwortung bestätigt die Übergabe.', 'Projektverantwortung'),
    ],
  },
  purchasing: {
    name: 'Bestellung und Wareneingang', color: 'neutral',
    steps: {
      3: step('Bedarf prüfen', 'Eine freigegebene Stückliste oder Materialanforderung liegt vor.', 'Teilenummern, Mengen, Bestand und fehlende Freigaben zusammenführen.', 'Ein vorhandenes Lagerteil markieren und die erforderliche Bestellmenge reduzieren.', 'Einkauf und Lager prüfen Stückliste und Bestand.', 'Einkauf und Lager'),
      5: step('Bestellung vorbereiten', 'Der Bedarf ist geprüft und ein Lieferant steht fest.', 'Bestellzeilen, Preisvergleich und Lieferanten-E-Mail vorbereiten.', '12 Sensoren aus der Liste übernehmen, Lieferdatum ergänzen und fehlende Preisbestätigung markieren.', 'Der Einkauf prüft und versendet. Mehrkosten werden im gültigen Freigaberahmen entschieden.', 'Einkauf'),
      6: step('Lieferung abgleichen', 'Der Lieferant bestätigt oder Ware trifft ein.', 'Bestellung, Bestätigung und Lieferschein vergleichen und Abweichungen markieren.', 'Zehn statt zwölf Sensoren erkannt. Teilmenge zur Prüfung und Rückfrage vormerken.', 'Das Lager bestätigt Wareneingang. Einkauf klärt Abweichungen.', 'Lager und Einkauf'),
      7: step('Rechnung dokumentieren', 'Eine Rechnung ist eingegangen.', 'Rechnung, Bestellung und Wareneingang zum Abgleich bündeln.', 'Eine abweichende Position zur Prüfung der Buchhaltung kennzeichnen.', 'Die Buchhaltung prüft und bucht die Rechnung.', 'Buchhaltung'),
    },
  },
  communication: {
    name: 'Kunden- und Teamkommunikation', color: 'neutral',
    steps: {
      0: step('Anfrage übergeben', 'Eine neue Anfrage erreicht den Vertrieb.', 'Gesprächsnotizen und offene Fragen übersichtlich formulieren.', 'Kundenwunsch, Terminvorstellung und fehlende Zeichnung festhalten.', 'Der Vertrieb bestätigt die Übergabe ans Projektteam.', 'Vertrieb'),
      4: step('Status mitteilen', 'Ein turnusmäßiges Update ist fällig.', 'Fortschritt, offene Entscheidungen und nächsten Termin aus dem Projekt zusammenfassen.', 'Die Integration läuft. Schnittstellenbestätigung und nächster Prüftermin sind offen.', 'Die zuständige Person prüft und versendet das Update.', 'Projektteam'),
      7: step('Übergabe abstimmen', 'Ein Ergebnis oder eine Anlage steht zur Übergabe bereit.', 'Agenda, Aufgaben und Nachricht für die Abnahme vorbereiten.', 'Ansprechpartner und Restpunkte mit den jeweiligen Fristen aufführen.', 'Die Projektverantwortung bestätigt freigegebene Zusagen und verständigt den Kunden.', 'Projektverantwortung'),
    },
  },
  standards: {
    name: 'Standards, Prüfung und Dokumentation', color: 'mechanical',
    steps: {
      4: step('Standards anwenden', 'Das Team startet eine Konstruktion oder Implementierung.', 'Passende freigegebene Vorlage und Prüfpunkte bereitstellen.', 'Auf den Ingenieurstandard für Schnittstellen und die Checkliste zum Design-Review verweisen.', 'Das Team prüft die Anwendbarkeit und meldet Abweichungen.', 'Projektteam'),
      6: step('Standards und Qualität prüfen', 'Ein Prüfergebnis oder eine neue Fassung liegt vor.', 'Versionen vergleichen und offene Prüfungen sichtbar machen.', 'Die neue Zeichnungsprüfung hebt geänderte Prüfpunkte und fehlende Unterschriften hervor.', 'Die Fachverantwortung prüft. Bei eigener Urheberschaft oder Projektleitung übernimmt die fachliche Vertretung.', 'Fachverantwortung'),
      7: step('Ergebnis dokumentieren', 'Die Arbeit wird abgeschlossen oder übergeben.', 'Dokumentation aus Prüflisten, Entscheidungen und Freigabestand entwerfen.', 'Messprotokoll, freigegebene Version und offene Restpunkte zu einer Übergabe bündeln.', 'Die zuständige Person prüft Quellen und gibt die Dokumentation im Mandat frei.', 'Projektteam und Fachverantwortung'),
    },
  },
};

export function taskStep(task) {
  if (task.process) return [task.process, task.step];
  if (['t4', 't6'].includes(task.id)) return ['purchasing', 5];
  if (['t3', 't7'].includes(task.id)) return ['standards', 6];
  if (task.id === 't5') return ['standards', 7];
  return ['machine', 4];
}
