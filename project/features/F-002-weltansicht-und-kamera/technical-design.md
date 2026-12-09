# F-002 – Technical Design

Fachrevision: [cf0d7c0a35f72fb32eda539f04afdf6e524e413f](https://github.com/Kevni92/portorbit/blob/cf0d7c0a35f72fb32eda539f04afdf6e524e413f/project/features/F-002-weltansicht-und-kamera/requirements.md), Blob b8be7fb650f08aaf4c23a26753ac67f7c88e566b.
PO-Gesamtfreigabe: [Issue #2](https://github.com/Kevni92/portorbit/issues/2#issuecomment-7547826856). Historische Offen-Vermerke in der Fachdatei werden durch diesen revisionsgebundenen Beleg aufgelöst; die Datei bleibt unverändert.
Technische Rückgabe: Architect / ARC-F002-20261209-02, 09.12.2026. Befund aus der [Developer-Rückgabe](https://github.com/Kevni92/portorbit/issues/2#issuecomment-7550532122).
Analysebasis: main **5f0e1f390758b191cb7822c70896608c50753aa1**, manueller Merge von [PR #10](https://github.com/Kevni92/portorbit/pull/10). Bisherige Design-/Planrevision **54a7b2c44a12729fc44f122790cdd2af14772856**. Dateistand beider Commits identisch.
Rückgaberevision: gemeinsamer Commit dieses Dokuments und des [Implementierungsplans](implementation-plan.md). Der öffentliche Geometrievertrag für Q07 ist offen und blockiert die Implementierungsübergabe. Der kanonische Phasenstatus steht in Issue #2.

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
| Sichtbarkeitsprüfung vor Ausgabe, nur im Ausnahmefall zurückzentrieren | Bedingter Entwurf. Die normale Glättung bleibt exakt. Der dafür benötigte Darstellungsvertrag ist offen (F002-01). |
| Globales Wheel-Handling auf window/document | Verworfen; unnötige UI-/Browserkonflikte. |
| Nichtpassiver Canvas-Wheel-Listener und native DOM-Trefferauswahl | Gewählt; UI über Canvas empfängt eigene Events, informative Overlays lassen durch. |

### F002-01 – Q07-Sichtbarkeit und offener Darstellungsvertrag

In unterstützten Viewports bleibt der Kandidat nach regulärem Follow beziehungsweise nach Zoom oder Resize erhalten, solange ein rasterisierbarer gefüllter Teil der aktiven Schiffsdarstellung im Weltbereich liegt. Der bedingte Entwurf setzt bei drohendem vollständigem Verlust ausschließlich die Kamerakoordinaten auf die Schiffsposition. Auch für diese korrigierte Ausgabe wäre ein gefüllter, rasterisierbarer Bereich am Schiffszentrum für alle aktiven LODs der festen Korvette zu belegen. Zoom, Bibliotheks-LOD und Controllerzustand bleiben wie fachlich freigegeben. Bounds und Radius können eine Vorprüfung liefern. Überlappende Bounds schließen vollständig leeren Bildraum in konkaven, gedrehten und schräg angeschnittenen Fällen ein.

**Korrektur der bisherigen Designrevision.** Das aus dem Lockfile aufgelöste npm-Archiv [pixi.js 8.23.0](https://registry.npmjs.org/pixi.js/-/pixi.js-8.23.0.tgz) wurde gegen die SHA-512-Integrität in `package-lock.json` geprüft. `lib/scene/graphics/shared/GraphicsContext.d.ts:97–98` markiert `instructions` als `@internal`. Auch `GraphicsInstructions` und seine Fill-/Stroke-Typen sind dort intern. `Graphics.context` liefert zwar einen Kontext, aber keinen öffentlichen Zugriff auf dessen gefüllte Pfade. `instruction.data.path.shapePath.shapePrimitives` setzt bereits den Zugriff auf diese internen Daten voraus. Ein enger Versionspin ändert die API-Einstufung nicht. Die [öffentliche GraphicsContext-Referenz](https://pixijs.download/v8.23.0/docs/scene.GraphicsContext.html) und die Paketimplementierung belegen einen Punkttest (`containsPoint`), der auch Strokes berücksichtigt und die Füll-Alpha nicht prüft. Stichproben an Punkten können einen schmalen positiven Schnitt übersehen und liefern keinen vollständigen Flächentest.

| Aktiver LOD | Öffentliche Daten im Pin | Fehlender Nachweis |
|---|---|---|
| Vektor | `ShipRenderer.add/get` liefert `ShipView` mit `lod` und `parts`. Dessen Pixi-Teilbaum liefert die realen Knotentransformationen. `ComponentLibrary`, `ComponentGeometry` und `ShapeDef` beschreiben die Eingabepolygone. `ShipRendererOptions.cache` erlaubt, über `GeometryCache.get` Eingaben an Kontexte zu binden. | Keine öffentliche Auflistung der tatsächlich gezeichneten Füllungen. Eine Zuordnung aus Cache-Eingaben wäre beim bestehenden High-Detail-Vektorpfad näher zu prüfen. Sie müsste Base/Head, Spiegelung, animierte Pose, Alpha und Cache-Identität belegen; die Eingabedaten lösen Bake und Icon nicht. |
| Bake | `ShipView.lod` meldet `baked`. Ships rendert `parts` per `generateTexture` in ein Sprite und erneuert es nach eigenen Regeln. | Sprite, Bake-Revision, erfasste Pose und tatsächliche gefüllte Texturabdeckung sind über Ships nicht öffentlich identifizierbar. Der sichtbare Bake kann von einer zuvor aufgenommenen Vektorpose stammen. Aktuelle `parts` oder Sprite-Bounds belegen weder diese Momentaufnahme noch Deckung nach Rasterung und Filterung. |
| Icon | `ShipView.lod` meldet `icon`. Ships setzt Skalierung und zeichnet Füllung und Kontur selbst. | Icon-Knoten und Körperkontur haben keinen öffentlichen Ships-Vertrag. Öffentliche Pixi-Child-Iteration benennt keine Körperrolle. Der Nachbau der fest kodierten Iconform oder das Finden eines vermeintlich passenden Kindes per Reihenfolge, Typ oder Label übernimmt und verfestigt interne Details. |

Quellen am Ships-Pin: [Paketexporte](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/pixi.ts), [ShipView](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/pixi/ShipView.ts#L48-L69) mit [LOD/Bake](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/pixi/ShipView.ts#L228-L267), [ShipRenderer](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/pixi/ShipRenderer.ts#L157-L190), [GeometryCache](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/pixi/GeometryCache.ts#L22-L41) und [Core-Geometrie](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/core/model/component.ts#L27-L83).

`ShipRenderer.update` cullt vor `setLod` und `sync`. `visible=false` belegt daher ein aktuell ausgelassenes Bildobjekt, aber weder einen synchronisierten LOD noch einen exakten geometrischen Ausschnitt. Gerade die Icon-Mindestskalierung kann größer ausfallen als die aus dem Welt-Radius abgeleitete Projektion. Ein späterer Vertrag muss reguläres Culling und einen Q07-Eingriff getrennt nachweisen. Sternenfeld, Flammen, Schild, Overlay, Kontur allein und geometrische Punkt-/Linienberührung belegen keinen gefüllten Körperbereich.

#### Optionen für den Product Owner

| Option | Folgen und Voraussetzungen |
|---|---|
| A – Öffentlichen Vertrag upstream beauftragen (Architect-Empfehlung) | Ships könnte die gefüllte Darstellung des synchronisierten Views öffentlich und lesend bereitstellen. Der Vertrag müsste Körperrollen, Transformationen, Opazität, aktives Icon samt Maßstab, konkrete Bake-Abdeckung samt Revision/Abbildung und den Culling-Zustand abdecken. Daten an der tatsächlichen Erzeugung erfassen, vorhandenen Renderer weiterverwenden. Vor einer Umsetzung sind ein separater Auftrag für Ships und danach eine ausdrücklich autorisierte, versionierte Änderung des Ships-Pins in PortOrbit nötig. Q07 und alle Muss-AC können als Ziel bestehen bleiben. Der derzeitige Pin bietet diesen Vertrag noch nicht. |
| B – Machbarkeit einer öffentlichen Pixi-Pixelabfrage bei aktuellem Pin prüfen | Die [Pixi Extract-API](https://pixijs.download/v8.23.0/docs/rendering.ExtractSystem.html) kann Container oder Texturen mit einem Ausschnitt auslesen. Das liefert Rasterdaten, keinen Geometrievertrag. Ein gesonderter technischer Auftrag müsste zeigen, dass der vorhandene Renderer den echten aktiven Körper vor Ausgabe mit identischem Transform, DPR, Filterung und Bake-Stand isoliert prüfen kann, ohne private Kinder, Flammen oder andere Pixel mitzuzählen und ohne Zeichnungs- oder Animationszustand zu ändern. GPU-Synchronisation, Latenz, Speicher, Zielbrowser und Worst Case an der Kante hätten eigene Mess- und Abbruchkriterien. Ein Runtime-Readback wäre eine Änderung des bisherigen Performanceentwurfs. Die heutige Quellenprüfung belegt die Extract-API, keine belastbare Lösung. |
| C – Feature mit aktuellem Pin zurückstellen | Erhält Fachrevision und Paketstand. F-002 und davon abhängige Arbeit warten auf eine tragfähige Schnittstelle oder einen gesonderten PO-Auftrag. Ein später gewünschter Wechsel zu einer konservativeren Näherung, einer früheren Zentrierung oder anderen Zoom-/LOD-Regeln würde eine neue fachliche Abstimmung mit BA, revisionsgebundene PO-Freigabe und Replanung erfordern. |

Die Auswertung von Pixi-Interna, das Kopieren der Ships-Zeichenregeln und ein Radius-PASS scheiden für diese Rückgabe aus. Kein Pfad ist zur Umsetzung freigegeben. Für A legt Kevin zuerst fest, ob er einen separaten Upstream-Auftrag und eine spätere Pinrevision überhaupt zulässt. Alternativ kann er B als begrenzte Machbarkeitsprüfung beauftragen oder C wählen. Der Architect fixiert erst nach belegtem Vertrag einen ausführbaren Plan.

## 3. Komponenten, Daten und Framevertrag

Geplante neue PortOrbit-Dateien sind **neu**, keine bereits vorhandenen APIs:

| Komponente / Pfad | Verantwortung und Vertrag |
|---|---|
| bestehend src/render/WorldView.ts | Eigentümer von Application, einer Camera, einem ShipRenderer, einem Starfield und dem ZoomInput; Start, Resize, Framevorbereitung, Render und Cleanup. |
| neu src/render/CameraFollow.ts | Schmale testbare Anbindung der Testflug-Initialisierung, Follow- und Wheelformeln an die echte Camera; kein zweites Kameramodell. Liest Position/Dimensionen, schreibt nur Kamera. |
| bedingt neu src/render/VisibilityGuard.ts | Geplanter Q07-Schutz nach Freigabe des Darstellungsvertrags. Liest die aktive Darstellung und schreibt ausschließlich Camera.x/y. |
| neu src/input/ZoomInput.ts | Canvas-Wheel-Listener, passive:false, dispose idempotent; liest native Eventziele und übergibt deltaY, keine Tastatur-/Fokusänderung. |
| bestehend src/styles.css | Welt bleibt full viewport; informative Overlays pointer-events:none, interaktive Fensterwurzel pointer-events:auto einschließlich leerer Flächen. |
| neu tests/fixtures/world-view.html und world-view.ts | Separater Testeinstieg mit echtem Player, GameSession, WorldView und interaktiven/informativen DOM-Fixtures. Kein Produkt-HUD oder Produktions-Debug-Global. |

### Initialisierung und Resize (Q08)

Vor dem ersten sichtbaren Bild CSS-Viewportmaße aus bestehender viewportSize-Funktion übernehmen, Camera.resize und Starfield.resize ausführen; Kamera auf player.state.position und **einmal** Zoom = min(width,height) / max(6 × definition.dimensions.length,380). Keine Begrenzung auf 0,04–30 beim Start. Bei der unveränderten Korvette mit Länge 41 m und einem echten 10×10-CSS-Pixel-Testviewport ist der erwartete Initialzoom 10/380 ≈ 0,026315789; im Browser tatsächliche Maße aufzeichnen, nicht nur setViewportSize behaupten.

Starfield('starforge-demo', width, height) als erstes Stage-Kind in Bildschirmkoordinaten, ShipRenderer.world danach. Kein Camera.apply auf Stage oder Starfield. Worldtransform allein durch ShipRenderer.update. Starfield liegt nicht im skalierten world-Container.

Resize ändert ausschließlich Renderergröße, Camera.width/height, Starfield-Ausdehnung und ViewportNotice. **Kein** Zoomreset, kein camera.x/y-Reset, kein Controller-/Session-/Canvaswechsel. Bei auszugebendem Resizebild Q07 prüfen, falls beide Mindestmaße erreicht sind; nur dessen begründete Ausnahme darf x/y ändern. Zoom bleibt auch beim Wechsel aus sehr kleinem Startviewport unverändert. DPR/autoDensity wie F-001; Recheneinheit CSS-Pixel, keine Multiplikation der Kameraformeln mit DPR.

### Laufender Frame

Bedingter Integrationsentwurf. Schritt 4 und die Korrektursequenz hängen am offenen F002-01-Vertrag.

1. GameSession verarbeitet bestehende Eingaben und controller.update(dt) genau einmal, wie F-001.
2. Follow-Kandidat beider Achsen: c := c + (p - c) × min(1,8 × dt). Keine Mitrotation, kein Blickvorlauf, keine Verwendung ungeclampter Tickerzeiten. Start/Resize ohne Simulationsschritt verwenden dt=0, keinen künstlichen Fortschritt.
3. ShipRenderer.update(candidateCamera,dt) synchronisiert die reale Darstellung, LOD und Culling. **Hier ist noch kein Bild ausgegeben.**
4. Q07 prüft bei unterstütztem Viewport den synchronisierten Körper vor der Pixi-Ausgabe. Den Fall eines von Ships ausgelassenen Draws und den exakten Verlust der Körperfläche getrennt beurteilen. Für die belegte Q07-Ausnahme nur camera.x/y auf die aktuelle Schiffsposition setzen. Die korrigierte Darstellung wird noch vor Draw über dieselbe Bibliothek aktualisiert. War der erste Aufruf gecullt, hat er laut ShipRenderer-Quelle kein ShipView.sync ausgeführt: Korrekturupdate mit dt. War der Körper bereits synchronisiert, Korrekturupdate mit dt=0. So wird ShipView-Zeit/Flammenanimation exakt einmal fortgeschrieben. Es gibt niemals einen zweiten controller.update.
5. Starfield.update(camera) mit endgültiger Kamera; erst danach zeichnet Pixi die Stage. Auch das erste explizite renderer.render folgt diesem Vertrag.

Im Normalfall genau ein ShipRenderer.update; ein zusätzlicher Aufruf ist ausschließlich die Q07-Ausnahme vor Draw. Die Camera.apply-Zuweisung innerhalb des zweiten Bibliotheksupdates ersetzt die Kandidatentransformation am selben world-Container, sie multipliziert keine zusätzliche Parenttransformation. Kein bereits unsichtbares Bild und keine zweite Simulations-/Animationsentwicklung. Der spätere Vertrag muss den tatsächlich synchronisierten View und bei Bake die tatsächlich aktive Momentaufnahme liefern. Caches gehören zu genau diesem View, LOD und Bakestand.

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

Die Quellenprüfung G0 ist für den aktuellen Pin durchgeführt und am öffentlichen Q07-Vertrag gescheitert. Laufzeitprüfungen und Produktnachweise sind geplant. I2, B3 und der Q07-Anteil von Q/V/P setzen G0 voraus. Die frühere Prototypprüfung aus der Developer-Rückgabe liefert keine headgebundene Produkt- oder Abnahmeevidenz.

| Nachweisgruppe | Umfang / Oracle | Zeitpunkt / Ausführender | Budget ohne Erstinstallation |
|---|---|---|---|
| G0 – Öffentlicher LOD-Körpervertrag | Quellen-/Deklarationsprüfung für den exakten Pin, öffentlich benannte Körperdaten, tatsächlicher Bake-Stand, Icon-Maßstab, Culling und gefüllter Innenbereich am Rückkehrzentrum. Aktueller Befund: BLOCKER gemäß F002-01. | Architect vor Implementierungsfreigabe. T-01 bestätigt freigegebenen Vertrag am installierten Paket. | gezielte Vertragsprüfung, keine zusätzliche Pflichtmatrix |
| R – Quellen-/Diffreview | Fachblob, Paketpin/-hash, reale Imports, Demoformeln, ein Controllerupdate/Worldtransform, keine Scopeausweitung; Cleanup und Geometrieadapter | DEV vor PR, TR am finalen Head | 10–15 min Review, keine CI |
| I1 – Camera/Resize/Wheel | Echte Camera, exakte Start-/Follow-/Radformeln, Grenzen/Gegenrichtung, dt=0/1/60/0,1; Initialzoom unter 0,04 bis erster Radaktion, Resize erhält Zoom/Follow | DEV während Arbeit, schnelle ci bei Produktänderung | neue Tests zusammen <5 s, gesamte npm test Ziel <15 s |
| I2 – Sichtbarkeit und Isolation | Unabhängige Geometrieoracles für gedrehte/konkave Schnitte, AABB-Fehlpositive, schmale Durchläufer ohne innere Eckpunkte, tangentialen Kontakt und transparente Teile. Alle drei aktiven LODs, Übergänge um 10/160 px, Bake-Neuerzeugung und wiederverwendeter Bake nach Vektorpose. Guard bleibt mit sichtbarer Füllfläche inaktiv. Kontrollierte Controllerläufe mit/ohne Ansichtsaktionen identisch | DEV während Guardarbeit, ci; TR liest Oracles | zusammen mit I1 |
| I3 – Lifecycle/Input | Welt-Wheel einmal, UI unangetastet, Dispose/Retry ohne doppelte Handler, bestehende App-/FlightInput-Regression, Starfield-Owner | ci und DEV bei Integration | zusammen mit I1 |
| B1 – zusammenhängender Flug | Echter Produkt-/Fixturebuild: Start, regulärer/diagonaler Flug, W/S/Q/E/D/F/X, Drift/Bremsung, Zoom bis beide Limits und zurück, LOD, Nachlauf, Stationarität/Rotation; Ansichtszustand plus Screenshots | Chromium in bestehender browser-CI; DEV/TR | gesamte Browser-CI inkl. vorhandener B1/B2 Ziel <60 s Testzeit |
| B2 – Resize und Wheelkontext | Initial/gewählter Zoom über 1280×720→1600×900→1279×720→1280×719→1279×719→1280×720; zusätzlicher 10×10-Neustart→1280×720→erste Radaktion. UI-Scroll, Scrollgrenze, nichtscrollendes Fenster, Überlappungen, Hinweis, Modifikator, Wechsel zur Welt | Chromium browser-CI | mit B1 |
| B3 – Q07 Frameprüfung | Deterministische High-Zoom-Folge bei 30 mit Richtungswechsel/Seitenschub/Resize/gleichzeitigem Wheel. Kurze Körperproben für Vektor, Bake und Icon samt LOD-Wechsel, Culling und nachgewiesenem Korrekturframe. Pro ausgegebenem Frame Körperpixel sowie Kamera-/Guarddaten erfassen. Gegenfall mit sichtbarem Anschnitt behält die Glättung | Chromium-CI, gezielte Wiederholung TR | mit B1; keine minutenlange Fahrt bis zum Grenzfall |
| Q – Zielbrowserqualifikation | Repräsentativer kombinierter B1/B2/B3-Ablauf in **Firefox**, echtem **Google Chrome (channel chrome)** und **Microsoft Edge (channel msedge)**; Pixel-/Geometriesichtkontrolle, echte Radeingaben, Q07 und Retry | einmal am zur Freigabe angebotenen Produkt-/Test-Head; erneut nur bei relevantem Delta; DEV oder TR, TR prüft Evidenz | Testzeit Ziel ≤3 min über drei Browser; Sichtreview 10–15 min |
| V – visuelle Spezialnachweise | Seedvergleich zweier neuer Starfield-Instanzen gleicher Kamera/Zoom/Viewport im selben Browser/DPR, drei Layer/Versatz und Randabdeckung; Stillstand, reine Rotation, Zoom abseits Ursprung; LOD um 10/160; Q07-Anschnitt | gemeinsam mit B/Q, AR bewertet headgebundene Bilder/Protokolle | kein separater Vollregressionslauf |
| P – Performance-Stichprobe | Warmup und 300 Frames, View-CPU-Messung, Textur-/Listeneranzahl über Resize/Retry; keine stetige Cachezunahme | einmal DEV am fertigen Guard, gezielt bei Regression | ≤2 min Messung/Diagnose |

Pflicht-CI: bestehendes npm run setup, typecheck, npm test, build, npm ls pixi.js; danach bestehender Chromiumjob mit Dist-Artefakt und gezielten Weltfällen. Ziel warm: ci ≤60 s, browser ≤120 s inkl. Setup; zusammen ≤180 s. Bestehende harte 5-Minuten-Timeouts je Job bleiben. Kalter Quellbau/Browserinstallation separat messen; kein stilles Auslassen fehlgeschlagener Checks bei Budgetüberschreitung. Keine vollständige Ships-Demo-E2E oder Drei-Browser-Vollmatrix bei jedem Commit. Die erstmalig integrierte F-002-Ansicht ist ein relevantes Browserrisiko, daher Q vor ACCEPTANCE erforderlich.

Playwright 1.65.2 und Lockfile unverändert. Chromium in Pflicht-CI ist Smoke, kein Ersatz für Chrome/Edge. Vorhandene PLAYWRIGHT_CHROMIUM_EXECUTABLE-Umgehung darf Zielbrowserprojekte nicht überschreiben. Firefox-Binary durch Playwright-Pin, Chrome/Edge reale installierte stabile Binaries; genaue browser.version(), OS-Version, Head, Befehle, Datum, DPR und Viewport in Evidenz. Linux/headless zulässig entsprechend F-001-Qualifikation; kein Windowsnachweis behaupten. Keine fachliche Browserunterstützung auf eine konkrete historische Patchversion reduzieren.

### Nachweisqualität und Toleranzen

- Formeln/Zustandsisolation mit deterministischem dt und Eingaben, Fließkomma-Vergleich absolute/relative Toleranz 1e-9; Bildschirmpositionen ≤0,5 CSS-Pixel, Q07-Guard numerische Kantenreserve höchstens 1 CSS-Pixel.
- Follow nicht aus Schiffszentrierung behaupten: vor/nach Kamera und echte Controllerposition protokollieren; Gefahr=false verlangt Formelgleichheit. Gefahr=true verlangt nur erlaubte x/y-Korrektur, unveränderte Zoom-/LOD-/Controllerdaten.
- B3 prüft jeden vom Fixture ausgegebenen Frame, einschließlich des ersten nach Wheel/Resize; kein Nachweis ausschließlich durch Endbild oder v.visible. Testharness darf Ticker kontrollieren und echte controller.update-Schritte auslösen; Produkt-Runtime bleibt ohne Debugsteuerung.
- Der Pixelnachweis nutzt eine unabhängige Testaufnahme der unveränderten aktiven Körperdarstellung mit transparentem Hintergrund und ohne Effekte oder Overlay. Der nach G0 festzulegende Testzugang dokumentiert dieselbe Pose, Kamera, DPR und Bake-Revision wie der zu prüfende Frame. Eine aus den Guard-Daten berechnete Maske als einziges Oracle würde gemeinsame Fehler verdecken. Solche Diagnoseaufnahmen gehören zum Test.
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
| F-002-AC-11 | gefüllte aktive Darstellung vor Ausgabe, nur x/y-Korrektur | G0 blockiert; I2, B3/Q/V nach Vertragsfreigabe |
| F-002-AC-12 | ungeklemmter Kleinstviewportstart bis erste Welt-Radaktion | I1, B2/Q |
| F-002-AC-13 | native Trefferfläche, keine doppelte UI-/Weltaktion | I3, B2/Q |

## 7. Risiken, Gates und technische Selbstprüfung

| Risiko / Abhängigkeit | Behandlung / Verantwortlich |
|---|---|
| Q07-Radiusüberlappung ohne sichtbare Pixel; Diagonal-/Rotationsfehler | Füllpolygonprüfung und unabhängiger Frame-/Pixeloracle; DEV, danach TR. |
| Fehlender öffentlicher Vektor-/Bake-/Iconvertrag | Architekturblocker G0. Kevin entscheidet zu F002-01. Architect belegt und fixiert danach den konkreten Vertrag; T-01 bestätigt ihn erst nach erneuter Freigabe. |
| Doppelte Render-/Simulationsschritte zur Korrektur | Genau ein Controllerupdate; synchronisierter Kandidat vor Draw prüfen, ausschließlich bei Q07 zusätzliches Rendererupdate ohne zweite Animationsentwicklung. |
| Resize setzt Zoom oder Nachlauf zurück | Start von Resize trennen, Q08 als Sequenz incl. winziger Startfläche prüfen. |
| Wheel erreicht UI und Welt oder Browserzoom | Canvas-only passive:false, native Hit-Auswahl, echte Browserereignisse/Modifikator und Scrollgrenzen prüfen. |
| Starfield-textures/Listener nach Retry übrig | Ownership und Cleanup im Erfolgs-/Fehlerpfad, reale Regression und Teilinitialisierungstest. |
| Zielbrowserinstallation/Artefakte fehlen | Q nicht als bestanden markieren; vor Freigabe fehlenden Nachweis in geeigneter Work-/Actions-Umgebung erzeugen. |
| main/Head bewegt sich oder Implementierungsbranch zeigt auf den alten Plan | Refs vor Übergabe erneut prüfen. Neue gültige Planrevision erst nach G0 fixieren und Featurebranch erst im nächsten Developer-Auftrag auf sie fortführen. |
| config.md enthält alte OFFEN-Toolchainfelder | Tatsächliche package.json/Lockfiles/CI sind Quellen der analysierten Ist-Toolchain; keine unaufgeforderte Dokumentbereinigung in F-002. |

Technische Selbstprüfung der Rückgabe: 13/13 Muss-AC bleiben zugeordnet. Die öffentliche Schnittstelle für AC-11 und die damit verbundenen Q07-Anteile von AC-02/05/09/10 sind offen. Die Entwürfe zu Q08 und Q09, F-001-Invarianten und die Abgrenzung zu F-003 wurden gegen Fachrevision und Codebasis überprüft. Kein Produktverhalten abgenommen.

Übergabe an Kevin als Product Owner anhand F002-01. Für eine spätere Developer-Übergabe müssen G0 und sämtliche offenen blockierenden Planfragen geschlossen, Design und Plan gemeinsam fixiert und `READY_FOR_IMPLEMENTATION` im Issue verifiziert sein.

Für diesen reinen Dokumentationsdelta genügen Quellen-/Traceability-/Diffprüfung; kein Produktbuild oder Browsertest erforderlich. PR-Head, Base, Konflikte, Reviews/Threads, Actions/Checks und Branchregeln bei der konkreten Übergabe erneut prüfen und Ergebnisse im Kommentar festhalten. Selbstprüfung des Architect ist keine unabhängige Technical Review der späteren Implementierung. Kein Agenten-Merge/Auto-Merge und kein Issue-Autoclose.
