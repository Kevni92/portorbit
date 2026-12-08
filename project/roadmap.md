# Roadmap
Die Roadmap beschreibt vorgeschlagene Produktprioritäten und Epics; aktueller Feature-Status steht ausschließlich in GitHub Issues. Reihenfolge ist ein Diskussionsvorschlag, noch nicht als Feature-Freigabe zu verstehen.

| Epic-ID | Titel | Ziel | Priorität | Feature-IDs / Issue-Links |
|---|---|---|---|---|
| E-001 | Flug und Weltansicht | PortOrbit Ships als erste Abhängigkeit integrieren; ShipController, ShipRenderer, Camera, Starfield und Triebwerksfeedback nutzen | P0 | [F-001 Schiffssteuerung](https://github.com/Kevni92/portorbit/issues/1), [F-002 Weltansicht und Kamera](https://github.com/Kevni92/portorbit/issues/2), [F-003 Visuelles Flugfeedback](https://github.com/Kevni92/portorbit/issues/3) |
| E-002 | Schiffssystem | Vorhandene Generator-/Template-, Registry-, Controller- und Serialisierungs-API anbinden; Schiffskatalog und Ausrüstungs-UI ergänzen | P0 | OFFEN |
| E-003 | Sternensystem | Deterministische Welt mit Stern, Planeten, Monden, Stationen | P0 | OFFEN |
| E-004 | Stationen und Handel | Andocken, Warenbestände, Markt, Handelsroute und Produktion/Verbrauch; Fracht-API des Controllers nutzen | P0 | OFFEN |
| E-005 | Bergbau und Raffinerie | Asteroiden und Ertrag ergänzen; Bergbauereignisse und Fracht-API verwenden | P1 | OFFEN |
| E-006 | Kampf | Vorhandene Waffen, Schaden und Effekte verwenden; Zielerfassung, Trefferauflösung und Spielregeln ergänzen | P1 | OFFEN |
| E-007 | Galaxie und Hyperraum | Sternenkarte und Systemwechsel ergänzen; vorhandene Hyperjump- und Treibstoff-API nutzen; Fuel Scoop ergänzen | P1 | OFFEN |
| E-008 | Flotte und Logistik | NPC-Piloten und Handelsrouten über dieselben ShipController wie Spielerschiffe | P2 | OFFEN |
| E-009 | Stationsbau | Eigene Stationen, Module und Produktionsketten | P2 | OFFEN |
| E-010 | Erkundung und Roguelike | Erkundungsdaten, Ereignisse und noch zu definierende Verlustregeln | P3 | OFFEN |

Erste vertikale Spielschleife: Schiff steuern, zwei Stationen erreichen, Ware einkaufen, transportieren und verkaufen. UI/UX als Querschnitt je Epic; eigener Fachentwurf vor Umsetzung. Nächster vorgeschlagener Auftrag: BA stimmt F-001 (steuerbares Bibliotheksschiff in Weltansicht) mit dem PO ab. Feature-Zerlegung, Reihenfolge und Details sind BA-Vorschläge, nicht fachlich freigegeben. Architect prüft anschließend Paketbezug, Simulations-/Rendergrenzen und Smoke-Test anhand der [Integrationsleitlinie](architecture/portorbit-ships.md). Die Wiederverwendung ist PO-Vorgabe, kein separat freigegebenes Feature oder abgeschlossener Integrationsstatus.
