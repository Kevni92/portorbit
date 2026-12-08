# F-001 – Technische Analyse und Evidenz
Datum: 2026-12-08. Rolle/Session: Architect / ARC-F001-20261208-01.
Gegenstand: Design-/Integrationsprüfung, keine F-001-Implementierung und keine Spielabnahme.

## Gelesene unveränderliche Stände
| Gegenstand | Referenz / Ergebnis |
|---|---|
| PortOrbit main | deb43d7eee9bd778082cb7c621895cc4f878a377, Defaultbranch main verifiziert |
| F-001 Fachrevision | b428e2e3673a4d4533e44eb5d096575bd1baf71a, Blob 65f75b42793d0278d0dd60c871dcaec251e4dd2b; identischer Blob auf main |
| Fachfreigabe | [Issue-Kommentar](https://github.com/Kevni92/portorbit/issues/1#issuecomment-7523293765), explizite PO-Gesamtfreigabe |
| PR #4 | bereits gemergt als 1f7ecb75bf655bdb7e96361b323f999fb06c348a; älterer Issue-Text „bleibt offen“ war veraltet |
| PR #5 | gemergt als deb43d7eee9bd778082cb7c621895cc4f878a377; Nutzerübergabe/Startprompt gilt |
| PortOrbit Ships | 4a9bc88193ffb544d2ac320190abd7b434436dee, @starforge/ships 0.1.0, MIT |
| Upstream-CI | [Run 48088837459](https://github.com/Kevni92/portorbit-ships/actions/runs/48088837459), success am exakten Commit |
| Upstream-Demo-Pages | [Run 48088837310](https://github.com/Kevni92/portorbit-ships/actions/runs/48088837310), failure; keine Deploymentfreigabe ableiten |

AGENTS.md sowie project/config.md, vision.md, roadmap.md, Integrationsleitlinie, workflow.md, tools.md, ARC-Profil, Skillregister und vollständige Design-/Implementierungsplan-/Handoff-Anleitungen gelesen. requirements.md enthält historisch noch „Freigabe OFFEN“; die nachfolgende explizite Freigabe am unveränderten Commit ist im Issue belegt. Keine Anforderungsdatei geändert.

## Tatsächliche Architekturprüfung
Zielrepo enthält nur Framework-/Projektdokumente und GitHub-Vorlagen. Kein package.json, keine Runtime und keine Actions. Keine existierenden App-Tests zum Ausführen. Die geplanten App-/Build-/Testpfade werden als neu ausgewiesen.

Am fixierten Ships-Commit geprüft:
- package.json, package-lock.json, vite.lib.config.ts, tsconfig.build.json und Exporte src/core.ts/src/pixi.ts.
- README, docs/API.md, Beispiele core-headless.ts/pixi-basic.ts.
- Demo context.ts (Katalogrezept), main.ts (Input/Fokus), flight.ts (Flugbefehle/Startschiff).
- ShipGenerator, Rollen, ShipController, FixedStepClock, MovementSystem, EnergySystem und Betriebsfähigkeitskontext.
- Camera, ShipRenderer, ShipView, globale Effektexturen und relevante Upstream-Tests.

Ergebnisse: dist fehlt im Git und kein prepare; Kernexport braucht kein Pixi. Controller.fromTemplate füllt Ressourcen und Standardausrüstung, Defaultassistenz true. Bug +x/y unten, deshalb Startwinkel -PI/2. update nutzt internen 60-Hz-Akkumulator/maximal 8 Schritte und ruft Energie vor Bewegung auf. ShipRenderer.update übernimmt Kameratransformation und View-Sync. destroy räumt Views/eigenen Cache auf; globale Effektexturen sind separat freizugeben. Demo-Input ist nicht als Paket-API exportiert und muss als dünne DOM-Übersetzung im Spiel angebunden werden. Keine fachliche Bibliothekslücke für den beschriebenen Umfang festgestellt.

## Ausgeführte lokale Paketproben
Umgebung: Linux, Node v24.22.3, npm 11.19.1. Temporäre Analysecheckouts; kein Spielcode in PortOrbit angelegt und keine Quelländerung an Ships.

| Probe | Tatsächliche Ausführung / Ergebnis |
|---|---|
| Paketverfügbarkeit Pixi | npm view pixi.js@8.23.0 version lieferte 8.23.0 |
| Sauberer Quellbau A | Git-Checkout exakt 4a9bc88…; npm ci --no-audit --no-fund erfolgreich (53 Pakete, ca. 8 s); npm run build:lib erfolgreich inkl. Deklarationen |
| Pack A | npm pack --json; 55 Einträge, 209114 Bytes gepackt, 756008 Bytes entpackt; alle ESM-Chunks, Typen und MIT-Lizenz enthalten |
| Sauberer Quellbau B | Unabhängiger worktree am selben Commit mit leerem node_modules; npm ci erfolgreich (ca. 2 s), eigener build:lib und pack erfolgreich |
| Reproduzierbarkeit | Beide separat gebauten Archive bytegleich nach SHA256; zusätzlich wiederholtes pack aus A identisch |
| Isolierter Core-Consumer | Gepacktes Archiv in leerem Consumer installiert: **nur 1 Paket**, noch kein Pixi; import @starforge/ships/core ohne Browser erfolgreich |
| Startrezept | zwei Generatoraufrufe deep-equal; seed katalog-corvette-a, role corvette, size M; 41 m Länge, 15 Module, warnings=[] |
| Startzustand | fromTemplate mit Position 0/0, Winkel -PI/2, FA true; Fuel=Kapazität 220, Energie=Kapazität 600 |
| Bewegung/Ressource | 120×update(1/60), throttle=1; time 1.9999999999999978; Position x≈3.897e-15/y=-63.64234056541752; Fuel 220→218.20000000000164; Energie 600 |
| Pixi-Vertrag | pixi.js@8.23.0 installiert; /pixi importiert; Camera, ShipRenderer und destroyEffectTextures vorhanden |
| Peer-Deduplizierung | npm ls pixi.js: direkte 8.23.0 und Peer der Ships-Bibliothek deduped auf dieselbe Version |
| Kamerakonvention | Camera 1280×720, Zentrum 12/-40 → worldToScreen(12,-40)=640/360 |
| Paket-Bundle | gepackten /pixi-Einstieg mit Vite 8.4.2/PixiJS 8.23.0 vollständig für Browser gebundelt, write:false, erfolgreich |

Bewegungsprobe beweist ein korrekt angeschlossenes Bibliotheksschiff im Paketconsumer; sie ist kein vollständiger Nachweis für AC-01–28 im noch nicht implementierten Spiel. Keine Geometrie, Physik oder Ressourcenregeln neu implementiert.

### Prüfsummen
- Source package-lock.json SHA256: ce1a02e2a74db44b3e35ab7ee2899f3e561e32c24569b60957d43e7afbabf092.
- Archiv SHA256: b77c474ebd5593d9671dee936143b6cfe295fd194f91f69e09b0ef49087d32c5.
- npm SHA1 (Diagnose): b8010d2b2961a8c6b4889f4025a9a770572545fc.
- npm SRI: sha512-yz3BjagkfY4FJOJGTs/MbGm21H6OcRjrysptqxd0km0iPj6IGow9asnLv03eQxtUFGbOmnyRPS4JI+jsZ4u1kw==.
- JSON.stringify(template) SHA256 der Probe: 9c395210a86fdfc5dcf908c5a23d6c2bd4018f1853b039303f60bc2fcd47fb48. Diagnosewert des konkreten Generators, keine neue Fachanforderung/Golden-Testpflicht.

## Upstream-Evidenz und CI-Budget
GitHub-Job 147556602766 am Quellcommit lief 15:03:33–15:05:07 UTC, ca. 94 s. npm ci 3 s, Typecheck 3 s, Unit-Tests 1 s, vollständiger Build 3 s, Browserinstallation 16 s, Demo-E2E 61 s. Step-Ergebnisse über GitHub API gelesen. Das erklärt den Verzicht auf vollständige Demo-E2E in jeder Consumer-Pipeline; Consumer prüft die neuen Integrationsrisiken.

Bestehende Upstream-Tests belegen u. a. Generatorreproduzierbarkeit, Energieprioritäten/Wiederkehr, FixedStepClock/Framevergleich und Controllergrundfunktionen. Sie sind revisionsgebundene ergänzende Evidenz; keine unverifizierte Behauptung, dass alle F-001-Steuer-/Browserfälle dort bereits getestet wurden. Die gezielten PortOrbit-Integrationsfälle schließen diese Lücke.

## Browserprobe und Grenzen
Playwright 1.65.2 installiert aus dem Quell-lockfile. browsers.json: Chromium/Chrome for Testing 159.0.8154.6 Revision 1255; Firefox 159.0 Revision 1572.
Lokaler Standarddownload via npx playwright install chromium scheiterte mit HTTP 403 (cdn.playwright.dev). Ein vorhandener /usr/bin/chromium-Starter hatte keine ausführbare Binary dahinter. Dies wird nicht als erfolgreicher Browsernachweis gewertet.

Der erste zusätzliche Probeaufruf brach bereits beim Auslesen des Vite-Buildrückgabewerts ab (Array statt Einzeloutput), bevor ein Browser gestartet war. Der Aufruf wurde korrigiert; keine Produktänderung daraus.

Alternative lokale Architekturprobe erfolgreich: @sparticuz/chromium **158.0.1** nur im temporären Consumer installiert, Playwright mit dessen executablePath gestartet. Gemeldete Binaryversion **158.0.8127.0**. Das unveränderte Upstream-Beispiel examples/pixi-basic.ts wurde mit einem **nur für diese Probe geltenden** Build-Alias auf den gepackten Bibliothekseinstieg und mit dedupliziertem PixiJS gebundelt; keine PortOrbit-Runtime erstellt. Ergebnis: 1280×720-Canvas, WebGL verfügbar, genau eine Canvas vor Dispose und null danach, pageErrors=[]. Keyboard-W wurde kurz gesendet; mangels State-API des Beispiels wird daraus kein gemessener F-001-Bewegungsnachweis behauptet. Keine Silhouetten-/Sichtabnahme aus bloßem Canvasvorhandensein ableiten.

@sparticuz/chromium ist **keine** geplante Produktions- oder CI-Abhängigkeit. Der Standard-Playwright-Download und die geplante CfT-159-Binary wurden lokal nicht erfolgreich ausgeführt; dafür ist die spätere Actions-/Browserumgebung vorgesehen.

Kein PortOrbit-Spiel, keine Zielbrowserqualifikation in nativem Chrome/Firefox/Edge, keine Sichtabnahme aller 28 Kriterien und keine gemessene zukünftige PortOrbit-CI-Laufzeit. Diese Nachweise sind explizite Aufgaben für DEV/TR/AR am Implementierungs-Head. Ein erfolgreicher Bibliotheks-Smoke ersetzt sie nicht. Fehlende erforderliche Browser-/Sichtevidenz darf in der späteren technischen/fachlichen Prüfung kein Pass werden.

## Technische Planprüfung
- Fachdatei bleibt bei Blob 65f75b4…; keine neue Mechanik oder andere Bibliotheksrevision.
- Alle 28 Muss-AC im Plan mit Task und mindestens einem passenden Nachweis zugeordnet.
- Keine API erfunden; neue PortOrbit-Komponenten ausdrücklich geplant, Bibliotheksmethoden quellengeprüft.
- Paketbootstrap vor Root-npm-ci, korrekte Exporte, alle Chunks und ein Pixi-Peer berücksichtigt.
- Ein Controllerupdate, ein Kameratransform; keine zusätzliche Physik-/Ressourcenquelle.
- Fehler, Retry-Rennen, Teilcleanup, Eingabefelder/Blur, DPR und jede Minimum-Unterschreitung eingeplant.
- Testumfang risikobasiert; schnelle Pflicht-CI, gezielte Browser-/Sichtprüfung, keine Upstream-Duplikation/Quoten.
- Keine interne Featureabhängigkeit und keine Veröffentlichung/Pages-Reparatur erforderlich.
- Rollback/Dependencywechsel beschrieben. Keine offene blockierende Planentscheidung; keine Umsetzung oder Abnahme behauptet.
