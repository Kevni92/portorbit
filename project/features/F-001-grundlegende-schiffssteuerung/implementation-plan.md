# F-001 – Implementation Plan
Fachrevision: b428e2e3673a4d4533e44eb5d096575bd1baf71a, requirements.md / Blob 65f75b42793d0278d0dd60c871dcaec251e4dd2b.
Designrevision: [technical-design.md](technical-design.md) im selben Commit wie dieser Plan, eindeutig über Pfad; konkrete gemeinsame Commit-SHA im Feature-Issue #1.
Ausgangsbasis: main deb43d7eee9bd778082cb7c621895cc4f878a377, PR #4 und #5 bereits gemergt.
Dieser Plan beschreibt künftige DEV-Arbeit; kein Task ist durch das Design als implementiert ausgewiesen.

## Reihenfolge und Abhängigkeiten
Ein Feature, ein Implementierungs-PR, Branch feature/F-001-grundlegende-schiffssteuerung. Keine Implementation in der Architect-Phase und kein automatischer Phasenstart. Vor DEV Issue/Claims/main neu lesen, Designrevision prüfen und dokumentierten Planstand unverändert als Grundlage verwenden. Den Dokumentationsbranch als Basis nutzen, falls sein PR noch nicht gemergt ist; nichts automatisch mergen. Gegen main muss der Implementierungs-PR dann die Planunterlagen enthalten, ohne die Fachdatei zu verändern.

T-01 → T-02 → T-03 → T-04 → T-05 → T-06.
T-03 (Input) kann fachlich nach T-01 vorbereitet werden, wird aber erst mit T-04 integriert. Keine zusätzlichen Agenten oder parallel schreibenden Rollen erforderlich. Aufkommende Bibliotheks-/Fachkonflikte mit reproduzierbarem Finding zurückgeben.

## Tasks
Alle genannten Runtime-/Test-/Build-Pfade sind **neu**. Bestehend sind ausschließlich die verlinkten Projekt-/Framework-Dokumente. AC-Kurznummern beziehen sich immer auf F-001-AC-NN.

### F-001-T-01 – Paketbootstrap und App-Werkzeuge
- Ziel: aus leerem Root-node_modules eine reproduzierbare Arbeitsumgebung mit gebautem @starforge/ships-Paket herstellen.
- AC-IDs: 06, 15; Grundlage aller übrigen.
- Pfade neu: package.json, package-lock.json, .node-version, .gitignore, tsconfig.json, vite.config.ts, scripts/prepare-ships.mjs, dependencies/ships.lock.json, tests/integration/package-contract.test.ts.
- Abhängigkeiten: Design/ADR und Paket-Evidenz; GitHub/npm erreichbar beim Cachemiss.
- Schritte:
  1. Node 24.22.3/npm 11.19.1 und exakte Werkzeuge aus Design festlegen. Kein Upgrade von Ships oder PixiJS.
  2. Bootstrap mit Node-Builtins und spawn-Argumentlisten implementieren (keine Shell-Stringinterpolation); im Root vor Installation ausführbar. Festen SHA, lock- und Archivhash überprüfen, Teilarchive atomar behandeln. Unbekannte Hashes hart ablehnen.
  3. Bibliothek aus frischem SHA-Checkout mit eigenem npm ci/build:lib/pack bauen. Unveränderten Quellstand verwenden, weder package.json noch dist patchen.
  4. file:.cache/ships/starforge-ships-0.1.0-4a9bc88193ff.tgz, pixi.js 8.23.0 und Root-lock v3 bewusst erzeugen. Danach nur npm ci. npm run setup = Vorbereitung + Root-npm-ci.
  5. Paket-Core ohne DOM/Pixi importieren; Exporte/Typdeklarationen überprüfen, npm ls pixi.js gegen Mehrfachinstallation prüfen. Core-Test separat ohne Pixi in isolierter Consumerinstallation oder mit Importgraphprüfung absichern; normaler Root hat Pixi installiert.
  6. npm run dev, typecheck, test, build, preview, test:e2e als konkrete Skripte definieren. Vite base ./, statischer dist-Build mit relativen Assets; kein Pages-Deploymentauftrag.
