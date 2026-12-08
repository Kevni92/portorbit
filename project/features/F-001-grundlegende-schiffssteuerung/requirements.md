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
- PO-Entscheidung Q04a vom 08.12.2026: MVP ausschließlich Desktop-Browser; Chrome, Firefox und Edge mit Tastatur/Maus als Zielbrowser des bestätigten Vorschlags. Responsive, den verfügbaren Browser-Viewport ausfüllende Spielansicht. Konkrete Browser-/OS-Versionen im Technical Design festlegen.
- PO-Entscheidung Q04b vom 08.12.2026: Die PixiJS-gerenderte Spielwelt füllt den gesamten verfügbaren Browser-Viewport randlos aus (auch hinter HUD, Menüs und anderen UI-Fenstern). Die UI liegt als Overlay vor der Spielwelt und reserviert keinen Platz, der die Renderfläche verkleinert. Keine separate, eingebettete Spielansicht. Kein erzwungener Browser-Vollbildmodus; Mindestgröße des unterstützten Viewports 1280 × 720 CSS-Pixel. Die Kamera folgt dem Spielerschiff. Fenstergrößenänderungen ohne Neustart oder Verlust des laufenden Spielzustands. Bei Startfehlern verständliche Fehlermeldung mit Wiederholungsmöglichkeit.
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
Spiel öffnen → festgelegte Korvette erscheint → Steuerbefehle ausführen → Befehle loslassen → weiterfliegen oder abbremsen abhängig vom gewählten Flugmodell. Die Weltansicht ist die gesamte Spielfläche; UI als Overlay, ohne Layoutflächen von der Welt abzuziehen. Die Kamera folgt dem Schiff bereits in F-001; ausgearbeitete Kameraregeln und Feedback siehe F-002/F-003. Desktop-Tastatur und Maus gemäß Q02/Q04a; mobile Geräte und Controller nicht im MVP. Zugänglichkeit und Verhalten unterhalb der Mindestgröße noch abzustimmen. Mausrad-Zoom gehört zu F-002; Waffen/Zielen (E-006), Bergbau (E-005) und Hyperraum (E-007) bleiben außerhalb von F-001, ihre Demo-Belegungen sind Referenz, keine Freigabe dieser Mechaniken.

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
| F-001-AC-16 | F-001-US-01 | Muss | Gegeben ein unterstützter Desktop-Browser (Chrome, Firefox oder Edge); wenn ein neues Spiel geöffnet wird, dann füllt die PixiJS-Weltansicht den gesamten verfügbaren Viewport ohne reservierte UI-Flächen, die Korvette ist sichtbar und die vereinbarten Tastatureingaben ermöglichen den Flug. Unterstützter Viewport ab 1280 × 720 CSS-Pixeln; konkrete Prüfversionen im technischen Testplan festlegen. |

| F-001-AC-17 | F-001-US-01 | Muss | Gegeben eine laufende Spielansicht; wenn ein UI-Overlay angezeigt oder geschlossen wird, dann bleibt die Renderfläche in Breite und Höhe gleich dem Viewport; die Spielwelt liegt hinter dem Overlay und wird nicht in eine kleinere Teilfläche verschoben. Gilt für tatsächlich im Feature enthaltene UI; weitere Fenster in ihren jeweiligen Features prüfen. |
| F-001-AC-18 | F-001-US-01 | Muss | Gegeben ein laufendes Spiel; wenn der Viewport zwischen unterstützten Größen geändert wird, dann füllt die Weltansicht die neue Fläche randlos aus, das Schiff bleibt im Kamerabereich und dieselbe Spielinstanz samt Schiffsposition, Bewegung und Ressourcen bleibt ohne Neustart erhalten (normale Simulation darf fortlaufen). |
| F-001-AC-19 | F-001-US-01 | Muss | Gegeben ein steuerbares Schiff; wenn es sich im Raum bewegt, dann folgt die Kamera seiner Position, sodass das Schiff sichtbar bleibt. Detailverhalten der Kamera in F-002. |
| F-001-AC-20 | F-001-US-01 | Muss | Gegeben ein fehlgeschlagener Spielstart; wenn die Initialisierung nicht möglich ist, dann erscheint eine verständliche Fehlermeldung mit Wiederholungsmöglichkeit; wenn die Fehlerursache behoben ist und der Spieler erneut startet, dann erscheint eine reguläre Spielansicht mit genau einem Spielerschiff. |
| F-001-AC-21 | F-001-US-01 | Muss | Gegeben ein normaler Desktop-Browser im Fenstermodus; wenn das Spiel startet, dann kann es ohne Wechsel in einen erzwungenen Browser-Vollbildmodus gespielt werden. |

## Randfälle und Fehlerzustände
Fokusverlust und gleichzeitige/gegensätzliche Befehle sind gemäß Q02 definiert. Startfehler und Fenstergrößenänderung sind in Q04b definiert; Verhalten unterhalb 1280 × 720 CSS-Pixel sowie fehlende Schiffsressourcen bleiben offen.

## Balancing / Simulation
Keine eigenen Zahlenwerte festgelegt. Bibliothekswerte für Startschiff gemäß Q03; spätere Balance in E-002. Keine Aussage über bereits getestetes Laufzeitverhalten.

## Offene Fragen und Entscheidungen
- Q01 Flugmodell: ENTSCHIEDEN – unverändertes Bibliotheksflugmodell, Assistent initial an und umschaltbar.
- Q02 Steuerung: ENTSCHIEDEN – Testflug-Belegung und Eingabeverhalten für Flugfunktionen gemäß PO-Auftrag vom 08.12.2026. Mausrad-Zoom in F-002; übrige Demo-Funktionen später.
- Q03 Start: ENTSCHIEDEN – vorläufige Standardkorvette des Testflugs (katalog-corvette-a, M), Start im Stillstand bei (0, 0), Bug oben, Standardausstattung, volle Ressourcen, direkter Einstieg ohne Schiffsauswahl. PO-Bestätigung im Chat am 08.12.2026.
- Q04a Zielplattform: ENTSCHIEDEN – MVP ausschließlich Desktop-Browser; Chrome, Firefox, Edge, responsive bildschirmfüllende Spielansicht, Tastatur/Maus. Keine Smartphones, Tablets oder Controller. PO-Bestätigung im Chat am 08.12.2026.
- Q04b Grenzen: ENTSCHIEDEN – vollflächiger PixiJS-Renderer im Browser-Viewport mit UI-Overlay, Mindestgröße 1280 × 720, Kamera-Follow, Resize ohne Neustart/Zustandsverlust, verständliche Startfehler mit Retry, kein erzwungener Vollbildmodus. PO-Bestätigung im Chat am 08.12.2026. Detailkamera F-002; Verhalten unter Mindestgröße und UI-Technik sind nicht vorgegeben.
- Q05 Ressourcen: vorhandene Energie-/Treibstoffregeln im ersten Flug aktiv? Verhalten bei leerem Tank/fehlendem Antrieb.
- Q06 messbare Abnahmewerte und konkrete Testfälle nach den PO-Entscheidungen.
- Verbindlich entschieden: PortOrbit Ships und PixiJS wiederverwenden. Q01–Q04b sind ebenfalls entschieden. Weitere Details und die Feature-Zerlegung bleiben BA-Vorschläge.

## Freigabereferenz
OFFEN für Gesamtfeature. PO-Teilentscheidungen Q01–Q04b dokumentiert; Freigabe durch PO für eine konkrete Git-Revision im Issue/PR-Kommentar; bis dahin keine technische Planung oder Implementierung.
