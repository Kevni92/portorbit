# Workflow und Statusmodell

Kanonischer Status steht genau einmal im Feature-Issue unter `Status: ...`. Labels sind optional abgeleitete Ansichten, kein zweiter Status. Statusänderung: aktuellen Issue-Inhalt erneut lesen, nur betroffene Felder aktualisieren, anschließend verifizieren; GitHub Issues bieten dabei keine atomare Compare-and-Swap-Garantie. Bei paralleler Arbeit koordinieren und bei Konflikt stoppen. Rollen sind logische Zuständigkeiten, keine GitHub-Konten.

| Status | Zuständig | Gate zum nächsten Status |
|---|---|---|
| BACKLOG | BA/PO | Umfang und Feature-ID festgelegt |
| REQUIREMENTS | BA | Fachkonzept, Stories, Kriterien; explizite PO-Freigabe |
| READY_FOR_DESIGN | ARC | Freigegebene Fachrevision gelesen |
| TECHNICAL_DESIGN | ARC | Design, Plan, Testmatrix, Risiken und Abhängigkeiten dokumentiert und technisch geprüft |
| READY_FOR_IMPLEMENTATION | DEV | Planrevision fixiert, offene blockierende Fragen = 0 |
| IMPLEMENTATION | DEV | Code, Tests, PR und Evidenz vorhanden |
| TECHNICAL_REVIEW | TR | CI grün (sofern erforderlich), Review ohne Blocker, Head-SHA dokumentiert |
| ACCEPTANCE | AR | Alle Muss-Kriterien mit Evidenz bestanden, Fachfreigabe an Head gebunden |
| READY_TO_MERGE | DIS/AR | Beide Freigaben aktuell, kein Konflikt, Checks erfolgreich, Merge autorisiert |
| DONE | DIS | Merge tatsächlich erfolgt und Feature-Issue geschlossen |
| BLOCKED | bisherige Rolle | Blocker, vorheriger Status, Verantwortlicher und nächster Schritt dokumentiert |

## Rücksprünge
- Fachliche Unklarheit/Änderung → REQUIREMENTS; PO neu freigeben, technische Planung revalidieren.
- Technischer Plan fehlerhaft → TECHNICAL_DESIGN.
- Technische/fachliche Umsetzung fehlerhaft → IMPLEMENTATION mit konkreten Findings.
- Jeder Code- oder relevante Dokumentänderungscommit am PR-Head macht vorherige Reviews für diesen Head ungültig. Wieder bei TECHNICAL_REVIEW beginnen; AR prüft neue Revision. Freigabebelege nicht durch einen nachträglichen Commit im selben PR invalidieren: in Issue/PR-Kommentar speichern, später als Audit-Dokument separat archivieren.
- Abbruch/Zurückstellung: PO entscheidet, Status BACKLOG oder Issue mit nachvollziehbarem Grund schließen (nicht DONE).

## Übergabeprotokoll
In Issue/PR-Kommentar: Rolle, Datum, Feature-ID, vorheriger/neuer Status, Referenzen auf Dokumente (Commit-SHA), PR/Head-SHA, Checks und Nachweise, Blocker, nächster konkreter Auftrag. Bei Phasenwechsel erst Artefakte speichern, dann Status wechseln. Freigabe durch PO nur bei expliziter Zustimmung zum referenzierten Stand; keine Zustimmung aus Schweigen ableiten.

### Nutzerübergabe
Bei Abschluss jedes Auftrags oder jeder beauftragten Phase (auch bei Teilergebnis, Blocker oder notwendiger Nutzerentscheidung) muss die Abschlussantwort an den Nutzer den konkreten nächsten Schritt nennen: was zu tun ist, durch wen bzw. in welcher Rolle und gegebenenfalls in welcher Umgebung. Wenn der nächste Schritt sinnvoll durch einen weiteren Agentenauftrag ausgelöst wird, liefere unmittelbar einen vollständig kopierbaren, eigenständig verständlichen Startprompt mit Zielrepo, Rolle, Feature-/Issue-Referenz, maßgeblichen unveränderlichen Revisionen bzw. PR-Head, Auftragsumfang, Grenzen und erwarteter Übergabe, soweit anwendbar. Bei ausstehender Nutzerentscheidung oder Freigabe nenne stattdessen die konkret erforderliche Entscheidung und ihren Bezug; wenn kein weiterer Schritt erforderlich ist, sage das ausdrücklich. Kein automatischer Start weiterer Phasen ohne Auftrag und keine Umgehung von Freigabegates. Eine alleinige Ablage im GitHub-Kommentar genügt nicht.

## Branch- und Merge-Regeln
- Fach- und Technikdokumente über kleine Dokumentations-PRs oder autorisierten Commit auf Standardbranch dauerhaft verfügbar machen; Freigabe referenziert unveränderliche Revisionen.
- Implementierung in `feature/F-000-kurzname` (tatsächliche ID verwenden), ein Feature pro PR soweit sinnvoll. Teilaufgaben in separaten PRs nur wenn Integration/Abnahme klar abgesichert sind; nicht vor Feature-Abnahme in Standardbranch mergen, außer explizit freigegebene separat abnehmbare Teilfeatures.
- PR verlinkt Feature-Issue ohne Auto-Close vor Abschluss. Nach Merge Issue explizit auf DONE setzen und schließen.
- Prüfe unmittelbar vor Merge aktuellen Head und Base, CI, technische und fachliche Freigabe, offenen Findings und Autorisierung. Falls Prüfstand veraltet: erneut prüfen. Nutze expected-head-SHA, sofern verfügbar.
- Wenn beide Agenten dieselbe GitHub-Identität haben und GitHub Selbst-Approval verbietet: getrennte Rollenprüfung in PR-Kommentar plus Head-SHA dokumentieren; tatsächlichen erforderlichen menschlichen/GitHub-Review nicht umgehen. Ohne erfüllte Branchregeln kein Merge.
- Fehlt CI/Testumgebung: als Blocker ausweisen, keine implizite Freigabe; PO kann konkrete alternative Evidenz ausdrücklich akzeptieren, sofern Branchregeln eingehalten werden.

## Parallelisierung
DIS wählt nur priorisierte, abhängigkeitserfüllte und freigegebene Arbeit. Pro Feature eine aktive schreibende Rolle; Claim als Issue-Kommentar mit Rolle, Sessionkennung und Umfang. Vor Beginn erneut prüfen. Bei bestehendem Claim nicht konkurrierend schreiben; veralteten Claim nur nach Abstimmung übernehmen. Unabhängige Features können parallel bearbeitet werden. Keine automatische Überwachung ohne explizite Anforderung und geeignete Werkzeuge.

## Definition of Done
Fachfreigabe, technischer Plan, erfüllte Muss-Kriterien, notwendige Tests, technische Prüfung, fachliche Abnahme, Merge und korrekter Issue-Status. Dokumentation und bekannte Einschränkungen aktuell; keine offenen Blocker. 