- Tests/DoD: P-Paketvertrag bestanden, sauberer Cachemiss und gültiger Cachehit gleichwertig, beschädigter Cache wird verworfen/neu gebaut, abweichender Quell-/Paketpin stoppt. Keine Browserinstallation für diesen Task. Vollständiges Pack und Lizenz vorhanden. Root-setup aus zweitem sauberem Checkout erfolgreich und dokumentiert.
- Hinweis: Architekturprobe hat Quellbau, Pack und Consumerimport bereits belegt; Root-Bootstrapskript selbst muss DEV bauen und prüfen. Bytegleichheit außerhalb der Linux-Referenz nicht voraussetzen; Windows per geprüftem Linux-/WSL-Archiv betreiben oder erst qualifizieren.

### F-001-T-02 – Standardkorvette und minimaler Pixi-Weltaufbau
- Ziel: ein einziges sichtbares, reproduzierbares Bibliotheksschiff.
- AC-IDs: 01, 06, 13–16, 19, 21.
- Pfade neu: index.html, src/main.ts, src/game/createPlayer.ts, src/render/WorldView.ts, src/styles.css, tests/integration/player-session.test.ts.
- Abhängigkeiten: T-01.
- Schritte:
  1. Eine ComponentLibrary und DefaultRegistry erzeugen, damit ShipGenerator generieren. Exaktes Rezept {seed katalog-corvette-a, role corvette, size M}, übrige Optionen unverändert.
  2. ShipController.fromTemplate mit id spieler, (0,0), -PI/2 und denselben Ressourceninstanzen. warnings leer verlangen. Initialwerte beobachten, nicht noch einmal manuell auffüllen.
  3. Pixi-App asynchron mit eigenem Ticker und autoStart false initialisieren. ShipRenderer.add genau einmal, renderer.world direkt an Stage. Camera und Maßstab wie Design.
  4. Initialansicht ohne Tick rendern, dann laufende Session über T-04 anbinden. Canvas viewportfüllend, kein Fullscreen-Aufruf.
- Tests/DoD: P/S prüfen reproduzierbares vollständiges Template, 15 Standardmodule ohne warnings bei Referenzrevision, alle Kapazitäten/Leerfracht/Initialbefehle; nicht eine manuelle Kopie der Schiffsdaten als Golden-Datei. Geprüfter Rezeptfingerprint kann als Diagnose dienen, kein redundanter Geometrie-Snapshottest. B/V belegen sichtbare Draufsicht und Bug nach oben, ein Canvas/eine Schiff-ID.
- Grenzen: kein Katalog, keine manuelle Modulkonfiguration oder Starfield-/EffectsSystem-Neuverkabelung.

### F-001-T-03 – Flugbefehle und Fokus
- Ziel: Demo-Flugsteuerung an öffentliche Controllerbefehle anbinden.
- AC-IDs: 02–05, 07–12.
- Pfade neu: src/input/FlightInput.ts, tests/integration/flight-input.test.ts.
- Abhängigkeiten: T-01, Controller aus T-02 für Integration.
- Schritte:
  1. Code-Set, drei OR/minus-Achsen und brake wie Inputvertrag; F nur auf frischer Flanke, niemals per Tick.
  2. Globale Keyup-/blur-/visibility-Handler; editierbare Ziele ignorieren, vorher gehaltene Codes beim Feldfokus neutralisieren. Assistent bleibt beim Fokuswechsel unverändert.
  3. Pfeil-default ausschließlich bei aktiver Spielsteuerung verhindern; Canvas fokussierbar, Listener rückstandsfrei entsorgbar.
  4. Snapshot neutralisiert Controller über setThrottle(0), setTurn(0), setStrafe(0), brake(false); keine Geschwindigkeit auf null setzen und keine private Controllerfelder ändern.
- Tests/DoD: I bündelt Alternativtasten, alle Richtungen/Gegenpaare, simultane Achsen, F-repeat/Flanke, X-Priorität über echten Controller. B prüft Keyup im Eingabefeld, echtes Blur und Rückkehr sowie Browser-Scroll. Kein eigener Flight-Physics-Testdouble. Editierbares Element nur in Testharness anlegen, keine unnötigen Spielerformulare.

