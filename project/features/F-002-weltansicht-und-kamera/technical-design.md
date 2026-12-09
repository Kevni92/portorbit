# F-002 – Technical Design

Fachrevision: [cf0d7c0a35f72fb32eda539f04afdf6e524e413f](https://github.com/Kevni92/portorbit/blob/cf0d7c0a35f72fb32eda539f04afdf6e524e413f/project/features/F-002-weltansicht-und-kamera/requirements.md), Blob b8be7fb650f08aaf4c23a26753ac67f7c88e566b.
PO-Gesamtfreigabe: [Issue #2](https://github.com/Kevni92/portorbit/issues/2#issuecomment-7547826856). Historische Offen-Vermerke in der Fachdatei werden durch diesen revisionsgebundenen Beleg aufgelöst; die Datei bleibt unverändert.
Autor: Architect / ARC-F002-20261209-01, 09.12.2026.
Analysebasis: main **2df595662260d23b6cfd3de3053e50a5255788ac**; PR #9 merged, Fachblob identisch. PR #8 merged als cafcb051cea3139c36f4154bba5a494db3a99177.
Planrevision: der Commit, der dieses Dokument und [implementation-plan.md](implementation-plan.md) gemeinsam einführt; konkrete SHA im Issue/PR-Kommentar. Kanonischer Phasenstatus ausschließlich in Issue #2.

## 1. Ist-Architektur und Abhängigkeiten

F-001 ist DONE; Implementierungshead 727dd5e0e0d7481deaeabc676668fa3c57c371d6, manueller Merge af5c39e12a4d33892e783c580bf58a42deb384c6. Issue #1 enthält getrennte technische/fachliche Freigaben und Browsernachweise. Historische implementation-evidence.md beschreibt teilweise noch offene Prüfungen; maßgeblich sind die neueren headgebundenen Issue-Belege. Diese Evidenz belegt F-001, keine bereits implementierte F-002-Funktion.

| Bestehender Pfad | Tatsächlicher Befund / Konsequenz |
|---|---|
| src/game/createPlayer.ts | Standardkorvette aus katalog-corvette-a, role corvette, size M; ein Bibliothekscontroller. Unverändert. |
| src/game/GameSession.ts | Eingaben → genau ein controller.update(dt) → followAndRender(dt); dt in Sekunden, maximal 0,1. Unverändert. |
| src/render/WorldView.ts | Camera und ShipRenderer vorhanden. Direktzentrierung pro Frame, Zoomneuberechnung und Direktzentrierung bei jedem Resize; kein Starfield/Wheel. Hier integrieren. |
| src/input/FlightInput.ts | Tastatur, Fokus, Blur, Visibility und Neutralisierung vorhanden. Kein neues Keyboardmapping. |
| src/app/AppHost.ts | Start/Retry, konkurrierende Starts und Dispose bereits gekapselt. Weiterverwenden. |
| src/styles.css, src/ui/ViewportNotice.ts | Vollflächige Canvas, darüber DOM-Overlay mit pointer-events:none; Mindestgröße Breite <1280 ODER Höhe <720. Beibehalten. |
| tests/e2e/flight.spec.ts | B1 bildbasierter Dreh-/Resize-Smoke; bisherige Kommentarannahme dauerhaft zentrierten Flugs gilt nach F-002 nicht mehr. Zustandsnachweise ergänzen, keine bloßen Bildunterschiede als Flugbeleg. |
| .github/workflows/ci.yml | ci und nachgelagerter Chromium-browser, je 5 Minuten Timeout; Dokumentationspfade lösen keine CI aus. Bestehende schnelle Pflichtjobs beibehalten. |

Fixierte Abhängigkeiten unverändert: @starforge/ships 0.1.0 aus **4a9bc88193ffb544d2ac320190abd7b434436dee**, PixiJS **8.23.0**, Node **24.22.3**, npm **11.19.1**, Playwright **1.65.2**, TypeScript 5.9.3, Vite 8.4.2, Vitest 5.1.2. dependencies/ships.lock.json, Paketarchivhash, package-lock.json und prepare-ships.mjs werden nicht für dieses Feature aktualisiert. Der vorhandene reproduzierbare Paketbootstrap wird genutzt; kein floating main, kein vendoring, keine zusätzliche Kamera-/Parallax-Bibliothek.

Quellenprüfung am verbindlichen Ships-Commit: src/pixi.ts, Camera.ts, Starfield.ts, ShipRenderer.ts, ShipView.ts, GeometryCache.ts, core/model/ship.ts und component.ts, ComponentLibrary.ts, demo/src/main.ts und demo/src/sections/flight.ts sowie docs/API.md. Die Pixi-Dateien liegen unter src/pixi/. Demo-Follow/Wheel sind keine exportierten Paketmethoden: als dünne PortOrbit-Anbindung identisch übernehmen, keine Camera-Unterklasse und kein Library-Fork.

## 2. Umfang und Entscheidungen

F-002 integriert Weltansicht, Kamera, Zoom und Sternenfeld einschließlich Q07–Q09 und aller 13 Muss-AC. F-001-Physik, Ressourcen, Eingaben, Startschiff, Bibliotheksflammen, Fehler-/Retry-Verhalten bleiben gültig.

F-003 bleibt BACKLOG: kein EffectsSystem, kein zusätzlicher Staub, keine HUD-Fluginformationen, keine Änderung der Flammen. Bereits vorhandene Flammen bleiben durch ShipRenderer/ShipView einschließlich Icon-Ausblendung erhalten. Keine neuen Produktfenster, Karten, Resets, Kameramodi, Touchsteuerung oder Weltobjekte. Interaktive Fenster existieren in F-002 nur als Testfixture.

| Alternative | Entscheidung / Begründung |
|---|---|
| Direktzentrierung aus F-001 | Für regulären Flug abgelöst; erfüllt AC-02 nicht. |
| Eigenes Follow mit Feder, anderer Zeitkonstante oder Blickvorlauf | Verworfen; verändert Testflugregeln. |
| Bibliotheks-Camera plus unveränderte Demoformeln | Gewählt; kleinster Integrationsumfang, vorhandene Konventionen bleiben erhalten. |
| Radius-/AABB-Überlappung allein als Sichtbarkeitsnachweis | Verworfen; überlappende Bounds können vollständig leere Bildbereiche einschließen, besonders diagonal/bei Rotation. |
| Dauerhaft Schiffszentrum im Bild festhalten oder Zoom automatisch verkleinern | Verworfen; greift vor drohendem vollständigem Verschwinden ein bzw. verletzt Q07/Q08. |
| Sichtbarkeitsprüfung vor Ausgabe, nur im Ausnahmefall zurückzentrieren | Gewählt; normale Glättung bleibt exakt, Ausnahme leicht prüfbar, keine neue Fachregel für weichen Randabstand. |
| Globales Wheel-Handling auf window/document | Verworfen; unnötige UI-/Browserkonflikte. |
| Nichtpassiver Canvas-Wheel-Listener und native DOM-Trefferauswahl | Gewählt; UI über Canvas empfängt eigene Events, informative Overlays lassen durch. |

### Technische Entscheidungsnotiz F002-01: Sichtbarkeitsschutz

Dies ist die PortOrbit-spezifische Umsetzung der bereits freigegebenen Q07, keine neue fachliche Auswahl. In einem unterstützten Viewport wird vor jedem ausgegebenen Bild die Kandidatenkamera nach normalem Follow bzw. nach Zoom/Resize überprüft. Solange noch ein rasterisierbarer Teil des Schiffskörpers im Bild liegt, bleibt sie unverändert. Bei drohendem vollständigem Verlust wird ausschließlich camera.x/y auf die aktuelle Schiffsposition gesetzt; anschließend gilt wieder normales Follow. Ein seltenes sichtbares Nachzentrieren ist die gewählte Ausnahme, keine permanente zweite Glättung. Vollständiges Auszoomen, LOD-Override und Änderung von Controllerdaten sind ausgeschlossen.

**Geometrischer Vertrag:** Nicht nur ShipRenderer.stats.visible, v.visible, ShipView.radius, getBounds oder visual.bounds prüfen. Sie belegen nur Culling/Bounds. Der Schutz benötigt einen Schnitt mit ausgefüllter Schiffsgeometrie des aktiven LOD. Der von ShipRenderer.add/get öffentlich gelieferte ShipView besitzt den öffentlichen parts-Baum. Für Vektor liest der Adapter dessen tatsächliche Graphics-Füllpfade mit ihren realen Transformationen; für Bake liest er denselben in die aktuelle Bake eingeflossenen parts-Stand. Bei neuer Bake-Textur den Geometriestand erneut erfassen. ShipView aktualisiert Kopfstellungen nur im Vektor-LOD, sodass der beim Bake eingefrorene parts-Stand in diesem Feature nachvollziehbar bleibt; keine aus dem aktuellen Controllerwinkel erratene Kopfpose. Die separate Schiffsrotation kommt immer vom synchronisierten ShipView. Für Icon wird die vom ShipView erzeugte aktive Graphics-Füllgeometrie einschließlich seiner tatsächlichen Skalierung gelesen, keine nachgezeichnete Iconform oder nominelles Rechteck.

PixiJS 8.23.0 stellt Graphics.context.instructions und GraphicsPath.shapePath.shapePrimitives öffentlich bereit; diese Schnittstelle ist auf den vorhandenen Pin begrenzt. Keine Zugriffe auf private ShipView-Felder, feste Childindizes oder Pixi-Unterpfadimporte. Den aktiven Icon-Graphics-Knoten über den öffentlichen Baum und dessen aktive Füllpfade bestimmen; leeres overlay, unsichtbarer Schild und Flammen sind kein Körpernachweis. Füllungen mit Alpha 0 ignorieren. Der Adapter liest Darstellung, er zeichnet und simuliert nichts. Alternative neue ShapeDef-/Placement-Transformationstabellen werden dadurch vermieden. Bei späteren Waffen-/Schildeffekten aus anderen Features muss diese klare Körperauswahl revalidiert werden.

Der neu geplante VisibilityGuard clippt diese vorhandenen gefüllten Polygone gegen das Bildschirmrechteck. Auch konkave Formen, Randkontakt, Polygone mit allen Eckpunkten außerhalb bei durchlaufenden Kanten und Diagonalfälle berücksichtigen; bei Bedarf bestehende Pixi-Triangulierung verwenden, keine weitere Geometriebibliothek installieren. AABB kann nur als schnelle Vorprüfung dienen. Ein bloßer Linien-/Punktkontakt genügt nicht. Eine numerische Randtoleranz bis 1 CSS-Pixel dient ausschließlich dazu, subpixeligen vollständigen Verlust vor dem nächsten Draw zu vermeiden; keine großzügige dauerhafte Sicherheitszone. Für die feste Korvette muss ein opak gefüllter Innenpunkt am Ursprung aus den tatsächlichen Geometriedaten nachgewiesen sein: Das Zurückzentrieren liefert dann auch bei 30 px/m und gedrehtem, viewportgrößerem Schiff einen sichtbaren Körperteil. Falls dieser Integrationsvertrag am realen Paket nicht erfüllt wird, technische Rückgabe statt stiller Änderung der Anforderungen.

**Warum ein eigener kleiner Adapter:** Die Bibliothek stellt Culling bereit, aber keine Q07-Garantie. Der Schutz ist bereits explizit freigegebene PortOrbit-Orchestrierung; er ersetzt keine Rendererfunktion und erfordert keine Upstream-Änderung. Diese Integrationsgrenze und ihre Tests bleiben bei späteren Paket-/Schiffsänderungen zu revalidieren. Kein GPU-Readback und keine Offscreen-Rasterisierung pro Frame; lokal gecachte Füllgeometrie und ein Schiff begrenzen die Arbeit.

## 3. Komponenten, Daten und Framevertrag

Geplante neue PortOrbit-Dateien sind **neu**, keine bereits vorhandenen APIs:

| Komponente / Pfad | Verantwortung und Vertrag |
|---|---|
| bestehend src/render/WorldView.ts | Eigentümer von Application, einer Camera, einem ShipRenderer, einem Starfield und dem ZoomInput; Start, Resize, Framevorbereitung, Render und Cleanup. |
| neu src/render/CameraFollow.ts | Schmale testbare Anbindung der Testflug-Initialisierung, Follow- und Wheelformeln an die echte Camera; kein zweites Kameramodell. Liest Position/Dimensionen, schreibt nur Kamera. |
| neu src/render/VisibilityGuard.ts | Darstellungsadapter und Q07-Prüfung/Korrektur; liest echte Bibliotheksgeometrie/LOD, schreibt nur Camera.x/y. Keine Controllerbefehle. |
| neu src/input/ZoomInput.ts | Canvas-Wheel-Listener, passive:false, dispose idempotent; liest native Eventziele und übergibt deltaY, keine Tastatur-/Fokusänderung. |
| bestehend src/styles.css | Welt bleibt full viewport; informative Overlays pointer-events:none, interaktive Fensterwurzel pointer-events:auto einschließlich leerer Flächen. |
| neu tests/fixtures/world-view.html und world-view.ts | Separater Testeinstieg mit echtem Player, GameSession, WorldView und interaktiven/informativen DOM-Fixtures. Kein Produkt-HUD oder Produktions-Debug-Global. |

### Initialisierung und Resize (Q08)

Vor dem ersten sichtbaren Bild CSS-Viewportmaße aus bestehender viewportSize-Funktion übernehmen, Camera.resize und Starfield.resize ausführen; Kamera auf player.state.position und **einmal** Zoom = min(width,height) / max(6 × definition.dimensions.length,380). Keine Begrenzung auf 0,04–30 beim Start. Bei der unveränderten Korvette mit Länge 41 m und einem echten 10×10-CSS-Pixel-Testviewport ist der erwartete Initialzoom 10/380 ≈ 0,026315789; im Browser tatsächliche Maße aufzeichnen, nicht nur setViewportSize behaupten.

Starfield('starforge-demo', width, height) als erstes Stage-Kind in Bildschirmkoordinaten, ShipRenderer.world danach. Kein Camera.apply auf Stage oder Starfield. Worldtransform allein durch ShipRenderer.update. Starfield liegt nicht im skalierten world-Container.

Resize ändert ausschließlich Renderergröße, Camera.width/height, Starfield-Ausdehnung und ViewportNotice. **Kein** Zoomreset, kein camera.x/y-Reset, kein Controller-/Session-/Canvaswechsel. Bei auszugebendem Resizebild Q07 prüfen, falls beide Mindestmaße erreicht sind; nur dessen begründete Ausnahme darf x/y ändern. Zoom bleibt auch beim Wechsel aus sehr kleinem Startviewport unverändert. DPR/autoDensity wie F-001; Recheneinheit CSS-Pixel, keine Multiplikation der Kameraformeln mit DPR.

### Laufender Frame

1. GameSession verarbeitet bestehende Eingaben und controller.update(dt) genau einmal, wie F-001.
2. Follow-Kandidat beider Achsen: c := c + (p - c) × min(1,8 × dt). Keine Mitrotation, kein Blickvorlauf, keine Verwendung ungeclampter Tickerzeiten. Start/Resize ohne Simulationsschritt verwenden dt=0, keinen künstlichen Fortschritt.
3. ShipRenderer.update(candidateCamera,dt) synchronisiert die reale Darstellung, LOD und Culling. **Hier ist noch kein Bild ausgegeben.**
4. Q07 prüft bei unterstütztem Viewport den synchronisierten Körper vor der Pixi-Ausgabe. Wenn die Bibliothek das Spielerschiff bereits cullt oder kein rasterisierbarer Körperteil im Bild bleibt, nur camera.x/y auf die aktuelle Schiffsposition setzen. Die korrigierte Darstellung wird noch vor Draw über dieselbe Bibliothek aktualisiert. War der erste Aufruf gecullt, hat er laut ShipRenderer-Quelle kein ShipView.sync ausgeführt: Korrekturupdate mit dt. War der Körper bereits synchronisiert, Korrekturupdate mit dt=0. So wird ShipView-Zeit/Flammenanimation exakt einmal fortgeschrieben. Es gibt niemals einen zweiten controller.update.
5. Starfield.update(camera) mit endgültiger Kamera; erst danach zeichnet Pixi die Stage. Auch das erste explizite renderer.render folgt diesem Vertrag.

Im Normalfall genau ein ShipRenderer.update; ein zusätzlicher Aufruf ist ausschließlich die Q07-Ausnahme vor Draw. Die Camera.apply-Zuweisung innerhalb des zweiten Bibliotheksupdates ersetzt die Kandidatentransformation am selben world-Container, sie multipliziert keine zusätzliche Parenttransformation. Kein bereits unsichtbares Bild und keine zweite Simulations-/Animationsentwicklung. Diese Wahl vermeidet die Vorhersage privater LOD-/Bakeinternas und nutzt die wirklich synchronisierte Darstellung als Oracle. Geometrie-Caches sind an konkreten View/LOD/Bakestand gebunden.

Resize/Wheel werden synchron in den Viewzustand übernommen; falls unmittelbar gerendert wird, denselben Vorbereitungsweg mit dt=0 nutzen. Keine unabhängigen requestAnimationFrame-Schleifen. Der Simulationstakt und die F-001-dt-Begrenzung ändern sich nicht.

### Mausrad und UI (Q09)

Auf einem an die Welt gelieferten Wheel-Ereignis preventDefault ausführen und unmittelbar zoom := min(30,max(0,04,zoom × exp(-deltaY × 0,0015))). deltaY unverändert wie Testflug, keine deltaMode-Normalisierung, keine Zoomglättung, kein Mausanker, keine neue Modifikatortastenlogik. Extrem große endliche Deltas werden von der Formel auf die Grenzen geführt. Ein Initialwert unter 0,04 bleibt bis zu dieser Aktion bestehen; auch positives deltaY darf dann auf 0,04 springen. camera.x/y bleiben durch den Zoom selbst unverändert, vorbehaltlich Q07 vor Bildausgabe.

Native DOM-Hit-Auswahl entscheidet: Über freier Canvas sowie pointer-events:none-Hinweisen erreicht das Ereignis die Canvas. Über interaktiver UI-Wurzel und all ihren Flächen erreicht es diese UI; Canvas ist ihr Geschwister unter dem Overlay und liegt nicht im Bubblingpfad. Der Canvas-Handler prüft zusätzlich den Eventpfad auf Canvas-Zugehörigkeit und unternimmt bei fremden Ereignissen nichts. Kein globaler Listener, der aus Scrollgrenze oder defaultPrevented auf Weltzuständigkeit schließt. UI-Wurzel bleibt pointer-events:auto auch ohne Scrollfunktion; informative Nachfahren dürfen innerhalb eines interaktiven Fensters kein Loch zur Welt herstellen. Bei transparentem Hinweis vor interaktivem Fenster wird die darunter tatsächlich bedienbare UI getroffen. Im UI keine preventDefault-/stopPropagation-Pflicht für F-002; normale UI-/Browsereingaben gelten. Auch ctrl/meta-Rad auf Welt wird unterbunden, soweit an die Anwendung geliefert. Synthetisches dispatchEvent belegt Listenerlogik, echte page.mouse.wheel-Eingabe belegt Browserrouting.

### Sternfeld und LOD

Drei unveränderte Starfield-Ebenen: Parallax 0,02 / 0,06 / 0,14; Texturen 512 / 512 / 1024, Sternzahlen 260 / 90 / 40. Update durch die Bibliothek: tilePosition je Achse = -cameraPosition × parallax × 10 × clamp(sqrt(zoom),0,15,3). Keine eigene Zeit-/Schub-/Rotationskomponente, keine zusätzliche Texturskalierung. Bewegungsnachlauf nach Bremsung und Musteränderung beim Zoom abseits Ursprung sind Referenzverhalten.

ShipRenderer-Standard: projizierte Länge <10 px Icon, ab 10 bis <160 Bake, ab 160 Vektor. Grenzen selbst und je eine Seite prüfen; für die Korvette Zooms aus realer Länge berechnen, nicht gerundete Bildschirmgrößen raten. Maßstab verändert keinen Controllerzustand. Gleiche kontrollierte Simulationsschritte mit/ohne Zoom/Resize müssen gleiche Controllerdaten liefern; reale Zeitentwicklung nicht fälschlich als Zoom-Nebenwirkung werten.

## 4. Lebenszyklus, Fehler, Sicherheit und Performance

Ein Owner je Ressource, auch bei Teilinitialisierung: Wheel entfernen, Ticker stoppen/Handler lösen, Resize entfernen, Starfield aus Stage lösen und **genau einmal Starfield.destroy()** (zerstört seine eigenen drei Texturen), ShipRenderer entfernen/destroy, Controller gemäß F-001 entsorgen, destroyEffectTextures, danach Application.destroy. Reihenfolge von Controller/Renderer aus F-001 erhalten; keine bereits zerstörten Stage-Kinder nochmals rekursiv zerstören. Fehler vor abgeschlossenem Starfield-Konstruktor können noch keinen vollständigen Owner liefern; fault injection der verfügbaren Allokationsgrenzen und nachvollziehbare Cleanup-Verantwortung einplanen, statt für unbekannte Objekte private Felder auszulesen. Bei bestätigtem Bibliotheksleck Upstream/Architect-Rückgabe, kein stilles Vendor-Patching.

Neue Listener nur nach erfolgreicher Konstruktion bzw. sofort mit registriertem Disposer; Retry darf weder doppelt zoomen noch alte Texturen/Handler behalten. Vor Pixi-Init weiter kein Zugriff auf den Canvas-Getter. Starfield-/Viewfehler gelangen an bestehenden verständlichen Startfehler mit Retry. Keine neuen Persistenz-, Netzwerk-, Berechtigungs- oder Benutzerdatenflüsse; Tests hängen keine Debug-Setter in die normale Produktseite.

Starfield nur einmal erzeugen, resize ändert Ausdehnung und erzeugt keine neuen Texturen. Update pro Frame einmal. Q07-Daten je Geometrie-/LOD-/Bakestand cachen, Clipping nur eines Spielerschiffs, früh beenden beim ersten sicheren sichtbaren Füllstück. Kein Testen aller Bibliotheksinternas und keine kontinuierlichen Screenshot-/GPU-Auslesungen in der Runtime. Zielbudget der Ergänzung: auf dokumentierter Referenzumgebung nach Warmup bei 1280×720 und 1600×900 p95 höchstens 2 ms CPU pro Frame für Follow+Guard+Starfield-Anbindung; Stichprobe von 300 Frames, kein hardwareunabhängiges Fach-AC und kein flakiger Pflicht-CI-Benchmark. Bei Überschreitung Profil/Hotspot untersuchen und technische Entscheidung dokumentieren; Q07 niemals deaktivieren, um ein Budget zu erreichen.

## 5. Migration, Rollback und Erweiterungsgrenze

Keine Datenmigration/Saveformate oder Dependencyupdates. Ein Featurebranch auf fixierter Planrevision; keine F-003-Arbeit. Technischer Rollback über gesonderten Revert-PR zur letzten F-001-Ansicht, ausschließlich manuell durch PO zu mergen. Das würde F-002 zurückstellen, gilt nicht als erfüllte F-002-Abnahme. Kein direkter Standardbranchwrite.

Ein späteres Schiff, LOD-/Pixi-/Ships-Update oder neue visuelle Zielwinkel invalidiert den Geometrievertrag des Guards und benötigt gezielte Revalidierung. Interaktive UI aus F-003/später muss die hier festgelegte DOM-Hitgrenze übernehmen; dafür ist keine eigene UI-Komponentenbibliothek erforderlich.

## 6. Schlanke Testmatrix, Prüfzeitpunkte und Budgets

Alle folgenden Prüfungen sind **geplant**, keine in dieser Architect-Phase ausgeführten Laufzeittests. Keine Testanzahl-/Coveragequote, kein automatisierter Einzeltest je AC.

| Nachweisgruppe | Umfang / Oracle | Zeitpunkt / Ausführender | Budget ohne Erstinstallation |
|---|---|---|---|
| R – Quellen-/Diffreview | Fachblob, Paketpin/-hash, reale Imports, Demoformeln, ein Controllerupdate/Worldtransform, keine Scopeausweitung; Cleanup und Geometrieadapter | DEV vor PR, TR am finalen Head | 10–15 min Review, keine CI |
| I1 – Camera/Resize/Wheel | Echte Camera, exakte Start-/Follow-/Radformeln, Grenzen/Gegenrichtung, dt=0/1/60/0,1; Initialzoom unter 0,04 bis erster Radaktion, Resize erhält Zoom/Follow | DEV während Arbeit, schnelle ci bei Produktänderung | neue Tests zusammen <5 s, gesamte npm test Ziel <15 s |
| I2 – Sichtbarkeit und Isolation | Geometrieschnitt inkl. diagonal/Rotation/Anschnitt, großer Rumpf, Berührung ohne Fläche, Kanten durch Bild, LOD-Grenzen; Guard bleibt ohne Gefahr inaktiv. Kontrollierte Controllerläufe mit/ohne Ansichtsaktionen identisch | DEV während Guardarbeit, ci; TR liest Oracles | zusammen mit I1 |
| I3 – Lifecycle/Input | Welt-Wheel einmal, UI unangetastet, Dispose/Retry ohne doppelte Handler, bestehende App-/FlightInput-Regression, Starfield-Owner | ci und DEV bei Integration | zusammen mit I1 |
| B1 – zusammenhängender Flug | Echter Produkt-/Fixturebuild: Start, regulärer/diagonaler Flug, W/S/Q/E/D/F/X, Drift/Bremsung, Zoom bis beide Limits und zurück, LOD, Nachlauf, Stationarität/Rotation; Ansichtszustand plus Screenshots | Chromium in bestehender browser-CI; DEV/TR | gesamte Browser-CI inkl. vorhandener B1/B2 Ziel <60 s Testzeit |
| B2 – Resize und Wheelkontext | Initial/gewählter Zoom über 1280×720→1600×900→1279×720→1280×719→1279×719→1280×720; zusätzlicher 10×10-Neustart→1280×720→erste Radaktion. UI-Scroll, Scrollgrenze, nichtscrollendes Fenster, Überlappungen, Hinweis, Modifikator, Wechsel zur Welt | Chromium browser-CI | mit B1 |
| B3 – Q07 Frameprüfung | Kurze deterministische High-Zoom-Folge bei 30 und Richtungswechsel/Seitenschub/Resize/gleichzeitigem Wheel; pro tatsächlich gezeichnetem Frame gefüllte Schiffsdarstellung und Kamera-/Guarddaten aufzeichnen. Gegenfall ohne Gefahr bleibt normale Glättung | Chromium-CI, gezielte Wiederholung TR | mit B1; keine minutenlange Fahrt bis zum Grenzfall |
| Q – Zielbrowserqualifikation | Repräsentativer kombinierter B1/B2/B3-Ablauf in **Firefox**, echtem **Google Chrome (channel chrome)** und **Microsoft Edge (channel msedge)**; Pixel-/Geometriesichtkontrolle, echte Radeingaben, Q07 und Retry | einmal am zur Freigabe angebotenen Produkt-/Test-Head; erneut nur bei relevantem Delta; DEV oder TR, TR prüft Evidenz | Testzeit Ziel ≤3 min über drei Browser; Sichtreview 10–15 min |
| V – visuelle Spezialnachweise | Seedvergleich zweier neuer Starfield-Instanzen gleicher Kamera/Zoom/Viewport im selben Browser/DPR, drei Layer/Versatz und Randabdeckung; Stillstand, reine Rotation, Zoom abseits Ursprung; LOD um 10/160; Q07-Anschnitt | gemeinsam mit B/Q, AR bewertet headgebundene Bilder/Protokolle | kein separater Vollregressionslauf |
| P – Performance-Stichprobe | Warmup und 300 Frames, View-CPU-Messung, Textur-/Listeneranzahl über Resize/Retry; keine stetige Cachezunahme | einmal DEV am fertigen Guard, gezielt bei Regression | ≤2 min Messung/Diagnose |

Pflicht-CI: bestehendes npm run setup, typecheck, npm test, build, npm ls pixi.js; danach bestehender Chromiumjob mit Dist-Artefakt und gezielten Weltfällen. Ziel warm: ci ≤60 s, browser ≤120 s inkl. Setup; zusammen ≤180 s. Bestehende harte 5-Minuten-Timeouts je Job bleiben. Kalter Quellbau/Browserinstallation separat messen; kein stilles Auslassen fehlgeschlagener Checks bei Budgetüberschreitung. Keine vollständige Ships-Demo-E2E oder Drei-Browser-Vollmatrix bei jedem Commit. Die erstmalig integrierte F-002-Ansicht ist ein relevantes Browserrisiko, daher Q vor ACCEPTANCE erforderlich.

Playwright 1.65.2 und Lockfile unverändert. Chromium in Pflicht-CI ist Smoke, kein Ersatz für Chrome/Edge. Vorhandene PLAYWRIGHT_CHROMIUM_EXECUTABLE-Umgehung darf Zielbrowserprojekte nicht überschreiben. Firefox-Binary durch Playwright-Pin, Chrome/Edge reale installierte stabile Binaries; genaue browser.version(), OS-Version, Head, Befehle, Datum, DPR und Viewport in Evidenz. Linux/headless zulässig entsprechend F-001-Qualifikation; kein Windowsnachweis behaupten. Keine fachliche Browserunterstützung auf eine konkrete historische Patchversion reduzieren.

### Nachweisqualität und Toleranzen

- Formeln/Zustandsisolation mit deterministischem dt und Eingaben, Fließkomma-Vergleich absolute/relative Toleranz 1e-9; Bildschirmpositionen ≤0,5 CSS-Pixel, Q07-Guard numerische Kantenreserve höchstens 1 CSS-Pixel.
- Follow nicht aus Schiffszentrierung behaupten: vor/nach Kamera und echte Controllerposition protokollieren; Gefahr=false verlangt Formelgleichheit. Gefahr=true verlangt nur erlaubte x/y-Korrektur, unveränderte Zoom-/LOD-/Controllerdaten.
- B3 prüft jeden vom Fixture ausgegebenen Frame, einschließlich des ersten nach Wheel/Resize; kein Nachweis ausschließlich durch Endbild oder v.visible. Testharness darf Ticker kontrollieren und echte controller.update-Schritte auslösen; Produkt-Runtime bleibt ohne Debugsteuerung.
- Pixelnachweis von Schiffskörper vor Sternenhintergrund durch separate Testaufnahme desselben Renderframes ohne Hintergrund oder eindeutig aus Bibliotheksgeometrie abgeleiteten Körpermaskenvergleich; Flammen oder Sterne im Crop genügen nicht. Solche Diagnoseaufnahmen sind nur Tests, kein Runtime-Readback.
- Sternvergleich im selben Browser/Renderer/DPR, identische Kamera/Viewport/Zoom. Keine Crossbrowser-Pixelgleichheit und keine golden Images über GPU-/OS-Grenzen fordern. Layerdaten plus aussagekräftige Sichtbilder verwenden.
- Fortschritt trotz Hinweis durch dieselbe Session-/Controller-/Canvasidentität und wachsende time/geeignete Positionsänderung belegen. Zustandsverlust nicht allein aus Canvasidentität ausschließen.
- Frühere F-001-Runs 48136044881 und 48149581166 sowie Issue-Reviewbelege sind Ausgangsevidenz; sie testen kein neues F-002-Verhalten. F-001-Physiktests weiter ausführen, keine erneute separate Bibliotheks-Testkampagne.

### Vollständige AC-Zuordnung

| Muss-AC | Implementierungsentscheidung | Nachweis |
|---|---|---|
| F-002-AC-01 | einmalige Initialisierung, Kamera vor Erstbild zentriert | I1, B1 |
| F-002-AC-02 | Demo-Follow min(1,8dt), Ausnahme nur Q07 | I1/I2, B1/B3 |
| F-002-AC-03 | unmittelbare Radformel um Kamerazentrum, Welt-Default blockiert | I1/I3, B1/B2 |
| F-002-AC-04 | Radgrenzen 0,04/30, Gegenrichtung, Q08-Ausnahme | I1, B1/B2 |
| F-002-AC-05 | Standard-LOD unverändert, Controllerisolation | R, I2, B1/V |
| F-002-AC-06 | Starfield im Screen-Layer, finaler Kamerastand, Resize | R, B1/B2/V |
| F-002-AC-07 | kein Zeit-/Rotationsantrieb im Sternenfeld | R, B1/V |
| F-002-AC-08 | Seed starforge-demo, zwei neue gleiche Instanzen | R, V |
| F-002-AC-09 | Resize ohne Kamera-/Zoomreset, gleiche Session, Mindestoverlay | I1/I3, B2/B3 |
| F-002-AC-10 | gepinnte Bibliotheksintegration, nur autorisierte Adapter | R, vorhandener Paketvertrag, B/V |
| F-002-AC-11 | gefüllte Geometrie vor Ausgabe, nur x/y-Korrektur | I2, B3/Q/V |
| F-002-AC-12 | ungeklemmter Kleinstviewportstart bis erste Welt-Radaktion | I1, B2/Q |
| F-002-AC-13 | native Trefferfläche, keine doppelte UI-/Weltaktion | I3, B2/Q |

## 7. Risiken, Gates und technische Selbstprüfung

| Risiko / Abhängigkeit | Behandlung / Verantwortlich |
|---|---|
| Q07-Radiusüberlappung ohne sichtbare Pixel; Diagonal-/Rotationsfehler | Füllpolygonprüfung und unabhängiger Frame-/Pixeloracle; DEV, danach TR. |
| Shape-/Bake-/Iconadapter wird zu groß oder unterstellt nicht öffentliche API | Öffentliche gepinnte Pixi-/Ships-Daten verwenden, Guard isolieren/cachen. Reale Paketprüfung als erster Implementierungsschritt; kein Library-Patch ohne Rückgabe. |
| Doppelte Render-/Simulationsschritte zur Korrektur | Genau ein Controllerupdate; synchronisierter Kandidat vor Draw prüfen, ausschließlich bei Q07 zusätzliches Rendererupdate ohne zweite Animationsentwicklung. |
| Resize setzt Zoom oder Nachlauf zurück | Start von Resize trennen, Q08 als Sequenz incl. winziger Startfläche prüfen. |
| Wheel erreicht UI und Welt oder Browserzoom | Canvas-only passive:false, native Hit-Auswahl, echte Browserereignisse/Modifikator und Scrollgrenzen prüfen. |
| Starfield-textures/Listener nach Retry übrig | Ownership und Cleanup im Erfolgs-/Fehlerpfad, reale Regression und Teilinitialisierungstest. |
| Zielbrowserinstallation/Artefakte fehlen | Q nicht als bestanden markieren; vor Freigabe fehlenden Nachweis in geeigneter Work-/Actions-Umgebung erzeugen. |
| main/Head bewegt sich oder Dokumentations-PR noch ungemergt | Fixierte Planrevision verwenden, Delta revalidieren. Plan darf auf Branch verfügbar sein; kein automatischer Merge als Implementierungsvoraussetzung. |
| config.md enthält alte OFFEN-Toolchainfelder | Tatsächliche package.json/Lockfiles/CI sind Quellen der analysierten Ist-Toolchain; keine unaufgeforderte Dokumentbereinigung in F-002. |

Technische Plan-Selbstprüfung: 13/13 Muss-AC mit Entscheidungen und passenden Oracles erfasst; Q07/Q08/Q09 explizit, F-003 abgegrenzt, reale/neue Pfade getrennt, Paket-/Physikpin unverändert, Integration/Fehler/Cleanup/Budgets/Rollback geplant. Keine offene fachliche Frage und kein bekannter blockierender Planentscheid. Die geplanten Integrations-/Browserproben bleiben Implementierungsarbeit; hier wurde kein Produktverhalten abgenommen.

Übergabegate zum Developer: beide Dokumente im selben unveränderlichen Commit verfügbar, Issue verlinkt Planrevision, offene blockierende Fragen = 0, Claim abgeschlossen. Dokumentations-PR offen lassen, manuelle Integration durch PO; Developer darf wie bei F-001 auf der fixierten Planrevision beginnen, ohne main zu verändern. Nach Produktimplementierung getrennte Technical Review und Acceptance am identischen finalen Head, notwendige CI grün, erst danach manuelle Feature-Merge-Übergabe. Dokumentationsmerge ist keine Feature-Abnahme.

Für diesen reinen Dokumentationsdelta genügen Quellen-/Traceability-/Diffprüfung; kein Produktbuild oder Browsertest erforderlich. PR-Head, Base, Konflikte, Reviews/Threads, Actions/Checks und Branchregeln bei der konkreten Übergabe erneut prüfen und Ergebnisse im Kommentar festhalten. Selbstprüfung des Architect ist keine unabhängige Technical Review der späteren Implementierung. Kein Agenten-Merge/Auto-Merge und kein Issue-Autoclose.
