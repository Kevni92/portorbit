# Entitäten und Rückverfolgbarkeit

| Entität | ID | Kanonischer Ort |
|---|---|---|
| Projekt | Repository | project/config.md, vision.md |
| Epic | E-001 | project/roadmap.md, optional Epic-Issue |
| Feature | F-001 | ein Feature-Issue + project/features/F-001-slug/ |
| User Story | F-001-US-01 | requirements.md |
| Akzeptanzkriterium | F-001-AC-01 | requirements.md |
| Technical Design | Feature-ID + Git-Revision | technical-design.md |
| Implementation Task | F-001-T-01 | implementation-plan.md + ggf. einzelnes Issue |
| Architekturentscheidung | ADR-001 | project/decisions/ADR-001-slug.md |
| Abnahme | Feature-ID + geprüfter Head-SHA | Issue/PR-Kommentar; optional acceptance.md nach Merge |

Epic enthält Features, Feature enthält Stories und Kriterien, technische Aufgaben referenzieren Kriterien und Design, Tests referenzieren Kriterien, Abnahme referenziert Tests und PR-Head. Abhängigkeiten über Feature-ID und Issue-Link. IDs sind stabil, nicht wiederverwenden; vor Vergabe Roadmap und Issues inkl. geschlossener prüfen. Bei Parallelität ID durch PO/DIS koordinieren. Slugs klein, ASCII, Bindestriche.

## Feature-Issue Pflichtfelder
Feature-ID, Epic, Status, Priorität (P0–P3, P0 höchste), Verantwortliche Rolle, Dokumentpfad, Abhängigkeiten, freigegebene Fachrevision, Planrevision, PR(s), aktuelle Übergabe. Für BLOCKED zusätzlich vorheriger Status und Blocker. Noch nicht vorhandene Referenzen als OFFEN kennzeichnen.

## Fachlicher Umfang für Spiele
Spielerperspektive, Spielregeln und Invarianten, Zustände, Wirtschaft/Zeit/Simulation, NPC-Wissen und Handlungen soweit relevant, UI/UX und Feedback, Fehler-/Randfälle, Balancing-Ziele, explizite Nicht-Ziele. Keine Framework- oder Implementierungsentscheidungen im Fachkonzept.
