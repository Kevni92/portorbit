# F-002 – Implementierungsplan

Fachrevision: **cf0d7c0a35f72fb32eda539f04afdf6e524e413f**, requirements-Blob b8be7fb650f08aaf4c23a26753ac67f7c88e566b; [PO-Gesamtfreigabe](https://github.com/Kevni92/portorbit/issues/2#issuecomment-7547826856).
Designrevision: **derselbe Commit wie dieser Plan**, über [technical-design.md](technical-design.md) eindeutig; konkrete Commit-SHA wird im Feature-Issue und Dokumentations-PR fixiert.
Analyse-/Codebasis: main **2df595662260d23b6cfd3de3053e50a5255788ac**; F-001 DONE; PR #8/#9 manuell integriert.
Ships-Quelle: **4a9bc88193ffb544d2ac320190abd7b434436dee**, Paket 0.1.0, PixiJS 8.23.0. Vorhandene Toolchain/Lockfiles unverändert.
Autor: Architect / ARC-F002-20261209-01, 09.12.2026.
Kanonischer Status ausschließlich [Issue #2](https://github.com/Kevni92/portorbit/issues/2). Dies ist ein ausführbarer Plan, keine Implementierungs- oder Testevidenz.

## Reihenfolge und Abhängigkeiten

T-01 → T-02 → T-03 → T-04 → T-05 → T-06. Alle Aufgaben gehören zu einem Feature-PR. Kein autonomer Start von F-003 oder späteren Phasen. Der Developer beginnt erst mit eigenem Rollenauftrag und dem Übergabegate aus Issue #2.

Implementierungsbranch **feature/F-002-weltansicht-und-kamera** auf der fixierten Planrevision anlegen. Der offene Dokumentations-PR muss dazu nicht durch einen Agenten gemergt werden. Der PO kann ihn separat manuell integrieren; wie bei F-001 darf der Featurebranch die beiden Planunterlagen enthalten, solange der Dokumentations-PR noch offen ist. Vor Implementierung main gegen Planbasis vergleichen und relevante Deltas technisch revalidieren. Keine bestehende offene Brancharbeit überschreiben oder force-pushen.

### F-002-T-01 – Paket-/Darstellungsvertrag und Testzugang absichern

- Ziel: tatsächliche öffentliche APIs und Q07-Körpergeometrie am gepinnten Paket belegen, bevor der View umgebaut wird.
- AC: F-002-AC-05, F-002-AC-08, F-002-AC-10, F-002-AC-11.
- Bestehend: dependencies/ships.lock.json, scripts/prepare-ships.mjs, package.json, package-lock.json, src/game/createPlayer.ts, tests/integration/package-contract.test.ts, vite.config.ts.
- Neu: tests/fixtures/world-view.html, tests/fixtures/world-view.ts; bei Bedarf neue gezielte Vertragsfälle innerhalb vorhandener Testdateien.
- Abhängigkeit: freigegebene Fachrevision und fixierter Design-/Plancommit; F-001 auf main.
- Schritte:
  1. AGENTS, Workflow, Developerprofil und Implementierungs-/Handoff-Anleitungen lesen; Issue/Claims prüfen, DEV-Claim setzen und Phasenwechsel gemäß Workflow.
  2. Bestehendes npm run setup verwenden, Ships-Quellcommit und Archivhash gegen Lock prüfen, keine neue Libraryrevision auswählen. Vorhandene Build-/Testskripte nutzen.
  3. Im Testfixture echte Camera, ShipRenderer, Starfield und Korvette erzeugen; öffentlicher ShipView.parts-/Graphics-Kontext und Icon-LOD identifizierbar, keine privaten Felder/Childindex-Annahmen. Die Bake-Quellgeometrie zum realen Bakezustand prüfen. Opak gefüllten Ursprung der Korvette und Verhalten an 10/160 px nachweisen.
  4. Fixture mit echten WorldView/GameSession verbinden; steuerbarer Ticker und readonly Aufnahmen von Kamera, Session/Controlleridentität, State, ShipView-LOD, Starfield-Layer und ausgegebenen Frames ausschließlich im Testeinstieg. Keine Produktions-Debug-Globals/Backdoors.
- Test/DoD: Paketpin-/Importreview R, gezielte Contractprobe, Nachweis des Geometrievertrags. Scheitert der öffentliche Vertrag, konkrete technische Rückgabe an Architect; keine erfundene API, keine Scope-/Pinänderung. Keine erneute komplette Ships-Testsuite.

### F-002-T-02 – Kamera und Starfield im bestehenden View integrieren

- Ziel: einmaliger Startzoom, Referenz-Follow, vollflächiges reproduzierbares Sternenfeld und Resize ohne Reset.
- AC: F-002-AC-01, F-002-AC-02, F-002-AC-06, F-002-AC-07, F-002-AC-08, F-002-AC-09, F-002-AC-10, F-002-AC-12.
- Bestehend: src/render/WorldView.ts, src/ui/ViewportNotice.ts, src/game/GameSession.ts (Vertrag prüfen, Änderung nicht vorgesehen).
- Neu: src/render/CameraFollow.ts, tests/integration/camera-view.test.ts.
- Abhängigkeit: T-01.
- Schritte:
  1. Startinitialisierung von allgemeinem Resize trennen: Initialformel genau einmal ohne Clamp, Schiffsposition als Startzentrum, vor erstem Bild.
  2. Normales Follow exakt min(1,8dt) auf beiden Achsen, kein Blickvorlauf/Mitrotation; F-001-GameSession und dt unverändert.
  3. Ein Starfield('starforge-demo', width, height) im Screen-Space vor world in Stage einfügen. Kein zusätzlicher Camera.apply auf Stage/Starfield.
  4. Resize nur für Renderer, Camera-Ausdehnung, Starfield und Mindesthinweis; keine Kamera-/Zoomneuberechnung, keine Session-/Canvasneuanlage.
  5. Lifecycle inklusive Starfield.destroy und Teilfehlerpfaden sofort integrieren, bevor weitere Eingaben angeschlossen werden.
- Test/DoD: I1, relevante I3; Start bei 1280×720 und 10×10, Resize über beide Mindestschwellen, Follow auf beiden Achsen inkl. Konvergenz und dt=0, identische finale Kamera für Welt/Sterne. Visueller Vorabsmoke für drei Layers/Randabdeckung. Keine neue Start-/Physiklogik.

### F-002-T-03 – Mausrad nach Q08/Q09 anbinden

- Ziel: Referenz-Radzoom ausschließlich über der Welt einschließlich informativer Hinweise.
- AC: F-002-AC-03, F-002-AC-04, F-002-AC-09, F-002-AC-12, F-002-AC-13.
- Bestehend: src/render/WorldView.ts, src/styles.css, src/input/FlightInput.ts (Fokusvertrag nur revalidieren), src/ui/ViewportNotice.ts.
- Neu: src/input/ZoomInput.ts, tests/integration/zoom-input.test.ts; Testfixture aus T-01 erweitern.
- Abhängigkeit: T-02.
- Schritte:
  1. Disposablen nichtpassiven Wheel-Listener ausschließlich an Canvas registrieren; Testflugformel unverändert, defaultPrevented auf Welt, keine neue deltaMode-/Modifierlogik.
  2. Native DOM-Hit-Auswahl beibehalten: informative Overlayflächen pointer-events:none; repräsentatives interaktives Fixture mit pointer-events:auto auf ganzer Fensterfläche. Kein window-Wheel und kein Durchreichen bei Scrollende.
  3. Resize und bloßes UI-Rad dürfen insbesondere einen Startzoom unter 0,04 nicht clampen; erste Welt-Radaktion tut dies gemäß Referenz.
  4. Listener bei Dispose/Fehler/Retry entfernen, keine zweite Keyboard-/Fokussteuerung.
- Test/DoD: I1/I3 und später B2 mit echter page.mouse.wheel-Eingabe. Aufwärts/abwärts, Extremdeltas, Grenzen/Gegenrichtung, UI ohne Scroll/mit Scrollgrenze, informative Hinweise, Überlappungen, Wechsel zur Welt, ctrl/meta soweit geliefert; kein gleichzeitiger UI-/Weltvorgang. Kein Produktfenster hinzufügen.

### F-002-T-04 – Sichtbarkeitsschutz Q07 vor Bildausgabe

- Ziel: vollständiges Verschwinden verhindern und ohne Gefahr die Demo-Glättung exakt erhalten.
- AC: F-002-AC-02, F-002-AC-05, F-002-AC-09, F-002-AC-10, F-002-AC-11.
- Bestehend: src/render/WorldView.ts.
- Neu: src/render/VisibilityGuard.ts, tests/integration/visibility-guard.test.ts.
- Abhängigkeit: T-01-Geometrieprobe und T-02/T-03.
- Schritte:
  1. Öffentliche reale Füllpfade und Transformationen des aktiven ShipView-LOD gemäß F002-01 lesen/cachen. Bounds nur als Vorprüfung; keine neue Schiffs-/Icongeometrie, keine Runtime-GPU-Readbacks.
  2. Robuste Polygon-/Viewportprüfung: Konkavität, schräger Anschnitt, Kanten durch Bild ohne innenliegende Eckpunkte, tangentialer Randkontakt. Positive sichtbare Körperfläche belegen; numerische Randreserve maximal 1 CSS-Pixel.
  3. Nach normalem ShipRenderer.update, aber vor tatsächlicher Bildausgabe prüfen. Falls gecullt oder Körper vollständig verloren zu gehen droht, ausschließlich Kameraposition auf Schiff zurückführen. Zusätzlicher Bibliotheks-Update nur in dieser Ausnahme: dt=0 bei bereits erfolgtem ShipView.sync; dt beim vorher gecullten und noch nicht synchronisierten View. Keine zweite Animation-/Controllerentwicklung.
  4. Erst mit endgültiger Kamera Starfield aktualisieren und Stage ausgeben; denselben Weg für Start sowie unmittelbar ausgegebene Wheel-/Resizeframes nutzen. Kein Zoom-/LOD-/Controlleroverride.
  5. CPU-Stichprobe P, Cache-/Texturverhalten kontrollieren.
- Test/DoD: I2 mit eigenständigen Geometrieoracles; B3 mit jedem tatsächlich ausgegebenen Frame und echtem Rendernachweis, insbesondere 30 px/m, diagonale Drift, Dreh-/Richtungswechsel, Flug+Wheel und Resize zurück in unterstützten Viewport. Gegenprobe: kein Schutz bei normalem Nachlauf oder noch klar sichtbarem Anschnitt; exakt Referenzformel. State-/LOD-/Zoomgleichheit trotz Korrektur. Kein Radius-PASS als Ersatz.

### F-002-T-05 – Gebündelte Browsernachweise und schlanke CI

- Ziel: Integrationsrisiken mit wenigen gemeinsam genutzten Abläufen belegen und bestehende F-001-Regression erhalten.
- AC: alle 13, Zuordnung unten.
- Bestehend: tests/e2e/flight.spec.ts, tests/e2e/retry.spec.ts, playwright.config.ts, vite.config.ts, .github/workflows/ci.yml, package.json.
- Neu: tests/e2e/world-view.spec.ts, tests/e2e/world-view-qualification.spec.ts; Fixture aus T-01.
- Abhängigkeit: T-02 bis T-04.
- Schritte:
  1. Bisherigen B1-Dreh-/Resize-Smoke erhalten, Zentrierungsannahmen korrigieren. Zustandsbelege statt bloßer Bildunterschiede. B2-Startfehler/Retry einschließlich neuer Starfield-/Wheelressourcen erneut prüfen.
  2. Fixture als zusätzlichen HTML-Einstieg nur in einem expliziten Testbuild ausgeben, z. B. Vite mode test mit zusätzlichem Buildinput; normaler Produktionsbuild enthält keinen Fixture-Einstieg und keine steuerbaren Testglobals. Browser-CI erzeugt/übernimmt diesen explizit dokumentierten Testbuild; normaler npm run build bleibt eigenes Pflichtgate. Keine Tests gegen einen beliebigen Devserver statt des fixierten Builds.
  3. B1/B2/B3 aus dem Design zu kurzen gebündelten Szenarien kombinieren; shared fixtures und kontrollierte dt/Startzustände statt langer Echtzeitflüge.
  4. Pflichtbrowserprojekt als Chromium-Smoke erhalten. Separate explizit aufrufbare Qualifikationsprojekte firefox, chrome (channel chrome), msedge (channel msedge); globales PLAYWRIGHT_CHROMIUM_EXECUTABLE nicht auf diese Projekte anwenden. Qualifikation standardmäßig nicht dreifach für jeden Commit starten.
  5. Playwright-Konfiguration mit klaren Projekt-/Dateifiltern: normale Pflichtausführung enthält Chromium und bestehende F-001-Tests; Qualifikationsdatei nur in den drei gezielt gewählten Projekten. Genaue ausführbare Befehle im späteren Evidence-Dokument festhalten. Browsercache an unveränderten Playwright-Pin binden, Q-Binaries separat prüfen.
  6. Artifaktnamen auf F-002 beziehen, Bilder, Frame-/Stateprotokoll und Browser-/OSversionen am konkreten Produkt-/Test-Head sichern. Am Head benötigte Firefox/Chrome/Edge-Nachweise vollständig erzeugen; fehlt eine Binary, gezielte geeignete Actions-/Work-Umgebung verwenden und offene Evidenz explizit ausweisen.
- Test/DoD: R/I/B/Q/V/P entsprechend Design, keine vollständige Upstream-Demo-E2E. Pflichtziele warm: ci ≤60 s, browser ≤120 s, Testzeit browser ≤60 s; bestehende harte 5-min-Jobtimeouts. Drei-Browser-Qualifikation Testzeit ≤3 min, 10–15 min Sichtreview. Das sind Planbudgets, keine gemessenen Erfolge und keine Erlaubnis, Fehler zu ignorieren.

### F-002-T-06 – Evidenz, PR und getrennte Übergabe

- Ziel: nachvollziehbarer Implementierungsabschluss ohne Selbstabnahme.
- AC: alle 13; insbesondere F-002-AC-10 und Invarianten aus F-001.
- Bestehend: Issue #2, Feature-PR, Design/Plan (nur referenzieren).
- Neu: project/features/F-002-weltansicht-und-kamera/implementation-evidence.md.
- Abhängigkeit: T-01 bis T-05.
- Schritte:
  1. npm run typecheck, npm test, normaler npm run build, Testbuild/Browserfälle, npm ls pixi.js und Diffcheck ausführen. Bestehende schnelle Pflicht-CI am endgültigen Head verifizieren; keine Libraryversions-/Physik-/Fachdateiänderung.
  2. Pro Muss-AC passende Belege, exakte Befehle, Code-/Test-/Head-SHA, Browser/OS/DPR, Laufzeiten kalt/warm, Artefaktlinks und Einschränkungen dokumentieren. Ergebnis PASS/FAIL/NOT_VERIFIED nur aus wirklicher Evidenz; noch fehlende Zielbrowserqualifikation offen kennzeichnen.
  3. Feature-PR gegen main ohne Auto-Close eröffnen, Anforderungen und Planrevision nennen. Falls Evidence-Datei danach ergänzt wird, finalen Head erneut prüfen; alte Reviews gelten nicht automatisch weiter.
  4. T-01-Vertragsprüfung, Q07-Körpernachweis sowie Matrix auf Vollständigkeit selbst prüfen. Unabhängige Rolle Technical Reviewer übernimmt danach; keine fachliche Selbstfreigabe durch DEV.
  5. Übergabe mit Claimabschluss und Issue-Status gemäß Workflow erst nach gespeicherten Artefakten. Bei noch offener Evidenz genau benennen, wer sie vor Acceptance schließen muss; fehlgeschlagene Pflichtchecks bleiben blockierend. Keine automatischen Wiederholungsaufträge.
- DoD: Code, Tests, PR und ehrliche headgebundene Evidenz liegen vor, technische Review ist nächster Auftrag. Danach getrennte Acceptance aller 13 Muss-AC am gleichen Head, READY_TO_MERGE erst nach beiden Freigaben und notwendigen grünen Checks. Jeden Merge führt ausschließlich Kevin manuell in GitHub aus.

## Traceability

| Muss-AC | Task(s) | Test / manueller Nachweis |
|---|---|---|
| F-002-AC-01 | T-02, T-05 | I1, B1: Initialformel und Erstbildzentrum |
| F-002-AC-02 | T-02, T-04, T-05 | I1/I2, B1/B3: Formel ohne Gefahr, Q07-Ausnahme |
| F-002-AC-03 | T-03, T-05 | I1/I3, B1/B2: Wheel, Anker, Browserdefault |
| F-002-AC-04 | T-03, T-05 | I1, B1/B2: beide Limits, Gegenrichtung |
| F-002-AC-05 | T-01, T-04, T-05 | R/I2, B1/V: Standard-LOD um 10/160, Zustandsisolation |
| F-002-AC-06 | T-02, T-05 | R, B1/B2/V: drei Layers, Formel und Vollfläche |
| F-002-AC-07 | T-02, T-05 | R, B1/V: stationär/Rotation/Nachlauf/Zoom |
| F-002-AC-08 | T-01, T-02, T-05 | R/V: gleicher Seed und View in zwei neuen Instanzen |
| F-002-AC-09 | T-02, T-03, T-04, T-05 | I1/I3, B2/B3: alle Mindestschwellen, Identität/Fortschritt/Zoom |
| F-002-AC-10 | T-01, T-02, T-04, T-05, T-06 | R, Paketvertrag/B/V: reale Imports, Pin, Scope, keine Schattenphysik |
| F-002-AC-11 | T-01, T-04, T-05 | I2, B3/Q/V: jeder ausgegebene Frame mit Körperteil, kein vorzeitiger Eingriff |
| F-002-AC-12 | T-02, T-03, T-05 | I1, B2/Q: 10×10-Start, Resize, erste Welt-Radaktion |
| F-002-AC-13 | T-03, T-05 | I3, B2/Q: UI-/Weltkontext inkl. Überlappung und Scrollende |

## Build-/CI-Plan und Evidenzgrenzen

Nachweisgruppen, genaue Oracles/Toleranzen, Prüfzeitpunkte, Laufzeitbudget und Sonderfälle stehen verbindlich in Designabschnitt 6. Bestehende ci/browser-Jobs werden gezielt erweitert, nicht durch Vollmatrixtests ersetzt. Drei-Browser-Qualifikation nur am zur Freigabe angebotenen Head oder nach relevantem Delta; keine Wiederholung unveränderter Bibliotheksinternas. R/Q/V dürfen vorhandene revisionsgebundene Evidenz mit eigenem Integrationsnachweis verbinden; F-001-PASS ist kein F-002-PASS.

Die normale Produktansicht und der separate Testfixturebuild müssen dieselben Runtime-Module/Versionen nutzen. Zusätzlich einen Smoke auf dem normalen Produktbuild ausführen, damit der Testharness keine reale Anschlusslücke verdeckt. CI lädt den gebauten Stand weiter als Artefakt; Testfixturebuild im browser-Job explizit erstellen oder als gesondertes Artefakt von ci übernehmen, klar vom normalen dist getrennt. Bestehende Build-Pfadfilter bei einem eventuell neuen Test-Vite-Konfigpfad ergänzen. Keine testbaren Globals oder interaktiven Dummyfenster im ausgelieferten Produkt.

Evidence mit Code-/Test-Head abschließen, ergänzende Freigaben danach in Issue-/PR-Kommentaren, damit kein Freigabebeleg seinen eigenen Prüfhead verändert. Fehlende erforderliche Laufzeit-/Browserevidenz vor Acceptance schließen oder als Blocker ausweisen; keine implizite Ausnahme wegen Installationsproblemen.

## Risiken, Rollback und Gateprüfung

- Bekannte Risiken: Q07-Silhouetten-/Bake-/Iconvertrag; zusätzliche Renderaktualisierung ohne doppelte Animation; Resize-/Kleinstviewport-Klemme; Wheel-Doppelaktion; Starfield-/Listenercleanup; verfügbare Zielbrowser. Maßnahmen und Zuständigkeiten im Design.
- Keine offene fachliche Frage, kein bekannter blockierender Planentscheid. Die T-01-Probe und späteren Tests sind ausdrücklich Implementierungsaufgaben und keine in dieser Phase behaupteten Erfolge. Bei widerlegtem API-/Geometrievertrag Rückgabe an Architect; bei Fachkonflikt BA/PO.
- Kein neues Saveformat und keine Dependency-/Toolchainmigration. Rücknahme nur durch separaten PR, manueller PO-Merge; F-002 wäre dann erneut offen, kein DONE.
- Technische Selbstprüfung des Plans: sechs sequenzielle Tasks, reale/neue Pfade getrennt, 13/13 Muss-AC zugeordnet, Tests nach Risiko gebündelt, Budgets/Prüfzeitpunkte/Fehler/Lifecycle/Abgrenzung enthalten.
- Architect-Abschluss speichert nur technical-design.md und implementation-plan.md. Requirement-Blob, Produktdateien und F-003 bleiben unverändert. Konkrete Plan-SHA, Dokumentations-PR, tatsächliche statische Prüfungen, Gateergebnisse und Claimabschluss kommen in Issue-/PR-Kommentar.
- READY_FOR_IMPLEMENTATION nur mit fixierter verfügbarer Planrevision und null offenen blockierenden Planfragen. Ein offener Dokumentations-PR ist kein Agenten-Mergeauftrag. Fachliche Anforderungsfreigabe ist bereits vorhanden; die spätere Produktabnahme ist weiterhin erforderlich.