### F-001-T-04 – Sessionloop und unveränderte Ressourcenregeln
- Ziel: Bibliothekscontroller vollständig in den Spieltakt integrieren.
- AC-IDs: 02, 03, 05, 07, 09, 10, 19, 22–27.
- Pfade neu: src/game/GameSession.ts, tests/integration/player-session.test.ts (T-02 erweitern), tests/fixtures/ship-states.ts.
- Abhängigkeiten: T-02 und T-03.
- Schritte:
  1. Ein Session-tick nimmt dt und InputSnapshot, sendet vier Befehle, führt genau ein update(dt) aus und aktualisiert danach Kamera/Renderer. Kleine injizierbare Render-/Ticker-Grenze zur headless Prüfung; Runtime verwendet echte WorldView, Tests zählen Aufrufe ohne Pixi-Mockphysik.
  2. dt im aktiven Browser wie Demo auf 0.1 s begrenzen, kein eigener Akkumulator. 60-Hz-Unterteilung und Ressourcenreihenfolge vollständig dem Controller überlassen.
  3. Nach jedem Tick Kamera direkt auf aktuelle Position; renderer.update wendet Transform einmal an.
  4. Bibliotheksstandardmodule inklusive Grundbedarf aktiv belassen; keine unendlichen Ressourcen, Verbrauchskorrekturen, Auftank-/Restorebuttons oder Direktmutationen im Loop.
  5. Isolierte Ressourcen-Fixtures für S erstellen: vollversorgt; nur Manöver ohne Hauptschub; Tank leer; Reaktor/Speicher für Engpass und Wiederkehr; deaktivierte/beschädigte Manövriertriebwerke. Zustandsaufbereitung mittels Controllerdaten/APIs; nicht im Produktionsbundle exportieren.
- Tests/DoD: S als wenige gruppierte Integrationstests: Bewegung/Assistenz/Bremse, Zeitaufruf und Framevergleich; Treibstoff/Manöver/leer; Energieengpass/Wiederkehr und defekte Antriebe. Bei Engpass Prioritätsreihenfolge inklusive nicht passender früher Verbraucher und kleinerer nachrangiger Verbraucher prüfen; öffentliche powered-/shed-Zustände und fehlenden Schub beobachten. Energiegrenzen und Rückkehr belegen, keine vollständige Formel-/Modulsuite duplizieren. Kontrollierte Ausgangsgeschwindigkeit unter maxSpeed, keine künstliche Dämpfung durch Fixturefehler. Toleranzen aus Design.
- Keine Schadens-, Reparatur-, Waffen-, Fracht-, Save-/Load- oder Hyperjump-Spieleraktion hinzufügen.

### F-001-T-05 – Resize, Mindestgröße und robuster Neustart nach Startfehler
- Ziel: durchgehende Session bei Resize und vollständige Entsorgung fehlgeschlagener Starts.
- AC-IDs: 04, 12, 16–18, 20, 21, 28.
- Pfade neu: src/app/AppHost.ts, src/ui/ViewportNotice.ts, src/ui/StartupError.ts, tests/integration/app-lifecycle.test.ts, tests/e2e/flight.spec.ts, tests/e2e/retry.spec.ts; src/main.ts und src/styles.css aus T-02 erweitern.
- Abhängigkeiten: T-04.
- Schritte:
  1. AppHost mit Versuchskennung, atomarer Sessionveröffentlichung und einer Dispose-Kette. Neuer Versuch wartet auf Entsorgung; Retry während Start deaktivieren.
  2. Frühe Initialisierungsfehler auffangen; DOM-Shell darf nicht selbst von erfolgreichem Pixi-Import abhängen. Native Fehlermeldung/Retry auch ohne Canvas anzeigen.
  3. Ein Resize-Verantwortlicher synchronisiert Pixi-CSS-Maße, Camera und Mindestgrößenoverlay. Kein resizeTo neben eigener konkurrierender Resizepipeline.
  4. Bei beliebigem Größenwechsel Sessionidentität, Controller, Position und Ressourcen erhalten; nur laufender Controller darf Werte fortschreiben.
  5. Overlay ohne Platzabzug und mit korrekten Pointer-/Fokusregeln. Warnung bei Breite<1280 ODER Höhe<720; Schließen automatisch bei beiden gültigen Maßen.
  6. Cleanup nach Design, inklusive Teilinitialisierung, Renderer-Eigencache, Controller, globalen Effektexturen, App und DOM-Listenern.
