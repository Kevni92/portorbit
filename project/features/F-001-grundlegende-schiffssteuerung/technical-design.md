# F-001 – Technical Design
Fachrevision: [b428e2e3673a4d4533e44eb5d096575bd1baf71a](https://github.com/Kevni92/portorbit/blob/b428e2e3673a4d4533e44eb5d096575bd1baf71a/project/features/F-001-grundlegende-schiffssteuerung/requirements.md), Blob 65f75b42793d0278d0dd60c871dcaec251e4dd2b.
Autor: Architect / ARC-F001-20261208-01 / 2026-12-08.
Plan und Design werden als gemeinsame unveränderliche Git-Revision im Issue #1 referenziert. Der Feature-Status steht ausschließlich im Issue.
Die PO-Freigabe im Issue ist maßgeblich; die unverändert erhaltene Fachdatei enthält noch den historischen Text „Freigabe OFFEN“.

## Ist-Architektur
Analysiert: PortOrbit main **deb43d7eee9bd778082cb7c621895cc4f878a377**. AGENTS.md, Konfiguration, Vision, Roadmap, Workflow, ARC-Profil, Design-/Plan-/Handoff-Anleitungen und Vorlagen gelesen. PR #4 ist entgegen dem älteren Issue-Übergabetext inzwischen gemergt (Merge 1f7ecb75bf655bdb7e96361b323f999fb06c348a). PR #5 ist gemergt und seine Nutzerübergabe gilt. Keine Runtime, package.json, src/, Tests oder Actions im Zielrepo vorhanden; die folgenden Runtime-Pfade sind sämtlich neu.

Schiffsquelle: **Kevni92/portorbit-ships@4a9bc88193ffb544d2ac320190abd7b434436dee**, Paket @starforge/ships 0.1.0, MIT. Core ohne Browser/Pixi; Pixi-Einstieg mit optionalem Peer ^8.6.0. Exportziele liegen unter dist, das Git-Repo enthält dist nicht und hat kein prepare-Skript. Upstream-CI dieses Commits erfolgreich; Demo-Pages fehlgeschlagen. Das sind unterschiedliche Nachweise; kein erfolgreicher PortOrbit-Spieltest daraus ableitbar.

Geprüfte öffentliche APIs: ComponentLibrary, createDefaultModuleRegistry, ShipGenerator.generate, ShipController.fromTemplate, setThrottle, setTurn, setStrafe, brake, setFlightAssist, update, dispose, state/stats, moduleList, loadout; Camera.resize/worldToScreen; ShipRenderer.add/update/destroy; destroyEffectTextures. Quellen und tatsächlich ausgeführte Paketproben: [technical-evidence.md](technical-evidence.md).

## Alternativen und Entscheidung
| Entscheidung | Gewählt / Begründung | Verworfene Alternative | AC |
|---|---|---|---|
| Paketbezug | SHA-fixierter Quellbau vor Root-npm-ci, lokales geprüftes npm-Archiv; Cache nur Beschleunigung | Direkte Git-Dependency ohne dist ist unvollständig; npm-Release nicht voraussetzen; kein Kopieren von src | 06, 15 |
| App-Stack | TypeScript 5.9.3, Vite 8.4.2, PixiJS **8.23.0**, DOM/CSS-Overlay | Kein zusätzliches UI-Framework für zwei einfache Hinweise; keine eigene Canvas-Schiffszeichnung | 01, 06, 16–18, 20, 28 |
| Schiffszustand | Ausschließlich ShipController als Quelle; Eingabe liefert Befehle | Keine zweite Physik-, Energie-, Treibstoff- oder Modulzustandsmaschine | 02–15, 22–27 |
| Zeittakt | update(dt) einmal pro Tick, interner 60-Hz-Takt der Bibliothek | Kein zweiter FixedStepClock und kein zusätzliches step(dt) | 05, 09, 22–27 |
| Rendering | ShipRenderer/ShipView und Camera, eine Transformation im Renderer | Kein eigener LOD-/Geometrie-/Kameramathematik-Nachbau | 01, 03, 06, 19 |

Nachhaltige Entscheidung: [ADR-001](../../architecture/ADR-001-f001-ships-integration.md). Keine fachliche Änderung oder Abhängigkeitsaktualisierung.

## Reproduzierbarer Paketbezug und Toolchain
Geprüft mit Node **24.22.3**, npm **11.19.1** auf Linux. Für Root und Bibliotheksbau dieselbe Toolchain pinnen (.node-version und packageManager); auf Windows gleiches Versionspaar. Direkte Runtime-Abhängigkeiten: @starforge/ships als file-Archiv und pixi.js exakt 8.23.0. Dev-Werkzeuge exakt TypeScript 5.9.3, Vite 8.4.2, Vitest 5.1.2, @playwright/test 1.65.2; @types/node 22.20.7 wie Upstream als bestehende Typbasis. Root-Lockfile v3 committen; keine Range-Updates im Rahmen F-001.

DEV legt scripts/prepare-ships.mjs und dependencies/ships.lock.json an. Letztere hält Repo-URL, Voll-SHA, Paketversion, Node/npm, Quell-lockfile-SHA256 und Archiv-SHA256/SRI aus der Evidenz. Dies ist technische Provenienz, kein konkurrierender Feature-Status.

Ablauf aus sauberem Checkout, ohne vorhandene Root-node_modules:
1. Toolchain prüfen. Vorhandenes Archiv unter .cache/ships/starforge-ships-0.1.0-4a9bc88193ff.tgz nur bei passender SHA256 nutzen.
2. Andernfalls frisches temporäres Bibliothekscheckout erzeugen, exakten Commit auschecken, rev-parse und Quell-lockfile-Prüfsumme verifizieren. Keine Tags/main als fachliche Revisionsquelle benutzen.
3. Im Quellcheckout npm ci --no-audit --no-fund, npm run build:lib, npm pack --json ausführen. Kein Demo-Build, keine Upstream-Testwiederholung in jeder Consumer-CI. Pack enthält **alle** dist-Chunks, Typen und MIT-Lizenz; nicht nur drei Einstiegdateien kopieren.
4. Archiv gegen erwartete SHA256 und SRI prüfen, atomar an Ziel verschieben, Quellcheckout entfernen. Bei Abweichung abbrechen, niemals Lockfile oder erwarteten Hash automatisch erneuern.
5. Root package.json referenziert exakt file:.cache/ships/starforge-ships-0.1.0-4a9bc88193ff.tgz. DEV erzeugt Root-Lock einmal bewusst; Folgeläufe verwenden npm ci. npm run setup führt Paketvorbereitung und dann npm ci aus; direktes npm ci benötigt bereits das Archiv. Das Henne-Ei-Problem wird vor Installationsbeginn gelöst, nicht mit postinstall.
6. npm ls pixi.js und ein Import-/Bundle-Smoke belegen genau eine Pixi-Version und funktionierende Paket-Exports. Imports nur @starforge/ships/core und @starforge/ships/pixi; keine src-Aliase in der Spielanwendung.

.cache, temporäre Quellen und node_modules bleiben ignoriert. CI cached das kleine Archiv unter vollständigem Schlüssel aus OS, Node/npm, Commit, Quelllock und erwartetem Archivhash; jeder Cache-Hit wird erneut gehasht. Cacheverlust muss zum funktionierenden sauberen Build führen. npm-Downloadintegrität kommt aus den Lockfiles; Git-SHA/Hash-Abweichungen scheitern sichtbar. Kein Release-Publishing und keine Mutation von PortOrbit Ships erforderlich.

Die beiden unabhängigen Builds erzeugten 209114 Bytes und dieselbe SHA256:
b77c474ebd5593d9671dee936143b6cfe295fd194f91f69e09b0ef49087d32c5.
npm-SRI: sha512-yz3BjagkfY4FJOJGTs/MbGm21H6OcRjrysptqxd0km0iPj6IGow9asnLv03eQxtUFGbOmnyRPS4JI+jsZ4u1kw==.
Die Bytegleichheit ist für die geprüfte Linux-Toolchain belegt; bei anderem OS/Toolchain keine ungeprüfte Gleichheit behaupten. Bei abweichendem Archiv bestehende Exporte/entpackte dist-Dateien vergleichen und den Paketbau auf die geprüfte Linux-Referenz zurückführen; keine stillen Hashausnahmen. Unter Windows kann das identische Archiv aus dem eigenen Linux-/WSL-Bau verwendet werden. Windows-Nativbau ist vor Nutzung als äquivalent zu qualifizieren.

## Komponenten und Verantwortlichkeiten
| Geplanter Pfad (neu) | Verantwortung / Vertrag |
|---|---|
| src/main.ts | Root-Elemente anlegen, AppHost starten; keine Schiffsregeln |
| src/app/AppHost.ts | Startversuch, Ressourcenbesitz, Fehleranzeige, Retry, vollständiges Dispose |
| src/game/createPlayer.ts | eine Library/Registry und Generator; festes Rezept und fromTemplate |
| src/game/GameSession.ts | Input abfragen, Controller einmal updaten, Kamera nachführen, Renderer updaten |
| src/input/FlightInput.ts | Tastenzustand, Achsen, F-Flanke, Fokusbehandlung und Listener-Cleanup |
| src/render/WorldView.ts | Pixi-App, ShipRenderer und Camera verbinden; Viewport aktualisieren |
| src/ui/ViewportNotice.ts | Mindestgröße beobachten, DOM-Hinweis ein-/ausblenden |
| src/ui/StartupError.ts | verständlicher Startfehler, echter Retry-Button |
| src/styles.css | viewportfüllendes Canvas, Overlay-Schichtung, kein Layoutabzug |
| scripts/prepare-ships.mjs, dependencies/ships.lock.json | Paketbeschaffung/-Provenienz; keine Runtime-Logik |

Kein allgemeines Framework, DI-Container, ECS, eigenes Eventsystem oder eigener State-Store. Eine Library und Registry je Spielsession gemeinsam an Generator, Controller und Renderer übergeben. ShipRenderer besitzt seinen Geometriecache selbst. Ein Spielerschiff mit id spieler; Controller besitzt seinen EventBus. UI liest bei Bedarf Controllerwerte und speichert keine Kopien der Ressourcen. Es wird kein ausgebautes Flug-HUD implementiert.

Wiederverwendungsgrenze: Die Demo-Eingabebehandlung liegt nicht als exportierbarer Input-Controller vor. Daher ist die kleine DOM-Befehlsübersetzung PortOrbit-Verantwortung und übernimmt die dortigen Regeln; es wird kein Bewegungssystem kopiert. Standardmäßige Animationen in ShipView bleiben aktiv. Starfield, EffectsSystem, Mausrad-Zoom, Kamerainterpolation, HUD-Ausbau, Waffen, Bergbau, Hyperraum, NPCs und Save/Load werden nicht als neue F-001-Funktionen eingebaut. Bereits mit Standardmodulen verbundener Bibliotheks-Grundbedarf bleibt unverändert aktiv.

## Datenmodelle, Schnittstellen und Zustandsübergänge
### Start und Besitz
AppHost: ungestartet → startet → läuft oder Startfehler; Startfehler → neuer Startversuch per Retry; jeder Versuch kann beendet werden. Dies sind technische Lebenszykluszustände, keine Feature-Statuswerte.
Pro Versuch eine monoton steigende Kennung. Retry während eines laufenden Starts deaktiviert; verspätete async-Ergebnisse eines beendeten Versuchs werden entsorgt. Erst vollständig initialisierte Session veröffentlichen, genau eine Canvas-Instanz und einen Ticker registrieren.

Pixi Application.init asynchron: WebGL-Präferenz wie Demo, background 0x05070d, antialias, autoDensity, resolution min(2, devicePixelRatio oder 1), autoStart false, eigener Ticker (kein sharedTicker). Viewport-Maße sind CSS-Pixel, nicht Backbuffer-Pixel. Nach Aufbau einmal ohne Simulationsfortschritt rendern; danach Ticker starten. So sind volle Startressourcen und time=0 vor dem ersten Tick prüfbar.

Generatorrezept ausschließlich seed katalog-corvette-a, role corvette, size M, sonst unveränderte Standardoptionen. ShipController.fromTemplate mit derselben Library/Registry, id spieler, position (0,0), angle -PI/2. Constructor/fromTemplate liefern Geschwindigkeit/Rotation null, Assistent an, Standardloadout, volle Kapazitäten, leere Fracht. Keine eigene Installation oder Ressourcenbefüllung im Loop; warnings beim Standardrezept als Startfehler ausweisen. Reproduzierbares Rezept ist kein gespeicherter Spielstand.

### Input-Vertrag
FlightInput hält Set<KeyboardEvent.code>. Snapshot: throttle, turn, strafe in {-1,0,1}, brake boolean; F-Flanke ruft setFlightAssist(!aktueller Controllerwert).
| Befehl | Berechnung |
|---|---|
| throttle | (W ODER ArrowUp) minus (S ODER ArrowDown) |
| turn | (D ODER ArrowRight) minus (A ODER ArrowLeft) |
| strafe | E minus Q |
| brake | X gehalten; keine eigene Bremsphysik |
| Assistenz | neue F-Keydown-Flanke, e.repeat und bereits gehaltenes F ignorieren |

Keyup entfernt den Code immer, auch aus Eingabefeldern. Neue Keydowns aus input, textarea, select und contenteditable erzeugen keine Flugbefehle und behalten ihr Browserverhalten. Aktive Flugpfeiltasten außerhalb solcher Felder erhalten preventDefault; andere Shortcuts nicht pauschal blockieren. window.blur und document.hidden leeren alle gehaltenen Codes und setzen throttle/turn/strafe/brake unmittelbar über die öffentliche API neutral. Assistenzmodus bleibt erhalten. focus/visibility-Rückkehr stellt keine Codes wieder her. DOM-Fokus in ein editierbares Feld neutralisiert vorsorglich vorher gehaltene Codes. Pointer auf Canvas fokussiert die Spielansicht; keine Maus-Flug-/Kampfmechanik.

### Tick, Darstellung und Resize
Pro Pixi-Tick dt = min(0.1, positiver t.deltaMS/1000) wie Bibliotheksdemo. Negative/nicht endliche Intervalle ignorieren. Snapshot über setThrottle/setTurn/setStrafe/brake senden; player.update(dt) genau einmal, niemals zusätzlich step. Der interne FixedStepClock nutzt 1/60 s, höchstens acht Schritte; lange Browserpausen werden nicht nachsimuliert. Fokusverlust neutralisiert Eingaben, nicht die existierende Geschwindigkeit. Ressourcenänderungen ausschließlich durch den Controller.

Anschließend Camera.x/y direkt auf state.position setzen; keine neue Follow-Glättung. ShipRenderer.update(camera, dt) setzt Camera.apply auf renderer.world genau einmal. renderer.world hängt direkt an untransformierter stage; kein zweites Verschieben/Skalieren eines übergeordneten Weltcontainers. Einheiten: Meter/Sekunden, Winkel Radiant, Bug +x, y nach unten. Damit entspricht angle -PI/2 dem Bug nach oben.

Technischer Startmaßstab aus der Demo: min(Viewportbreite, Viewporthöhe)/max(Schiffslänge*6,380). Bei 1280×720 und Länge 41 m sind das ca. 1.895 CSS-Pixel/m. Kein benutzergesteuerter Zoom. Bei Resize Maße und diesen Fit-Maßstab ohne Regeneration aktualisieren; kleiner Viewport hält das Schiff sichtbar. Detailkameraregeln bleiben F-002.

Eine Resize-Behandlung synchronisiert app.renderer.resize, camera.resize und Mindestgrößenhinweis aus demselben CSS-Viewport. Nicht gleichzeitig mit einem zweiten automatischen Resize-Verantwortlichen konkurrieren; hier expliziter window-resize-Handler und einmaliger initialer Aufruf statt resizeTo-Plugin. Keine Schiff-/Controller-/App-Neuerstellung bei Größenänderung. html/body/Spielroot und Canvas füllen 100% der Fläche, margin 0, overflow hidden. UI als fixed/absolute inset über Canvas; Overlay-Root pointer-events none, interaktive Fehlerkarte/Button gezielt auto. Hinweis sichtbar bei Breite<1280 ODER Höhe<720, verschwindet nur bei beiden erfüllten Werten. Overlay beeinflusst weder Ticker noch Canvas-Maße; kein requestFullscreen.

### Ressourcen, Fehler und Cleanup
Keine direkte Zustandsmutation im Produkt außerhalb der Bibliotheksinitialisierung. read-only Snapshots für Tests sind erlaubt. Negative Ressourcen-/Modul-Fixtures ausschließlich in isolierten Tests über öffentliche Controller-/Daten-APIs; niemals über Produktions-URL oder Spielerbuttons.

Fehlerhafte Paketvorbereitung stoppt Build/CI mit konkreter Ursache. Runtime-Init-, WebGL- oder Standardrezeptfehler liefern deutsche DOM-Fehlermeldung samt „Erneut versuchen“; technische Details in Konsole, keine raw HTML-Injektion. Retry funktioniert auch, wenn der erste Pixi-Import/Init scheitert: AppHost und Fehlermeldung sind DOM-basiert, Pixi/Session können verzögert geladen werden; nach erfolgreichem Retry genau eine Session. Einzelne fehlerhafte Versuche hinterlassen keine Listener, Ticker oder Canvas.

Dispose in Besitzreihenfolge: Ticker stoppen/Callback entfernen, DOM-/Input-/Resize-Listener entfernen und Eingaben neutralisieren, ShipRenderer.destroy (Views und eigener Cache), Controller.dispose, destroyEffectTextures nach letzter View, dann Pixi-App inklusive Canvas/übriger Stage-Kinder zerstören. Bereits vom Renderer zerstörte Container vorher aus Stage entfernen; kein doppeltes Destroy. Teilinitialisierung mit registrierten Disposern absichern; Pixi-App nur passend zum tatsächlich erreichten Initialisierungszustand zerstören. Kein zweiter Start vor Abschluss der alten Entsorgung.

## Fehlerfälle, Sicherheit und Performance
Ein Schiff, keine große Objektverwaltung; Wiederaufbau der Geometrie nur bei tatsächlichen Bibliothekssignalen. Auflösung auf 2 begrenzt, keine per-Frame-DOM-Neuerstellung. Keine fremden Spielinhalte, Benutzerkonten, Server oder Secrets. Abhängigkeiten ausschließlich aus festgelegten HTTPS-Quellen und mit Integritätsprüfung. Testzustandsänderungen werden nicht in Produktionsbuilds veröffentlicht.

Größenwarnung pausiert niemals die Simulation. Browser dürfen Hintergrundtabs takten/drosseln; F-001 führt keine Offline-/Realzeitwirtschaft und keine Catch-up-Schleife ein. Numerische Integrationsprüfungen laufen mit kontrolliertem dt; Browser-Smokes nutzen Zustandsänderungen statt FPS-Ziele. Kein neues fachliches Leistungs-SLA.

## Abhängigkeiten, Migration und Rollback
Keine internen Feature-Abhängigkeiten, kein Datenbestand zu migrieren. Erreichbarkeit von GitHub/npm ist beim ersten Paketbau erforderlich; verifiziertes Archiv darf offline weiterbenutzt werden. Weder npm-Veröffentlichung noch funktionierendes Upstream-Pages-Deployment sind Voraussetzungen. Laufzeit-WebGL wird vor Spielstart initialisiert; fehlende Unterstützung wird als verständlicher Startfehler behandelt.

Rollback: ganzen F-001-Implementierungscommit/PR reversibel zurücknehmen; kein Force-Push, keine Save-Migration. Dependency-Updates immer eigener bewusster Pin-/Hash-/Lockfile-Wechsel mit Wiederholung des Paket-/Bundle-/Rendernachweises. Falls eine echte Bibliothekslücke auftaucht: Umsetzung anhalten, reproduzierbares Finding und upstream Lösung planen; keine lokale Schattenphysik oder eigenmächtige Fachänderung.

## Teststrategie und AC-Zuordnung
Verbindliche vollständige Matrix und konkrete Abläufe: [implementation-plan.md](implementation-plan.md#traceability). Alle 28 Muss-Kriterien haben Nachweise; mehrere Kriterien teilen sich einen Ablauf.

- **P** Paketvertrag: reine Core-Imports ohne Pixi/DOM, festes Rezept und Startzustand, Pack-/Peer-/Bundlenachweis. Schnell, Pflicht bei Paket-/Buildänderung.
- **I** Inputvertrag: kleine gebündelte Sequenzen mit echten Bibliothekscontrollern; Alternativen, Gegenrichtungen, F-Flanke, X, Fokus/Inputfelder. Keine Physik-Nachimplementierung.
- **S** Session/Simulationsintegration: einmaliger Controllerupdate pro Tick, 60-/20-Hz-Intervalle, Drift/Assistenz/Bremse und gezielte Ressourcen-/Modul-Fixtures. Formeln nicht erneut testen; wenige Grenzfälle beweisen angeschlossene Bibliothek.
- **B** zwei gebündelte Browserabläufe: normaler Flug/Resize/Mindestgröße/Fokus und ein Fehler-Retry/Cleanup. Sie laufen auf gebautem Produkt, nicht auf dev-only Mock-Renderer.
- **V** kurze Sicht- und Browserqualifikation vor ACCEPTANCE: echte Silhouette/Rotation, Welt hinter Overlay, kein erzwungenes Fullscreen, Chrome/Firefox/Edge; S-Sonderzustände über isolierte Fixtures.

Root-Pflicht-CI: genau ein schneller Linux-Job (ubuntu-24.04, Node/npm gepinnt), Paketcache/Provenienz, npm ci, typecheck, gezielte P/I/S, ein Build. Ziel warme Rückmeldung <=90 s, kalt <=180 s; timeout 5 min. Zielwerte sind Planbudgets, keine gemessenen PortOrbit-CI-Laufzeiten. Kein Coverage-Gate, keine Performance-/Screenshot-Baselines, keine gesamte Upstream-CI.

Browserjob nur bei relevanten Runtime-/Input-/Render-/UI-/Paket-/Lock-/Build-/Test-/Workflow-Pfadänderungen sowie workflow_dispatch; für F-001-Implementierung verpflichtend. Ein Worker, Chromium, keine automatischen Retries, Testtimeout 20 s, zwei Abläufe zusammen Ziel <=30 s, Job warm <=120 s/kalt <=180 s, timeout 5 min. Bereits gebautes dist als Artefakt übernehmen; kein erneuter Build im Playwright-webServer. Chromiumcache nach exakter Playwright-Version, nur bei Bedarf Browserinstallation, keine Firefox/Edge-Installation pro Commit. Logs/Trace nur bei Fehlern. Branchschutz verlangt nur tatsächlich immer erzeugte Check-Namen; bedingt nötigen Browsernachweis im Review explizit verifizieren. Reine Dokumentationsänderungen benötigen diese künftigen Runtimejobs nicht.

Numerik: im kontrollierten 60-Hz-Test zwei Sekunden als 120×1/60 oder 40×0.05, gleiche Simulationszeit und Position/Geschwindigkeiten absolut <=1e-4 m bzw. m/s, Winkel/omega <=1e-6 rad bzw. rad/s; Kapazitätsgrenzen Toleranz 1e-6, Energie-/Fuel-Bilanz 1e-6 im gezielten deterministischen Lauf. Identische Generierung deep-equal; Driftprobe unter maxSpeed mit deaktiviertem Assistenten Toleranz 1e-6. Verbrauch positiv bei nachgewiesenem tatsächlichem Hauptschub; keine feste Abnahmeschwelle aus realer Wallclock ableiten. Dämpfung gegen dieselbe Anfangsfixtur vergleichen; keine pauschale Sofort-Stillstandsannahme. UI-Geometrie CSS-Rechtecke <=1 CSS-Pixel Abweichung; Backbuffer separat als DPR-skalierte Größe behandeln.

Referenz-Prüfversionen (geplant, keine bereits erfolgte Spielabnahme):
| Zweck | Browser / OS |
|---|---|
| Pflicht-Browserautomation | Playwright 1.65.2, Chromium/Chrome for Testing 159.0.8154.6, Revision 1255; ubuntu-24.04 |
| Firefox-Qualifikation vor Abnahme | Playwright 1.65.2 Firefox 159.0, Revision 1572; Linux, alternativ nativer Desktop mit protokollierter Version |
| Native Desktop-Sichtprüfung | Windows 11 24H2: Chrome 158.0.8127.108 und Edge 158.0.4370.61; bei inzwischen aktualisiertem Patch tatsächliche Version dokumentieren und denselben Kurzablauf erneut ausführen |

Die Referenzversionen definieren die Prüfkonfiguration, keine Beschränkung der fachlich unterstützten Desktop-Zielbrowser. Browserkonfigurationen in playwright.config.ts anlegen, Firefox/Edge bei Bedarf lokal/gezielt; Chromium ist kein Ersatzbeleg für tatsächlich getestetes Edge. Windows-Umgebung ggf. beim Reviewer/PO; fehlende Zielbrowser-Evidenz vor Acceptance offen ausweisen. Native Versionen anhand [Chrome-Releasenotiz](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop.html) und [Edge-Releasenotiz](https://learn.microsoft.com/en-us/deployedge/microsoft-edge-relnote-stable-channel) recherchiert; Playwright-Versionen aus installiertem browsers.json. Keine automatischen Zeitpläne.

## ADR-Referenzen
[ADR-001 – F-001 Integration](../../architecture/ADR-001-f001-ships-integration.md).

## Offene Blocker und Annahmen
Technische Selbstprüfung: 28/28 AC zugeordnet; Rezept und Startwinkel bestätigt; API-Namen gegen echten Quellcode geprüft; Paket sauber gebaut, importiert und gebundelt; unverändertes Bibliotheksbeispiel mit gepacktem Paket in alternativem Chromium/WebGL gestartet und beendet; Bytegleichheit aus zwei unabhängigen Checkouts nachgewiesen; keine interne Feature-/Release-/Pages-Abhängigkeit; Fokus, Retry, Cleanup, DPR, Zeittakt und Cachemiss geplant. Keine offene fachliche oder technische **Planentscheidung** blockiert DEV.

Die Umsetzung von Paketbootstrap, Spiel, Tests, CI sowie sämtliche PortOrbit-UI-/Zielbrowsernachweise stehen planmäßig beim DEV/TR/AR an; sie werden durch dieses Design nicht als bestanden behauptet. Keine Implementierungs-, technische Umsetzungs- oder fachliche Abnahmefreigabe. Die Runtime-Befehle im Plan werden erst durch die geplanten Tasks angelegt. Fachdatei und freigegebene Projektrichtlinien bleiben unverändert.
