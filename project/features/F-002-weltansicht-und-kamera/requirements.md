# F-002 – Weltansicht und Kamera

## Ziel und Spielerperspektive
Als Spieler möchte ich die Welt während des Flugs übersichtlich sehen und meine Bewegung anhand des Sternenfelds erkennen. Verbindlich: bildschirmfüllende Weltansicht und Kamera-Follow; Zoom per Mausrad. Vorschlag: Parallax-Sternenfeld.

## Kontext, Begriffe und Abhängigkeiten
E-001, [Issue #2](https://github.com/Kevni92/portorbit/issues/2), [Vision](../../vision.md), [Integrationsleitlinie](../../architecture/portorbit-ships.md).
Abhängigkeit: [F-001 (#1)](https://github.com/Kevni92/portorbit/issues/1).
Verbindliche Wiederverwendung: Camera, Starfield, ShipRenderer; PixiJS 8. Keine duplizierende Eigenimplementierung.

## Umfang und Nicht-Ziele
Vorläufige Feature-Abgrenzung; keine Gesamtfachfreigabe. PO-Entscheidung Q04b vom 08.12.2026: Die PixiJS-gerenderte Spielwelt füllt den gesamten verfügbaren Browser-Viewport randlos aus (auch hinter HUD, Menüs und anderen UI-Fenstern). Die UI liegt als Overlay vor der Spielwelt und reserviert keinen Platz, der die Renderfläche verkleinert. Keine separate, eingebettete Spielansicht. Kein erzwungener Browser-Vollbildmodus; Mindestgröße des unterstützten Viewports 1280 × 720 CSS-Pixel. Die Kamera folgt dem Spielerschiff. Fenstergrößenänderungen ohne Neustart oder Verlust des laufenden Spielzustands. Bei Startfehlern verständliche Fehlermeldung mit Wiederholungsmöglichkeit. PO-Entscheidung Q06b vom 08.12.2026: Ist die Breite kleiner als 1280 oder die Höhe kleiner als 720 CSS-Pixel, erscheint ein verständlicher Hinweis auf die Mindestgröße als UI-Overlay. Die PixiJS-Welt füllt weiterhin den gesamten verfügbaren Viewport; die laufende Simulation wird weder pausiert noch zurückgesetzt. Sobald beide Mindestwerte wieder erreicht sind, verschwindet der Hinweis automatisch; dieselbe Spielinstanz läuft weiter. Die konkrete Gestaltung des Hinweises bleibt offen; volle Bedienbarkeit unter Mindestgröße ist nicht zugesichert. Sternsysteme, Schiffsausrüstung, Handel, Kampf und weitere Epics nicht enthalten.

## Offene Fragen und Entscheidungen
PO-Auftrag vom 08.12.2026 zur Übernahme der Testflug-Steuerung: Mausrad für Zoom; [Referenz](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/demo/src/sections/flight.ts). Zoomgrenzen, Faktor und Details der Kameraführung werden in F-002 separat fachlich abgestimmt.
Kamera-Zentrierung und Glättung, Zoomumfang, Parallax-Ebenen, Eingaben, Sichtbarkeit und Abgrenzung zu F-003.
Regeln, Abläufe, User Stories, nummerierte Given/When/Then-Akzeptanzkriterien und Randfälle werden nach PO-Abstimmung des vorherigen Features erarbeitet.

## Freigabereferenz
OFFEN – BA-Vorschlag, keine Fachfreigabe.
