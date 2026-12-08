# F-001 – Implementation Evidence

Datum: 2026-12-08. Rolle/Session: Developer / DEV-F001-20261208-01.

**Stand: zur unabhängigen Technical Review übergeben; keine Selbstabnahme und kein Merge.** Diese Evidenz beschreibt Implementierung und tatsächlich ausgeführte Prüfungen. Sie ersetzt nicht die getrennte technische/fachliche Prüfung.

## Fixierte Grundlage

| Gegenstand | Verwendeter Stand |
|---|---|
| Freigegebene Fachrevision | `b428e2e3673a4d4533e44eb5d096575bd1baf71a`; requirements-Blob `65f75b42793d0278d0dd60c871dcaec251e4dd2b` |
| Verbindliche Design-/Planrevision | `8ebd7c4bb021c10f7a4eaa5c899356889dcaa49c` (PR #6, als Branchbasis verwendet; nicht gemergt) |
| PortOrbit Ships | `4a9bc88193ffb544d2ac320190abd7b434436dee`, `@starforge/ships@0.1.0` |
| PixiJS | `8.23.0`, im Root und als Ships-Peer dedupliziert |
| Implementierungsbranch | `feature/F-001-grundlegende-schiffssteuerung`, angelegt direkt auf Planrevision |

`requirements.md` wurde nicht geändert. F-002/F-003 und spätere Spielsysteme sind nicht Bestandteil dieser Implementierung.

## T-01 bis T-06

- **T-01 – Paket/Toolchain:** Node `24.22.3` und npm `11.19.1` festgelegt. `npm run setup` wurde nach Entfernen des Archivcaches als Cachemiss ausgeführt: Ships frisch am festgelegten Quellcommit ausgecheckt, gebaut und gepackt; Archivgröße `209114` Bytes, SHA256 `b77c474ebd5593d9671dee936143b6cfe295fd194f91f69e09b0ef49087d32c5`, SRI gemäß `dependencies/ships.lock.json`; danach `npm ci` erfolgreich (`54` Pakete). Cachehit ebenfalls zuvor erfolgreich. Beschädigte/abweichende Quelle oder Prüfsumme wird vom Bootstrap abgewiesen. Isolierter Core-Consumer importiert ohne PixiJS; `npm ls pixi.js` zeigt genau eine `8.23.0`-Instanz.
- **T-02 – Startschiff/View:** `createPlayer` nutzt eine `ComponentLibrary`, Standard-Registry und `ShipGenerator` mit festem Rezept `{ seed: 'katalog-corvette-a', role: 'corvette', size: 'M' }`, danach `ShipController.fromTemplate`. Startzustand/15 Module/keine Warnings und determinisch gleiche Templates sind durch Paketvertragstest geprüft. PixiJS initialisiert eine viewportfüllende Canvas; `ShipRenderer` und `Camera` stammen aus der Ships-Bibliothek.
- **T-03 – Eingabe:** `FlightInput` übersetzt die festgelegten Tastencodes in die öffentlichen Controllerbefehle. Achsen, Gegenrichtungen, Alternativen, F-Flanke, X-Bremse, editierbare Ziele, Keyup, Blur/Visibility und Pfeil-Default sind abgedeckt. Es werden keine privaten Controllerfelder verändert.
- **T-04 – Simulation/Ressourcen:** `GameSession` übergibt pro Tickerereignis einen begrenzten Zeitschritt, sendet vier Befehle und ruft genau einmal `controller.update(dt)` auf; Kamera/View folgt danach. Tests prüfen Bewegung, 60-/20-Hz-Vergleich, Assistenz, Bremse, Fuel, Energiepriorität/Wiederkehr und deaktivierte Manövriertriebwerke direkt am echten Controller.
- **T-05 – Resize/Fehlerpfad:** Canvas und Hinweis werden über dieselbe Resize-Verantwortung aktualisiert; Mindestgröße ist Breite `<1280` **oder** Höhe `<720`. Resize erstellt weder neue Session noch neues Canvas. Startfehler werden als DOM-Meldung mit Retry behandelt; konkurrierende Starts und Dispose sind zusätzlich unitgetestet. Bei fehlgeschlagener Rendererinitialisierung wird vor erfolgreichem Pixi-Init nicht über den noch nicht verfügbaren Canvas-Getter aufgeräumt.
- **T-06 – Tests/CI:** `ci.yml` enthält einen schnellen Build-/Unitjob und einen bedingten Chromiumjob mit Dist-Artefakt, Browsercache an den Lockfilestand gebunden sowie Upload der Browsernachweise. Beide GitHub-Actions-Jobs liefen am Code-/Test-Head erfolgreich; konkreter Run steht unten.

## Tatsächlich ausgeführte Prüfungen

| Prüfung | Ergebnis |
|---|---|
| Cachemiss `npm run setup` | erfolgreich; Quellcheckout/-build/-pack und Archivhash wie oben, danach `npm ci` |
| Cachehit `npm run setup` | erfolgreich, Archivhash erneut bestätigt |
| `npm run typecheck` | erfolgreich |
| `npm test` | **4 Testdateien, 13 Tests bestanden** |
| `npm run build` | erfolgreich; Vite 8.4.2, 761 Module |
| `npm ls pixi.js` | Root und Ships-Peer beide `pixi.js@8.23.0`, dedupliziert |
| `git diff --check` | erfolgreich |
| `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/tmp/chromium npm run test:e2e` | **B1 und B2 bestanden**, 2 Tests, 0 Retries; Playwright 1.65.2 |
| [GitHub Actions Run 48135352953](https://github.com/Kevni92/portorbit/actions/runs/48135352953) | Head `a4e147f6edc7b2eed61cf28e3ce403b05a702c85`: Jobs `ci` und `browser` erfolgreich; Playwright Chromium 159.0.8154.6; Browserartefakt `f001-browser-evidence-48135352953` (Artifact-ID `16200972329`) vorhanden |

Lokaler Browsernachweis lief mit temporärer Chromium-Binary `158.0.8127.0` (nicht als Produktabhängigkeit eingecheckt), weil der Standarddownload in dieser Umgebung HTTP 403 lieferte. GitHub Actions installierte erfolgreich Playwright Chromium 159.0.8154.6 und führte denselben B1/B2-Test erfolgreich aus. Der Run lädt die Screenshots als Artefakt hoch. Lokaler B1-Nachweis zeigt die gedrehte Startkorvette, vollflächige Canvas, Resizekontinuität sowie das Mindestgrößenoverlay. B2 erzwingt im Testharness fehlgeschlagene WebGL-/WebGPU-/2D-Kontexte, prüft sichtbaren Fehler und startet nach Retry genau eine Canvas-Ansicht ohne `pageerror`.

Lokale Playwright-Ausgaben (Browserjob lädt Screenshots/Diagnose als Artefakt hoch):

- `artifacts/test-results/flight-B1-flight-input-ful-693ac-holds-and-resize-continuity/f001-browser-b1.png`
- `artifacts/test-results/flight-B1-flight-input-ful-693ac-holds-and-resize-continuity/f001-browser-b1-overlay.png`
- `artifacts/test-results/retry-B2-failed-WebGL-init-18521-nd-Retry-starts-one-session/f001-browser-b2-failure.png`
- `artifacts/test-results/retry-B2-failed-WebGL-init-18521-nd-Retry-starts-one-session/f001-browser-b2.png`

Der dokumentierte Actions-Run bezieht sich auf den Code-/Test-Head `a4e147f6edc7b2eed61cf28e3ce403b05a702c85`. Der Folgeschritt auf dem Featurebranch ergänzt ausschließlich diese Evidenzdatei; Runtime-, Test- und Workflowdateien blieben unverändert.

**Noch nicht erfolgt:** native Sicht-/Kompatibilitätsqualifikation in Chrome, Firefox und Edge auf den im Plan genannten Desktop-OS-Versionen. Browserautomation allein weist diese Zielbrowser nicht nach. Das ist vor ACCEPTANCE durch Technical Reviewer/Acceptance Reviewer gezielt zu prüfen; Details stehen in der folgenden Matrix.

## F-001-AC-01 bis AC-28 – Nachweismatrix

| AC | Vorliegender DEV-Nachweis | Offener Reviewpunkt |
|---|---|---|
| 01 | Paketvertrag: festes Rezept, Controller-ID `spieler`, Standardmodule; B1 zeigt die Startkorvette. | Sichtprüfung der Draufsicht und genau eines sichtbaren Schiffs. |
| 02 | Input-Snapshot W/↑ und Sessiontest mit echtem Bibliothekscontroller belegen Bugrichtungs-Schub. | In B1 bleibt die Kamera am Schiff; keine visuelle Wegstrecke behauptet. |
| 03 | A/D und ←/→ sind gemappt; B1 weist sichtbare Drehung für D nach. | Linksdrehung und weitere Zielbrowser gezielt ansehen. |
| 04 | Unit prüft Blur und Visibility-Neutralisierung sowie erhaltene Assistenz; Keyup wird auch bei Eingabefeldziel verarbeitet. | Native Fokuswechsel-Folge im Desktopbrowser kurz qualifizieren. |
| 05 | Keyup setzt Inputachse zurück; Sessionintegration prüft Assistenz an/aus bei gleicher Drift-Fixture. | Keine offene Produktlücke bekannt. |
| 06 | Core-Import ohne Pixi in isoliertem Consumer, deduplizierte Pixi-Version; View nutzt `ShipRenderer`. | Reviewer prüft, dass keine Schattenphysik/-Ressourcenlogik eingeführt wurde. |
| 07 | S/↓ und Q/E jeweils einzeln im Inputtest; seitlicher Controllerbefehl in Simulation geprüft. | Bewegungsrichtung anhand Bugorientierung visuell prüfen. |
| 08 | F schaltet echte Controllerassistenz nur auf frischer Flanke; Repeat wird ignoriert. | Keine offene Produktlücke bekannt. |
| 09 | Gleich lange Controllerläufe mit/ohne Assistenz vergleichen lineare und angulare Drift. | Keine offene Produktlücke bekannt. |
| 10 | X mit W/Q, beide Assistenzmodi; lineare/angulare Bremsung, kein Hauptschub während Bremse und normales Verhalten nach Loslassen geprüft. | Keine offene Produktlücke bekannt. |
| 11 | Gegenpaare neutralisieren; W+↑ sowie Schub plus Drehung bleiben unabhängige Achsen. | Keine offene Produktlücke bekannt. |
| 12 | Unit prüft Eingabefeld, Keyup und Pfeil-Default; B1 bestätigt Pfeiltasten blockieren Scrollen im Spiel. | Keine offene Produktlücke bekannt. |
| 13 | Paketvertrag prüft `(0,0)`, Winkel `-PI/2`, Stillstand und Assistenz an. | Sichtprüfung Bug oben. |
| 14 | Paketvertrag prüft Template-Loadout, volle Hülle/Schild/Energie/Fuel und leere Fracht. | Keine offene Produktlücke bekannt. |
| 15 | Zwei unabhängige Startaufrufe ergeben deep-equal Schiffstemplates bei fixiertem Bibliothekspin. | Keine offene Produktlücke bekannt. |
| 16 | B1 bei 1280×720 mit sichtbarer Pixi-Ansicht und Tastatur; lokales Chromium 158.0.8127.0. | Chrome/Firefox/Edge Desktopqualifikation ausstehend; Actions Chromium 159 folgt. |
| 17 | B1 zeigt Hinweis bei unterschrittener Breite; Canvas bleibt in allen Fällen viewportgroß. Overlay-Screenshot wird archiviert. | Sichtprüfung, dass Welt im Hinweiszustand dahinter sichtbar bleibt. |
| 18 | B1 ändert 1280×720→1600×900, hält Eingabe über Resize und prüft dasselbe Canvas sowie fortlaufende sichtbare Drehung. | Controller-/Ressourcenidentität ist nicht über Produktions-Debug-API offengelegt; Reviewer prüft kurz im laufenden Spiel. |
| 19 | Sessiontest prüft Update vor Folge-Render; `WorldView` setzt Kamerazentrum aus aktueller Controllerposition und aktualisiert `ShipRenderer`. | Sichtprüfung des Kameranachlaufs am Desktop. |
| 20 | B2 erzwingt Rendererfehler, prüft DOM-Fehlermeldung/Retry, null Canvas vor und eine Canvas danach; keine Browserfehler. Lifecycle-Unit prüft parallele Starts/Dispose. | Sichtprüfung des Schiffs nach Retry. |
| 21 | B1 bestätigt `document.fullscreenElement === null`; Startcode ruft keinen Fullscreen-Aufruf auf. | Keine offene Produktlücke bekannt. |
| 22 | Controller-Integration prüft positiven Hauptschub, sinkenden und nichtnegativen Fuelstand. | Keine offene Produktlücke bekannt. |
| 23 | Manöver-Fixture ohne Hauptschub prüft Seiten-/Drehmanöver und unveränderten Tank. | Keine offene Produktlücke bekannt. |
| 24 | Leertank-Fixture prüft Hauptschub `0`, Fuel `0`, vorhandene Manövrierfähigkeit und kein automatisches Auffüllen. | Keine offene Produktlücke bekannt. |
| 25 | Energie-Fixture prüft priorisierte Versorgung, übersprungenen Verbraucher, Wiederkehr und Grenzen; keine eigene Verteilungslogik. | Reviewer kann verifizieren, dass die Fixtureverbraucher der fixierten Standardkorvette entsprechen. |
| 26 | Alle Manövriertriebwerke deaktiviert/beschädigt: kein neues Drehmoment, vorhandene Drift bleibt erhalten. | Keine offene Produktlücke bekannt. |
| 27 | Controller-Energie und `energyFlow` bleiben innerhalb Bibliotheksgrenzen; Tests prüfen Angebot/Verbrauch. | Keine offene Produktlücke bekannt. |
| 28 | B1 prüft getrennte Unterschreitungen 1279×720 und 1280×719 sowie kombinierte Größe; Hinweis verschwindet wieder bei gültiger Größe, Canvas bleibt identisch. | Simulation/Schiffsressourcen im Hinweiszustand im Sichtreview bestätigen. |

## Status und Übergabe

- Implementierungs-PR: [#7](https://github.com/Kevni92/portorbit/pull/7), offen, gegen `main`, ohne automatische Issue-Schließung. Der PR enthält die Planunterlagen aus PR #6, weil dieser noch offen ist; PR #6 bleibt ungemergt.
- GitHub Actions: [Run 48135352953](https://github.com/Kevni92/portorbit/actions/runs/48135352953) bestanden (`ci`, `browser`) am Code-/Test-Head `a4e147f6edc7b2eed61cf28e3ce403b05a702c85`; Playwright-Artefakt hochgeladen.
- Nächster Gate: getrennte Rolle **Technical Reviewer** prüft Diff, fixierte Revisionen, Evidenz, CI und die offenen Sicht-/Browserpunkte. Workflowstatus wird mit der konkreten Übergabe auf `TECHNICAL_REVIEW` gesetzt.
- Kein Selbstreview als Abnahme, kein Merge.