- Tests/DoD: B1 sammelt initiale Spielinstanz/sichtbaren View, bewegt/rotiert per Keyboard, prüft Kameranachlauf, resized 1280×720→1600×900→1279×720→1280×719→1279×719→1280×720. Vor/nach Warnung: Canvas-Rechteck viewportgroß, Spielinstanz gleich, time fortgeschritten, Tank bei Schub nicht aufgefüllt, keine eingefrorene Simulation. Blur neutralisiert Input, kein alter Befehl nach Rückkehr. DOM-Testfeld schützt neue Flugkeys.
- B2 erzwingt einen ersten Fehler über injizierbaren App-Factory-Test oder abfangbare dynamische Pixi-Modulanfrage (kein Produktions-Fehlerparameter), hebt Ursache auf, klickt Retry; ein Canvas/ein Schiff/ein Ticker und keine pageerrors nach erfolgreichem Start. Partielle Erzeugung und wiederholtes Dispose zusätzlich im schnellen Lifecycle-Test prüfen.
- Sichtbeleg V: Silhouette und Drehung sowie die laufende Welt hinter sichtbarem Overlay. Kein Pixel-Screenshot-Hash als Gate.

### F-001-T-06 – Schlanke CI und prüfbare Übergabe
- Ziel: reproduzierbare Prüfung und keine automatische Abnahme/kein Merge.
- AC-IDs: 01–28 über die Matrix.
- Pfade neu: .github/workflows/ci.yml, playwright.config.ts, vitest.config.ts, project/features/F-001-grundlegende-schiffssteuerung/implementation-evidence.md; bestehend/aktualisieren: README.md, .github/PULL_REQUEST_TEMPLATE.md nur falls konkret nötig (Vorlage nicht generell umbauen).
- Abhängigkeiten: T-01 bis T-05.
- Schritte:
  1. Schnellen Pflichtjob und bedingten Chromiumjob gemäß Design konfigurieren. Ein Build, dist als kurzlebiges Jobartefakt, Preview startet ohne build. Kein pauschales Upstream-CI und keine Browsermatrix pro Commit.
  2. Cachemiss-Paketbootstrap einmal sauber prüfen, später geprüften Archivcache benutzen. Cache und Tests niemals per restore-only ohne Integritätsprüfung freigeben.
  3. Trigger push(main), pull_request und workflow_dispatch; relevante Änderungen vollständig berücksichtigen: src, index.html, styles, package-/Lock-/Dependency-Pins, scripts, Test-/Toolkonfiguration, Workflow. Neue Pfade künftig in Filter aufnehmen. Reine Docs überspringen Runtimearbeit nachvollziehbar.
  4. Browserfallzeit 20 s, 1 Worker, 0 Retries, keine festen sekundenlangen Sleeps für Simulationsfortschritt; polling auf echte Zustandsänderung mit Timeout. Diagnose nur bei Fehler (Trace/Log/Screenshot), keine Screen-Recording-Pflicht.
  5. README mit sauberem Setup, dev/build/preview/test-Befehlen, Tastaturbelegung und Grenzen ergänzen. CI-Ziele nach tatsächlichen ersten Läufen gegenmessen.
  6. Desktopqualifikation V mit tatsächlichen Browser-/OS-Versionen am Implementierungs-Head dokumentieren. Sichtprüfung/gezielte Browserprüfung vor Acceptance; wenn nicht verfügbar, fehlende Evidenz benennen und TR/AR nicht als bestanden behaupten.
  7. Implementierungs-PR verlinkt Issue #1 ohne Auto-Close. DEV-Evidenz, Fach-/Planrevision und Head übergeben. TECHNICAL_REVIEW durch getrennte Rolle; danach ACCEPTANCE. Keine Selbstabnahme oder Merge nur wegen grüner CI.
- Tests/DoD: alle für den Scope erforderlichen Checks erfolgreich; 28 AC-Nachweise nachvollziehbar vorhanden oder konkret als noch durch Reviewer zu erbringende Sichtnachweise markiert. Offene Fehler verhindern technische/fachliche Freigabe. Gates unverändert.

## Traceability
Alle Kriterien sind Muss. Kürzel P/I/S/B/V siehe Design; die Tabelle beschreibt **geplante** Evidenz, keine bestandene Feature-Abnahme.

