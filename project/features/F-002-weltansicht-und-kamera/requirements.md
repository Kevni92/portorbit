# F-002 – Weltansicht und Kamera

## Ziel und Spielerperspektive
Als Spieler möchte ich die Welt während des Flugs übersichtlich sehen und meine Bewegung anhand des Sternenfelds erkennen. Vorschlag: bildschirmfüllende Ansicht, Kamera-Follow, Zoom per Mausrad, Parallax-Sternenfeld.

## Kontext, Begriffe und Abhängigkeiten
E-001, [Issue #2](https://github.com/Kevni92/portorbit/issues/2), [Vision](../../vision.md), [Integrationsleitlinie](../../architecture/portorbit-ships.md).
Abhängigkeit: [F-001 (#1)](https://github.com/Kevni92/portorbit/issues/1).
Verbindliche Wiederverwendung: Camera, Starfield, ShipRenderer; PixiJS 8. Keine duplizierende Eigenimplementierung.

## Umfang und Nicht-Ziele
Vorläufige Feature-Abgrenzung; keine freigegebenen Detailanforderungen. Sternsysteme, Schiffsausrüstung, Handel, Kampf und weitere Epics nicht enthalten.

## Offene Fragen und Entscheidungen
PO-Auftrag vom 08.12.2026 zur Übernahme der Testflug-Steuerung: Mausrad für Zoom; [Referenz](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/demo/src/sections/flight.ts). Zoomgrenzen, Faktor und Kamera-Follow werden in F-002 separat fachlich abgestimmt.
Kamera-Zentrierung und Glättung, Zoomumfang, Parallax-Ebenen, Fenstergröße, Eingaben, Sichtbarkeit und Abgrenzung zu F-003.
Regeln, Abläufe, User Stories, nummerierte Given/When/Then-Akzeptanzkriterien und Randfälle werden nach PO-Abstimmung des vorherigen Features erarbeitet.

## Freigabereferenz
OFFEN – BA-Vorschlag, keine Fachfreigabe.
