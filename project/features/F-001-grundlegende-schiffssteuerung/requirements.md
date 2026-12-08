# F-001 – Grundlegende Schiffssteuerung

## Ziel und Spielerperspektive
Der Spieler kann im Browser mit einem sichtbaren, steuerbaren Raumschiff in einer minimalen 2D-Top-Down-Welt beginnen und die grundlegende Flugsteuerung erproben. Dieser Erstentwurf ist ein BA-Vorschlag zur PO-Abstimmung; keine Fachfreigabe.

## Kontext, Begriffe und Abhängigkeiten
- E-001, [Issue #1](https://github.com/Kevni92/portorbit/issues/1), [Vision](../../vision.md), [Integrationsleitlinie](../../architecture/portorbit-ships.md).
- Verbindliche PO-Vorgabe: PortOrbit Ships (@starforge/ships 0.1.0, analysierter Commit 4a9bc88193ffb544d2ac320190abd7b434436dee) und PixiJS 8. Vorhandene Schiffsgenerierung, Fluglogik und Schiffsrenderer wiederverwenden; keine parallele Nachbildung.
- Keine internen Feature-Abhängigkeiten. Technischer Paketbezug und Integration noch nicht nachgewiesen; erst im Technical Design prüfen.

## Umfang und Nicht-Ziele
- Vorschlag: direkter Einstieg mit einem bereits ausgestatteten Bibliotheksschiff, minimale Weltansicht mit dauerhaft sichtbarem Spielerschiff, Schub und Richtungsänderung. Keine Schiffsauswahl.
- F-002 (#2): ausgearbeitete Kameraführung, Zoom (zu bestätigen), Parallax-Sternenfeld. F-003 (#3): ausgearbeitete Triebwerks-/Bewegungseffekte und HUD (zu bestätigen).
- Nicht-Ziele: Sternsystemobjekte, Docking, Handel, Kampf, Schiffskatalog/Ausrüstung, Spielstände, NPCs, mobile Eingaben ohne PO-Entscheidung.

## Fachliche Regeln und Invarianten
- Ein Spielerschiff; erkennbare Silhouette in Draufsicht, Position und Orientierung entsprechen dem Schiffsverhalten.
- Bibliotheksflugmodell maßgeblich; keine zusätzliche, widersprüchliche Flugphysik.
- Vorschlag: keine hängenbleibenden Steuerbefehle nach Fokusverlust. Kein unbeabsichtigter neuer Schub; verbleibende Bewegung folgt dem gewählten Flugmodell.
- Konkrete Bewegungsregeln, Assistenz, Bremsung, Eingaben, Startzustand und Ressourcenverhalten noch offen.

## Spielerabläufe, UI/UX und Feedback
Vorschlag: Spiel öffnen → Schiff erscheint → Steuerbefehle ausführen → Befehle loslassen → weiterfliegen oder abbremsen abhängig vom gewählten Flugmodell. Minimale Weltansicht soll Steuerung überprüfbar machen; genaue Kameraregeln und Feedback siehe F-002/F-003. Desktop-Tastatur als erster Vorschlag; mobile Unterstützung, alternative Eingaben und Zugänglichkeit noch abzustimmen.

## User Stories (Entwurf)
- F-001-US-01: Als Spieler möchte ich direkt ein sichtbares Schiff erhalten, damit ich mit dem Flug beginnen kann.
- F-001-US-02: Als Spieler möchte ich Schub und Drehung kontrollieren, damit ich mein Schiff gezielt bewegen kann.
- F-001-US-03: Als Spieler möchte ich mich auf die Steuerung verlassen können, damit ein Fokuswechsel keine unbeabsichtigten Steuerbefehle hinterlässt.

## Akzeptanzkriterien (Entwurf; Muss/Soll und Details durch PO zu bestätigen)
| ID | Story | Muss/Soll | Given / When / Then |
|---|---|---|---|
| F-001-AC-01 | F-001-US-01 | Muss | Gegeben ein erfolgreicher Spielstart; wenn die erste Weltansicht angezeigt wird, dann ist genau ein steuerbares Spielerschiff in Draufsicht sichtbar. |
| F-001-AC-02 | F-001-US-02 | Muss | Gegeben ein flugbereites Schiff mit ausreichenden Ressourcen; wenn der Vorwärtsschub betätigt wird, dann ändert sich seine Geschwindigkeit in Bugrichtung entsprechend dem Bibliotheksflugmodell. |
| F-001-AC-03 | F-001-US-02 | Muss | Gegeben ein drehfähiges Schiff; wenn der Spieler links bzw. rechts dreht, dann ändert sich seine Orientierung in die jeweilige Richtung und die sichtbare Silhouette folgt ihr. |
| F-001-AC-04 | F-001-US-03 | Muss | Gegeben ein aktiver Steuerbefehl; wenn die Anwendung den Eingabefokus verliert und zurückerhält, dann bleibt kein alter Steuerbefehl aktiv; die Restbewegung folgt dem gewählten Flugmodell. |
| F-001-AC-05 | F-001-US-02 | Muss | Gegeben ein fliegendes Schiff; wenn der Schubbefehl losgelassen wird, dann endet der manuelle Schub; das weitere Flugverhalten entspricht der noch festzulegenden Assistenzregel. |
| F-001-AC-06 | F-001-US-01 | Muss | Gegeben die freigegebene Integrationsvorgabe; wenn das Feature geprüft wird, dann belegt die technische Evidenz tatsächliche Nutzung von PortOrbit Ships für Schiff, Bewegung und Rendering sowie PixiJS 8, ohne duplizierende Eigenimplementierung. |

## Randfälle und Fehlerzustände
Fokusverlust, gleichzeitige/gegensätzliche Befehle, fehlende Schiffsressourcen, Start-/Ladefehler, Größenänderung des Fensters; Verhalten noch konkretisieren.

## Balancing / Simulation
Keine eigenen Zahlenwerte festgelegt. Bibliothekswerte für Startschiff als Vorschlag; spätere Balance in E-002. Keine Aussage über bereits getestetes Laufzeitverhalten.

## Offene Fragen und Entscheidungen
- Q01 Flugmodell: A) Flugassistent dauerhaft aktiv (Vorschlag für Einstieg); B) inertialer Flug ohne Assistent; C) Spieler kann umschalten. Bibliothek unterstützt Schub, Strafe, Drehung und Flugassistent; siehe [README](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/README.md).
- Q02 Steuerung: Tastaturbelegung, Rückwärtsschub, Seitenschub, Bremsen, gleichzeitige Befehle.
- Q03 Start: Startschiff, Anfangsposition, Ausrichtung, Geschwindigkeit, Ressourcen und direkter Einstieg.
- Q04 Grenzen: minimale Kameraführung, Fehlerzustände, Plattform-/Browserumfang, Eingabefokus und Fenstergröße.
- Q05 Ressourcen: vorhandene Energie-/Treibstoffregeln im ersten Flug aktiv? Verhalten bei leerem Tank/fehlendem Antrieb.
- Q06 messbare Abnahmewerte und konkrete Testfälle nach den PO-Entscheidungen.
- Verbindlich entschieden: PortOrbit Ships und PixiJS wiederverwenden. Alle weiteren Details und die Feature-Zerlegung sind BA-Vorschläge.

## Freigabereferenz
OFFEN. Freigabe durch PO für eine konkrete Git-Revision im Issue/PR-Kommentar; bis dahin keine technische Planung oder Implementierung.