| AC-ID | Task-ID | Test / manueller Nachweis |
|---|---|---|
| F-001-AC-01 | T-02, T-05 | P/S Startrezept; B1 ein ShipView/Spielerschiff, V echte Draufsicht |
| F-001-AC-02 | T-03, T-04 | I W und ArrowUp einzeln/gleich; S Beschleunigung entlang Bug |
| F-001-AC-03 | T-03, T-04 | I/S linke/rechte Drehbefehle; B1/V sichtbare Silhouette folgt Winkel |
| F-001-AC-04 | T-03, T-05 | I neutralisiert bei Blur/hidden; B1 echte Fokusfolge und keine wiederkehrenden alten Keys |
| F-001-AC-05 | T-03, T-04 | I Loslassen; S gleiche Ausgangsdrift mit Assistenz an/aus |
| F-001-AC-06 | T-01, T-02, T-06 | P Quell-SHA/Pack/Imports/Peer; Code-Review keine Schattenphysik; B1 echter Pixi-View |
| F-001-AC-07 | T-03, T-04 | I S/Down, Q/E; S lokale Vorzeichen bei Bug oben |
| F-001-AC-08 | T-03 | I F halten/repeat, loslassen und neu drücken; Zustand aus Controller |
| F-001-AC-09 | T-04 | S identische Drift/omega, FA an dämpft, FA aus konstant unter Geschwindigkeitslimit |
| F-001-AC-10 | T-03, T-04 | I/S X mit W/Q, beide FA-Modi, Rotationsdämpfung und erlaubtes manuelles Drehen |
| F-001-AC-11 | T-03 | I W+S, A+D, Q+E, W+Up und W+D mit echtem Controller |
| F-001-AC-12 | T-03, T-05 | I editierbares Ziel/keyup; B1 kein Pfeilscroll und keine neuen Flugbefehle im Testfeld |
| F-001-AC-13 | T-02 | S vor erstem Tick: Position 0/0, Winkel -PI/2, v/omega=0, FA an; V Bug oben |
| F-001-AC-14 | T-02 | P/S Loadout entspricht Template, volle jeweilige Kapazitäten inkl. null, Fracht leer |
| F-001-AC-15 | T-01, T-02 | P gleicher Quellpin; zwei unabhängige Generatoraufrufe deep-equal inkl. Definition/Geometrie/Palette/Loadout |
| F-001-AC-16 | T-02, T-05, T-06 | B1 1280×720 und Flug; V Kurzqualifikation Chrome/Firefox/Edge mit echten Versionen |
| F-001-AC-17 | T-05 | B1 Overlay ein/aus, Canvas-CSS-Rechteck unverändert; V Welt hinter Overlay |
| F-001-AC-18 | T-05 | B1 Resize oberhalb Minimum, gleiche Session, time/Bewegung fortlaufend, Ressourcen nicht zurückgesetzt |
| F-001-AC-19 | T-02, T-04 | S Camera-Zentrum=state.position nach Tick; B1 View bleibt sichtbar; V kontrollierter Flug |
| F-001-AC-20 | T-05 | B2 Startfehler→sichtbare Meldung/Retry→genau eine funktionierende Session; Lifecycle-Teilinitialisierung |
| F-001-AC-21 | T-02, T-05 | Review kein Fullscreen-Aufruf; B1 document.fullscreenElement null; V normaler Fenstermodus |
| F-001-AC-22 | T-04 | S actual propulsion.main>0, Fuel sinkt und bleibt >=0, kein eigener Verbrauch |
| F-001-AC-23 | T-04 | S unabhängige Manöver-Fixtures ohne actual main, Fuel unverändert; Energie über Controller |
| F-001-AC-24 | T-04 | S Tank 0, Hauptanteil 0, verfügbare Manövrierbewegung, kein Refill nach weiteren Ticks |
| F-001-AC-25 | T-04 | S kleineres Budget/0 Speicher, Prioritäten inkl. Überspringen zu teurer Verbraucher, kein Schub offline; Versorgung/Wiederkehr |
| F-001-AC-26 | T-04 | S defekte/deaktivierte Manövermodule, kein zusätzliches Drehmoment/Seitenschub; vorhandene Drift nicht gelöscht |
| F-001-AC-27 | T-04 | S Energiegrenzen und Bilanz aus Controller/energyFlow; Review kein zweiter Ressourcenstore |
| F-001-AC-28 | T-05 | B1 jede einzelne Minimum-Unterschreitung/beide, Hinweis, fortschreitende time/State, automatische Entfernung ohne Neustart |

