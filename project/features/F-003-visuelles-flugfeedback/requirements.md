# F-003 – Visuelles Flugfeedback

## Ziel und Spielerperspektive
Als Spieler möchte ich Schub, Bewegung und Flugzustand erkennen. Vorschlag: vorhandene Triebwerksflammen, Bewegungsfeedback, grundlegende Fluginformationen im HUD.

## Kontext, Begriffe und Abhängigkeiten
E-001, [Issue #3](https://github.com/Kevni92/portorbit/issues/3), [Vision](../../vision.md), [Integrationsleitlinie](../../architecture/portorbit-ships.md).
Abhängigkeiten: [F-001 (#1)](https://github.com/Kevni92/portorbit/issues/1), [F-002 (#2)](https://github.com/Kevni92/portorbit/issues/2).
Verbindliche Wiederverwendung: EffectsSystem, ShipController, ShipRenderer; PixiJS 8. Keine duplizierende Eigenimplementierung.

## Umfang und Nicht-Ziele
Vorläufige Feature-Abgrenzung; keine Gesamtfachfreigabe. Verbindliche PO-Entscheidung Q04b: HUD und andere UI-Elemente liegen als Overlay über der vollflächig von PixiJS gerenderten Spielwelt; Ein-/Ausblenden darf die Renderfläche nicht verkleinern. Art der UI-Implementierung bleibt dem Technical Design vorbehalten. Sternsysteme, Schiffsausrüstung, Handel, Kampf und weitere Epics nicht enthalten.

## Offene Fragen und Entscheidungen
Triebwerkszustände, pulsierende Effekte, Staub/Bewegungsfeedback, HUD-Inhalte, Anzeigeeinheiten, Zugänglichkeit; keine neuen Ressourcenwerte neben der Bibliothek.
Regeln, Abläufe, User Stories, nummerierte Given/When/Then-Akzeptanzkriterien und Randfälle werden nach PO-Abstimmung des vorherigen Features erarbeitet.

## Freigabereferenz
OFFEN – BA-Vorschlag, keine Fachfreigabe.
