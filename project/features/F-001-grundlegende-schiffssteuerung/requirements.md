# F-001 – Grundlegende Schiffssteuerung

## Ziel und Spielerperspektive
Der Spieler kann im Desktop-Browser mit einem sichtbaren, steuerbaren Raumschiff in einer minimalen 2D-Top-Down-Welt beginnen und die grundlegende Flugsteuerung erproben. Dieser Erstentwurf ist ein BA-Vorschlag zur PO-Abstimmung; keine Fachfreigabe.

## Kontext, Begriffe und Abhängigkeiten
- E-001, [Issue #1](https://github.com/Kevni92/portorbit/issues/1), [Vision](../../vision.md), [Integrationsleitlinie](../../architecture/portorbit-ships.md).
- Verbindliche PO-Vorgabe: PortOrbit Ships (@starforge/ships 0.1.0, analysierter Commit 4a9bc88193ffb544d2ac320190abd7b434436dee) und PixiJS 8. Vorhandene Schiffsgenerierung, Fluglogik und Schiffsrenderer wiederverwenden; keine parallele Nachbildung.
- Keine internen Feature-Abhängigkeiten. Technischer Paketbezug und Integration noch nicht nachgewiesen; erst im Technical Design prüfen.

## Umfang und Nicht-Ziele
- Direkter Einstieg mit der vorläufigen Korvette aus dem Testflug, minimale Weltansicht mit dauerhaft sichtbarem Spielerschiff, vollständige Flugsteuerung gemäß Testflug (Schub, Drehung, Seitenschub, Bremsung, Flugassistent). Keine Schiffsauswahl.
- F-002 (#2): ausgearbeitete Kameraführung, Mausrad-Zoom gemäß Testflug (Detailregeln in F-002), Parallax-Sternenfeld. F-003 (#3): ausgearbeitete Triebwerks-/Bewegungseffekte und HUD (zu bestätigen).
- Nicht-Ziele: Sternsystemobjekte, Docking, Handel, Kampf, Schiffskatalog/Ausrüstung, Spielstände, NPCs, Smartphone-/Tablet-Unterstützung, Touch- und Controller-Steuerung im MVP.

## Fachliche Regeln und Invarianten
- PO-Entscheidung Q04a vom 08.12.2026: MVP ausschließlich Desktop-Browser; Chrome, Firefox und Edge mit Tastatur/Maus als Zielbrowser des bestätigten Vorschlags. Responsive, den verfügbaren Browser-Viewport ausfüllende Spielansicht. Konkrete Browser-/OS-Versionen, Mindestauflösung sowie Details für Fenstergrößenänderung und Startfehler noch abzustimmen bzw. im Technical Design festzulegen. Kein erzwungener Browser-Vollbildmodus festgelegt.
- PO-Entscheidung Q03 vom 08.12.2026: Bei jedem neuen Spiel direkter Einstieg ohne Schiffsauswahl mit genau der Standardkorvette des Bibliotheks-Testflugs. Festes reproduzierbares Schiffsrezept: Rolle corvette, Größenklasse M, Seed katalog-corvette-a, Standardausstattung und übrige Generator-Standardoptionen der fixierten Bibliotheksrevision. Quellen: [Testflug](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/demo/src/sections/flight.ts), [Katalog](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/demo/src/context.ts), [Rollen](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/core/model/roles.ts), [Generator](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/core/generator/ShipGenerator.ts).
- Startzustand: Position (0, 0), Bug nach oben, lineare und angulare Geschwindigkeit null, Flugassistent aktiv, Standardmodule installiert, Hülle, Schild (falls vorhanden), Energie und Tank auf den jeweiligen Maximalwerten, leerer Laderaum gemäß Bibliotheksinitialisierung. Keine eigenen Balancewerte. „Vollständig ausgestattet“ bezeichnet die Standardausstattung, nicht zwingend jeden Slot belegt. [ShipController](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/core/controller/ShipController.ts).
- Ein Spielerschiff; erkennbare Silhouette in Draufsicht, Position und Orientierung entsprechen dem Schiffsverhalten.
- Bibliotheksflugmodell maßgeblich; keine zusätzliche, widersprüchliche Flugphysik.
- Verbindliche PO-Entscheidung Q01/Q02 vom 08.12.2026: Flugsteuerung und Flugmodell des PortOrbit-Ships-Testflugs übernehmen, ohne abweichende Flugphysik.
- Vorwärts W/↑, rückwärts S/↓, links drehen A/←, rechts drehen D/→, seitlich links Q, seitlich rechts E, aktiv bremsen X (halten), Flugassistent F (einmal pro Tastendruck umschalten; keine Wiederholung beim Halten).
- Flugassistent beim Start aktiv. Ohne manuelle Eingabe dämpft er die Geschwindigkeit auf der jeweiligen unbetätigten Schiffsachse sowie die Rotation ohne Drehbefehl. Ohne Assistent bleiben lineare und angulare Bewegung ohne entsprechende Steuerbefehle erhalten, innerhalb der Bibliotheksgrenzen. Drehung ändert nicht automatisch den linearen Geschwindigkeitsvektor.
- X hat Vorrang vor Längs-/Seitenschub und aktiviert auch ohne Flugassistent die Rotationsdämpfung, sofern kein Drehbefehl anliegt. Die Bremskraft ist durch die verfügbaren Antriebe begrenzt; kein sofortiger Stillstand. Manuelles Drehen bleibt möglich.
- Gegenläufige Tasten je Achse neutralisieren sich; Alternativtasten derselben Richtung erhöhen den Befehl nicht. Unterschiedliche Achsen sind gleichzeitig steuerbar.
- Fokusverlust setzt gehaltene Tasten zurück; keine alten Steuerbefehle nach Rückkehr. Pfeiltasten scrollen während aktiver Spielsteuerung nicht. Eingabefelder übernehmen ihre normalen Tastaturfunktionen; der Testflug ignoriert neue Tastendrücke in Eingabefeldern.
- Antriebskraft, Masse, Modulzustand, Ressourcen und Geschwindigkeitsbegrenzung folgen dem vorhandenen Bibliotheksflugmodell. Ob der erste Spielabschnitt normale Ressourcenverbräuche ohne Auftankmöglichkeit erhalten soll, bleibt Q05.
- Quellen: [Testflug](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/demo/src/sections/flight.ts), [Eingabe/Fokus](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/demo/src/main.ts), [ShipController](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/core/controller/ShipController.ts), [MovementSystem](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/core/systems/MovementSystem.ts).

## Spielerabläufe, UI/UX und Feedback
Spiel öffnen → festgelegte Korvette erscheint → Steuerbefehle ausführen → Befehle loslassen → weiterfliegen oder abbremsen abhängig vom gewählten Flugmodell. Minimale Weltansicht soll Steuerung überprüfbar machen; genaue Kameraregeln und Feedback siehe F-002/F-003. Desktop-Tastatur und Maus gemäß Q02/Q04a; mobile Geräte und Controller nicht im MVP. Zugänglichkeit und konkrete Fenstergrößen noch abzustimmen. Mausrad-Zoom gehört zu F-002; Waffen/Zielen (E-006), Bergbau (E-005) und Hyperraum (E-007) bleiben außerhalb von F-001, ihre Demo-Belegungen sind Referenz, keine Freigabe dieser Mechaniken.

## User Stories (Entwurf)
- F-001-US-01: Als Spieler möchte ich direkt ein sichtbares Schiff erhalten, damit ich mit dem Flug beginnen kann.
- F-001-US-02: Als Spieler möchte ich Schub, Drehung, Seitenschub, Bremsung und Flugassistent kontrollieren, damit ich mein Schiff gezielt bewegen kann.
- F-001-US-03: Als Spieler möchte ich mich auf die Steuerung verlassen können, damit ein Fokuswechsel keine unbeabsichtigten Steuerbefehle hinterlässt.

## Akzeptanzkriterien (Entwurf; Muss/Soll und Details durch PO zu bestätigen)
| ID | Story | Muss/Soll | Given / When / Then |
|---|---|---|---|
| F-001-AC-01 | F-001-US-01 | Muss | Gegeben ein erfolgreicher Spielstart; wenn die erste Weltansicht angezeigt wird, dann ist genau die festgelegte steuerbare Korvette in Draufsicht sichtbar, ohne vorherige Schiffsauswahl. |
| F-001-AC-02 | F-001-US-02 | Muss | Gegeben ein flugbereites Schiff mit ausreichenden Ressourcen; wenn W oder ↑ einzeln aus dem Stillstand gehalten wird, dann nimmt die Geschwindigkeit in Bugrichtung zu; beide Alternativtasten bewirken denselben Schub. |
| F-001-AC-03 | F-001-US-02 | Muss | Gegeben ein drehfähiges Schiff; wenn A/← bzw. D/→ aus dem Stillstand der Rotation gehalten wird, dann dreht das Schiff in die jeweilige Richtung und die sichtbare Silhouette folgt ihr. |
| F-001-AC-04 | F-001-US-03 | Muss | Gegeben ein aktiver Steuerbefehl; wenn die Anwendung den Eingabefokus verliert und zurückerhält, dann bleibt kein alter Steuerbefehl aktiv; die Restbewegung folgt dem gewählten Flugmodell. |
| F-001-AC-05 | F-001-US-02 | Muss | Gegeben ein fliegendes Schiff; wenn der Schubbefehl losgelassen wird, dann endet der manuelle Schubbefehl; mit aktivem Assistenten wird die Geschwindigkeit auf der unbetätigten Achse gedämpft, ohne Assistenten bleibt sie bei fehlenden weiteren Befehlen innerhalb der Bibliotheksgrenzen erhalten. |
| F-001-AC-06 | F-001-US-01 | Muss | Gegeben die freigegebene Integrationsvorgabe; wenn das Feature geprüft wird, dann belegt die technische Evidenz tatsächliche Nutzung von PortOrbit Ships für Schiff, Bewegung und Rendering sowie PixiJS 8, ohne duplizierende Eigenimplementierung. |
| F-001-AC-07 | F-001-US-02 | Muss | Gegeben ein ruhendes, manövrierfähiges Schiff; wenn S oder ↓ gehalten wird, dann nimmt die Geschwindigkeit entgegen der Bugrichtung zu; bei Q bzw. E steigt sie quer zum Bug nach links bzw. rechts. |
| F-001-AC-08 | F-001-US-02 | Muss | Gegeben ein neu gestartetes Schiff; wenn F gedrückt und gehalten wird, dann wechselt der initial aktive Assistent genau einmal auf aus; nach Loslassen und erneutem Drücken wechselt er auf an. |
| F-001-AC-09 | F-001-US-02 | Muss | Gegeben ein Schiff mit nichtnull linearer und angularer Geschwindigkeit unter der Geschwindigkeitsgrenze, ausreichenden Manövriertriebwerken und ohne weitere Befehle; wenn ein gleich langer Flugabschnitt mit aktivem bzw. deaktiviertem Assistenten vergeht, dann sinken mit Assistent die Beträge der Drift und Rotation, ohne Assistent bleiben die Geschwindigkeiten erhalten (innerhalb numerischer Toleranz). |
| F-001-AC-10 | F-001-US-02 | Muss | Gegeben ein bewegtes, bremsfähiges Schiff in jedem Assistenzmodus; wenn X gehalten wird, auch bei gleichzeitigem W oder Q, dann verringert sich der Betrag der linearen Geschwindigkeit statt weiter manuell zu beschleunigen; bei fehlendem Drehbefehl wird auch die Rotation gedämpft. Nach Loslassen gilt wieder die normale Assistenzregel. |
| F-001-AC-11 | F-001-US-02 | Muss | Gegeben ein ruhendes Schiff; wenn W+S, A+D oder Q+E jeweils gleichzeitig gehalten werden, dann erzeugt die jeweilige Achse keinen manuellen Befehl. W+↑ erzeugt denselben Befehl wie W allein; W+D erlaubt Schub und Drehung zugleich. |
| F-001-AC-12 | F-001-US-03 | Muss | Gegeben die aktive Spielansicht ohne fokussiertes Eingabefeld; wenn Pfeiltasten zum Fliegen verwendet werden, dann scrollt der Browser nicht. Wenn ein Texteingabefeld fokussiert ist und eine neue Flugtaste gedrückt wird, dann entsteht daraus kein neuer Flugsteuerbefehl. |
| F-001-AC-13 | F-001-US-01 | Muss | Gegeben ein neues Spiel; wenn die erste Weltansicht ohne Steuerbefehl erscheint, dann befindet sich die Korvette bei (0, 0), der Bug zeigt nach oben, lineare und angulare Geschwindigkeit sind null, der Assistent ist aktiv. |
| F-001-AC-14 | F-001-US-01 | Muss | Gegeben ein neues Spiel; wenn der initiale Schiffszustand geprüft wird, dann entsprechen installierte Module der Standardausstattung des festen Schiffsrezepts und Hülle, Schild, Energie und Treibstoff ihren jeweiligen Maximalwerten (nicht vorhandene Kapazitäten null); Laderaum leer. |
| F-001-AC-15 | F-001-US-01 | Muss | Gegeben zwei unabhängige neue Spiele mit derselben festgelegten Bibliotheksrevision; wenn ihre Startschiffe verglichen werden, dann stimmen Schiffsdefinition, Geometrie, Farbpalette und Standardausstattung überein. |

| F-001-AC-16 | F-001-US-01 | Muss | Gegeben ein unterstützter Desktop-Browser (Chrome, Firefox oder Edge); wenn ein neues Spiel geöffnet wird, dann füllt die Spielansicht den verfügbaren Browser-Viewport, die Korvette ist sichtbar und die vereinbarten Tastatureingaben ermöglichen den Flug. Die konkreten Prüfversionen und Fenstergrößen sind vor Fachfreigabe bzw. im technischen Testplan festzulegen. |

## Randfälle und Fehlerzustände
Fokusverlust und gleichzeitige/gegensätzliche Befehle sind gemäß Q02 definiert. Fehlende Schiffsressourcen, Start-/Ladefehler und Größenänderung des Fensters bleiben zu konkretisieren.

## Balancing / Simulation
Keine eigenen Zahlenwerte festgelegt. Bibliothekswerte für Startschiff gemäß Q03; spätere Balance in E-002. Keine Aussage über bereits getestetes Laufzeitverhalten.

## Offene Fragen und Entscheidungen
- Q01 Flugmodell: ENTSCHIEDEN – unverändertes Bibliotheksflugmodell, Assistent initial an und umschaltbar.
- Q02 Steuerung: ENTSCHIEDEN – Testflug-Belegung und Eingabeverhalten für Flugfunktionen gemäß PO-Auftrag vom 08.12.2026. Mausrad-Zoom in F-002; übrige Demo-Funktionen später.
- Q03 Start: ENTSCHIEDEN – vorläufige Standardkorvette des Testflugs (katalog-corvette-a, M), Start im Stillstand bei (0, 0), Bug oben, Standardausstattung, volle Ressourcen, direkter Einstieg ohne Schiffsauswahl. PO-Bestätigung im Chat am 08.12.2026.
- Q04a Zielplattform: ENTSCHIEDEN – MVP ausschließlich Desktop-Browser; Chrome, Firefox, Edge, responsive bildschirmfüllende Spielansicht, Tastatur/Maus. Keine Smartphones, Tablets oder Controller. PO-Bestätigung im Chat am 08.12.2026.
- Q04b Grenzen: minimale Kameraführung, Start-/Ladefehler, Fenstergrößenänderung und konkrete Mindestauflösung noch offen. Eingabefokus ist in Q02 definiert.
- Q05 Ressourcen: vorhandene Energie-/Treibstoffregeln im ersten Flug aktiv? Verhalten bei leerem Tank/fehlendem Antrieb.
- Q06 messbare Abnahmewerte und konkrete Testfälle nach den PO-Entscheidungen.
- Verbindlich entschieden: PortOrbit Ships und PixiJS wiederverwenden. Q01–Q03 und Q04a sind ebenfalls entschieden. Weitere Details und die Feature-Zerlegung bleiben BA-Vorschläge.

## Freigabereferenz
OFFEN für Gesamtfeature. PO-Teilentscheidungen Q01–Q03 und Q04a dokumentiert; Freigabe durch PO für eine konkrete Git-Revision im Issue/PR-Kommentar; bis dahin keine technische Planung oder Implementierung.
