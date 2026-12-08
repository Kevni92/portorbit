# PortOrbit Ships – Integrationsleitlinie

## Vorgabe und analysierter Stand
PO-Vorgabe vom 08.12.2026: Die bestehende Bibliothek ist für Schiffsdaten, -logik und -darstellung zu nutzen. Keine duplizierenden Systeme. PO-Präzisierung vom 08.12.2026: Für jedes Feature alle im jeweiligen Umfang benötigten, bereits dokumentierten und implementierten Funktionen, Spielregeln, Standardwerte und Darstellungen aus PortOrbit Ships unverändert wiederverwenden. Keine erneute fachliche Auswahl bereits bestehender Bibliotheksregeln und keine parallele Neuimplementierung. Neue oder abweichende Regeln, nachgewiesene Lücken und Widersprüche zwischen Dokumentation und Implementierung mit dem PO klären; Erweiterungen der Bibliothek gemäß Integrationsleitlinie upstream. Die Feature-Reihenfolge und Freigabegates bleiben bestehen; spätere Mechaniken werden nicht vorgezogen. Dieses Dokument ist eine projektweite Abhängigkeitsvorgabe und vorläufige Schnittstellenanalyse, kein freigegebener technischer Feature-Plan.
- Repository: https://github.com/Kevni92/portorbit-ships
- Analysierter Commit: [4a9bc88193ffb544d2ac320190abd7b434436dee](https://github.com/Kevni92/portorbit-ships/commit/4a9bc88193ffb544d2ac320190abd7b434436dee)
- Paket: @starforge/ships 0.1.0, MIT, ESM/TypeScript, PixiJS ^8.6.0 als optionaler Peer.
- Quellen: [README](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/README.md), [API](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/docs/API.md), [Architektur](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/docs/ARCHITECTURE.md), [package.json](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/package.json), Beispiele und src/core sowie src/pixi.
- Push-CI für diesen Commit: success. Demo auf GitHub Pages: failure. Keine eigenen Laufzeittests in PortOrbit durchgeführt. Release-Liste leer; npm-Veröffentlichung nicht verifiziert.

## Zuständigkeiten und Wiederverwendung
| Epic | Bibliothek | PortOrbit ergänzt |
|---|---|---|
| E-001 | ShipGenerator, ShipController (einschließlich Energie- und Treibstoffsimulation), Camera, ShipRenderer, Starfield, EffectsSystem | PixiJS-App, Eingabe, Hauptloop, Welt-Layer, Kamera-Follow, HUD |
| E-002 | ShipTemplate, ShipDefinition, ModuleRegistry, Slotkompatibilität, ShipStats, Energie, Fracht, serializeShip/parseSave | benannte stabile Schiffskataloge aus festen Seeds/Vorlagen, Besitz, Ausrüstungs-UI, Preise/Transaktionen, Spielstand |
| E-003 | Kamera und Koordinatenkonvention | prozedurale Sternsysteme, Planeten/Monde/Stationen, Hintergrundebenen, Orbits |
| E-004 | loadCargo/unloadCargo, cargoChanged, refuel | Andocken, Markt, Warenkatalog, Einheiten/Volumen/Masse, atomare Handelsvorgänge |
| E-005 | setMiningLaser, miningTick, cargo API | Asteroiden, räumliche Zielprüfung, Abbauinventar, Ertrag/Restmenge, Raffinerie |
| E-006 | fireGroup/fireSlot, weaponFired, applyDamage, Schild/Hülle und Effekte | Zielerfassung, Kollisions- und Trefferauflösung, Fraktionen, Munitionsregeln, ggf. fehlende Effekte |
| E-007 | prepareHyperjump, executeJump, cancelHyperjump, Treibstoff, Reichweite | Galaxie, Routen, Systemwechsel, Reisezeitregeln, Fuel Scoop (nicht in Standardregistry festgestellt) |
| E-008 | dieselbe Controller-API für Spieler/NPC | Piloten, KI, Handelsrouten, Besitz und Fernsimulation |
| E-009/E-010 | Schiffs-API bei Bedarf | Stationsbau, Produktionsketten, Erkundung, Roguelike-Regeln |

## Integrationsgrenzen (Vorschlag für Technical Design)
- Core-Import @starforge/ships/core bleibt ohne PixiJS; Schiffscontroller ist maßgebliche Quelle für Position, Module, Hülle, Schild, Energie, Treibstoff und Fracht. Keine duplizierten Ressourcenwerte in UI/Spiel.
- Pixi-Import @starforge/ships/pixi für Views, Kamera, Sternenfeld, Effekte, LOD und Culling. PortOrbit besitzt App, Welt-/UI-Layer und Lebenszyklus. Kamera-Transformation genau einmal anwenden; Weltobjekte synchron im selben Koordinatensystem darstellen. Runtime-Bakes sind aus Geometrie erzeugt, keine externen Sprites.
- Eingaben und NPC-Befehle über öffentliche Controller-Methoden. Stabile eindeutige Schiffs-IDs, gemeinsam genutzte Registry/ComponentLibrary und optional EventBus. Eventhandler nach shipId filtern; beim Entfernen Renderer/Controller/Subscriptions freigeben.
- Einheitensystem der Bibliothek: Meter, Sekunden, Tonnen, kN, MW, MJ; Winkel in Radiant, Bug +x, y nach unten. Spielwaren müssen zur Fracht-API passende Masse/Volumen liefern.
- Simulation: update(dt) nutzt 60 Hz und maximal acht Teilschritte; alternativ step(dt) für eigenen Taktgeber. Genau eine Variante je Schiff und Tick, keine doppelte Bewegung. Hintergrundwirtschaft getrennt takten. Zeitverlust bei großen dt und Offscreen-Simulation explizit testen.
- Wichtige Grenze: EffectsSystem bewegt Projektile je Renderframe und kann über hitResolver Treffer auslösen; für deterministische/headless Kampfsimulation muss PortOrbit authoritative Treffer in seiner Simulation behandeln oder die Bibliothek upstream entsprechend erweitern. Visuelle Resolver dürfen keinen zusätzlichen Schaden auslösen. Keine doppelten Treffer; LOD/Partikelbudget darf Spielwerte nicht beeinflussen.
- ShipController prüft Hyperjump-Reichweite/Fuel/Ladezustand, führt aber keinen Sternsystemwechsel durch. Bergbauereignis liefert keinen Weltabbau/Ertrag. Fuel Scoop, Reisedauer außerhalb der Ladephase und Munitionsverbrauch als echte Gameplay-Anforderungen prüfen; nicht als bereits komplett implementiert annehmen.
- Speichern: stabile Vorlagen-IDs und Seed/aufgelöste Optionen; Instanzzustand über versionierte Bibliotheksserialisierung. PortOrbit speichert zusätzlich Welt, Besitz, Wirtschaft und Systemzuordnung. Generator-/Paketversion bei Migration berücksichtigen.

## Paketbezug und Update-Regel
Exports verweisen auf dist/index.js, dist/core.js, dist/pixi.js und Typdeklarationen. Repo enthält keinen dist-Ordner; package.json hat kein prepare-Skript. Eine direkte Git-npm-Abhängigkeit ohne vorherigen Build kann daher fehlschlagen. Empfehlung: Bibliothek im Quellrepo aus festem Commit bauen (npm ci, npm run build:lib, npm pack), versioniertes Release-/Paketartefakt veröffentlichen und in PortOrbit über festgepinnten Bezug + Lockfile installieren. Alternativ reproduzierbarer Build aus festem Git-Commit in CI; konkrete Methode und PixiJS-Version im ersten Feature-Design festlegen. npm-Paketverfügbarkeit nicht voraussetzen. Keine floating main-Dependency und keine Kopie des Quellcodes in PortOrbit. Änderungen am Framework upstream vornehmen, dann versioniert aktualisieren.

## Erste Integrationsprüfung (noch ausstehend)
Im Technical Design von E-001: Paketbezug aus sauberem Checkout beweisen; Core-Import ohne Browser testen; ein deterministisch generiertes Schiff erstellen, bewegen, rendern, Triebwerksfeedback zeigen, Kamera/Parallax prüfen; zweites Schiff mit separater ID/gleicher Registry testen; Cleanup und Save/Load prüfen. Schlanke risikobasierte Integrationsprüfung gemäß [Projektkonfiguration](../config.md): schnelle Pflichtprüfungen und gezielte Smoke-/Browserprüfungen, keine redundante Wiederholung der Bibliothekstests. Die genannten Prüfpunkte den jeweils relevanten Features zuordnen (insbesondere F-001 bis F-003; Save/Load in E-002), nicht sämtlich als Pflichtumfang jeder CI-Ausführung verstehen. Konkrete Testmatrix und Prüfzeitpunkte im Technical Design festlegen. Keine Feature-Freigabe oder erfolgreiche Integration aus dieser Analyse ableiten.