## Integrations-, Build- und CI-Plan
Nach T-01 stehen folgende Befehle zur Verfügung; heute existieren sie im Zielrepo noch nicht:
1. npm run setup – Archiv aus Pin erstellen/prüfen, Root mit npm ci installieren.
2. npm run typecheck – tsc --noEmit.
3. npm test – gebündelte schnelle Paket-/Input-/Session-/Lifecycleprüfung, keine Coverage.
4. npm run build – Vite-Produktbuild einmal erzeugen.
5. npm run preview – dist auf festem Port 4173 bereitstellen, kein Build im Serverstart.
6. npm run test:e2e – Chromium B1/B2; benötigten Playwright-Browser einmal installieren.
7. Qualifikation vor Acceptance – dieselben Kernabläufe in Firefox und tatsächlichem Edge/Chrome plus Sichtprüfung mit protokolliertem Head/OS/Browser/DPR/Viewport.

P/I/S bilden die schnelle Pflicht-CI. B ist bei F-001-Runtimeänderungen verpflichtend, bei reinen Dokumenten nicht. V liegt gezielt vor Freigabe. Definition der CI-Budgets und Toleranzen im Design; Laufzeitziele nach erstem Implementierungslauf messen, nicht als erfüllt voraussetzen. Bei Überschreitung Ursache (Installation, mehrfacher Build, Sleeps) beheben; Pflichtprüfungen nicht still streichen.

## Risiken, Vollständigkeitsprüfung und Übergabegrenzen
| Risiko/Abhängigkeit | Maßnahme / Verantwortlicher | Gate |
|---|---|---|
| Source-only Ships, keine automatische npm-Aufbereitung | T-01 Quellbau/Archivhash vor Root-npm-ci, Cachemiss nachgewiesen | Setup muss funktionieren |
| Byteabweichung anderer OS/Toolchain | geprüfte Linux-Referenz/WSL, keine automatische Hashänderung | kein stilles alternatives Paket |
| doppelte Pixi-Instanzen / kaputte Exporte | Paketvertrag, npm ls, gebündelter Pixi-Smoke | T-01/B |
| doppelte Taktung/Transforms | Sessionverantwortung und Call-/Kameraassertion | T-04 |
| Ressourcenfehler durch eigene Korrekturen | Controller-only, wenige negative Fixturen und Review | T-04/TR |
| Hängende Keys, Repeat-F, Feldfokus | Flanken-/Fokusvertrag plus gemeinsamer Inputablauf | T-03/B |
| Retryleaks/Start-Rennen | Versuchskennung, Teil-Dispose, Buttonverriegelung | T-05/B2 |
| DPR/Overlay verkleinert Welt oder pausiert | CSS-Maße und time/Session über Resizekette prüfen | T-05/B1/V |
| Lokaler Browserdownload/OS nicht verfügbar | verfügbare GitHub-Actions-Browserprüfung und gezielte lokale Reviewerqualifikation; fehlende Evidenz sichtbar | kein TR/AR-Pass ohne nötige Nachweise |
| Plan-/Fachdrift oder anderer Agent schreibt parallel | Issue/Claim vor Writes, Scopekonflikt zurück ARC/BA/PO | keine eigenmächtige Fachänderung |

Selbstprüfung durchgeführt: 28 eindeutige AC-Zeilen, alle referenzierten T-01–06 vorhanden, Reihenfolge ohne Zyklus, reale vorhandene APIs, neue Pfade als neu gekennzeichnet, keine Implementierung späterer Features, Paketroute unabhängig von Release/Paketpublikation und Pages. Ursprüngliche freigegebene requirements.md bleibt bytegleich. Keine offene blockierende Planfrage; erwartete Implementierungs-/Abnahmenachweise sind ausdrücklich noch zu erbringen.

Nächste Rolle: Developer in Work, ausschließlich F-001 nach diesem Stand implementieren, Tests/CI/PR-Evidenz liefern und an Technical Reviewer übergeben. Kein Merge-Auftrag und keine fachliche Abnahme in DEV.
