# F-002 – Weltansicht und Kamera

## Ziel und Spielerperspektive
Als Spieler möchte ich die Welt während des Flugs übersichtlich sehen, den Bildausschnitt per Mausrad verändern und meine Bewegung anhand des räumlich gestaffelten Sternenfelds erkennen.

## Kontext, Begriffe und Abhängigkeiten
- E-001, [Issue #2](https://github.com/Kevni92/portorbit/issues/2), [Vision](../../vision.md), [Integrationsleitlinie](../../architecture/portorbit-ships.md).
- [F-001 (#1)](https://github.com/Kevni92/portorbit/issues/1) DONE; freigegebene Fachrevision b428e2e3673a4d4533e44eb5d096575bd1baf71a, geprüfter Head 727dd5e0e0d7481deaeabc676668fa3c57c371d6, manueller Merge af5c39e12a4d33892e783c580bf58a42deb384c6. Analysebasis PortOrbit main cafcb051cea3139c36f4154bba5a494db3a99177 (inkl. manueller Merge-Policy PR #8).
- Verbindliche Bibliotheksrevision @starforge/ships 0.1.0, Commit 4a9bc88193ffb544d2ac320190abd7b434436dee; PixiJS 8, bestehend 8.23.0. Alle benötigten vorhandenen dokumentierten und implementierten Funktionen, Regeln, Standardwerte und Darstellungen unverändert übernehmen; keine parallele Eigenimplementierung, keine neue fachliche Auswahl bestehender Regeln.
- Kamera = Position des Weltpunkts in der Bildschirmmitte und einheitlicher Maßstab in Pixeln je Weltmeter; Zoom verändert Ansicht, nicht Welt/Simulation. Parallax = bildschirmfüllender Hintergrund, dessen Ebenen unterschiedlich stark auf Kamerabewegung reagieren.

## Umfang und Nicht-Ziele
- Ausgearbeitete Kameraführung, Mausrad-Zoom, Parallax-Sternenfeld. Unveränderte F-001-Invarianten.
- [F-003 (#3)](https://github.com/Kevni92/portorbit/issues/3): ausgearbeitetes Triebwerks-/Flugfeedback, zusätzlicher Bewegungsstaub (sofern dort fachlich bestätigt), EffectsSystem und HUD-Fluginformationen. Bereits sichtbare Bibliotheksflammen aus F-001 bleiben mit Bibliotheks-LOD erhalten; nicht entfernen oder neu entwickeln. Keine Vorwegnahme von F-003; Sternenfeld selbst gehört in F-002.
- Keine Sternsystemobjekte, Asteroiden, Drohnen, Schiffsauswahl, Handel, Kampf, Bergbau, Hyperraum, separate Karte, mobile Eingaben; kein HUD-Entwurf. Keine zusätzlichen Kamera-Modi, freie Kamerabewegung oder Zoom-Reset-Aktion vorgeschlagen; nicht Teil der Referenz-Testflug-Eingabe.

## Bestandsanalyse (statische Quellenprüfung)
- [WorldView.ts](https://github.com/Kevni92/portorbit/blob/cafcb051cea3139c36f4154bba5a494db3a99177/src/render/WorldView.ts): nutzt Camera und ShipRenderer; dunkler Hintergrund ohne Starfield; direktes Zentrieren auf Schiffsposition pro Frame. Start und jeder Resize berechnen Zoom min(Breite,Höhe)/max(6 × Schiffslänge,380) und zentrieren unmittelbar. Kein Mausrad-Zoom.
- [GameSession.ts](https://github.com/Kevni92/portorbit/blob/cafcb051cea3139c36f4154bba5a494db3a99177/src/game/GameSession.ts): Simulation vor Kamera/Rendering, Frame-dt maximal 0,1 s. [FlightInput.ts](https://github.com/Kevni92/portorbit/blob/cafcb051cea3139c36f4154bba5a494db3a99177/src/input/FlightInput.ts): bestehende Tastatur- und Fokusregeln; kein Wheel.
- [Camera](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/pixi/Camera.ts): zentrierte, nicht rotierende 2D-Kamera, Koordinatenumrechnung, einheitlicher Zoom; resize verändert nur Breite/Höhe, keine eigenen Follow-/Zoomgrenzen. fit gehört nicht zur Testflug-Zoomregel.
- [Testflug](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/demo/src/sections/flight.ts): Startzentrum Schiffsposition, Initialzoom wie F-001; je Frame Annäherung beider Kameraachsen um min(1,8 × dt in s) des Restabstands. Kein Blickvorlauf, keine Mitrotation. Rad-Zoom auf Canvas: aktueller Zoom × exp(-deltaY × 0,0015), geklemmt auf 0,04–30 px/m; Rad nach oben hinein, unten hinaus, sofortige Maßstabsänderung um Kamerazentrum, keine zusätzliche Zoomglättung. Browser-Standardaktion auf Canvas unterbunden. [Demo-main](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/demo/src/main.ts): Resize von Kamera und Starfield je Frame ohne Zoom-Reset; Starfield mit Seed starforge-demo.
- [Starfield](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/pixi/Starfield.ts): drei deterministisch erzeugte, kachelnde Ebenen (Parallax 0,02 / 0,06 / 0,14; 260 / 90 / 40 Sterne je 512 / 512 / 1024 px Textur; maxR 0,9 / 1,4 / 2,1; Alpha 0,55 / 0,8 / 1). Standardseed starfield, Testflugseed starforge-demo. Verschiebung je Achse = -Kamerakoordinate × Parallax × 10 × clamp(sqrt(Zoom),0,15,3); keine eigenständige Sternbewegung, keine Skalierung der Sterntexturen beim Zoom. Zoom kann bei Kamera abseits Weltursprung auch im Stillstand Sternmuster verschieben; beim Bremsen kann Nachlauf fortbestehen, bis Kamera sich der Schiffsposition annähert. Reine Rotation bei unbewegter Kamera ändert Sternmuster nicht.
- [ShipRenderer](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/pixi/ShipRenderer.ts) / [ShipView](https://github.com/Kevni92/portorbit-ships/blob/4a9bc88193ffb544d2ac320190abd7b434436dee/src/pixi/ShipView.ts): Standard-LOD unter 10 px projizierter Schiffslänge Icon (gerichtet, mindestens nominell 10 px), 10 bis unter 160 px gebackene Darstellung, ab 160 px Vektor; Culling gemäß sichtbarem Weltrechteck und Radius. Bibliotheksflammen bei Nicht-Icon-LOD; Icon ohne Flammen. Keine Abweichung vorgeschlagen.
- Keine eigene Laufzeit-/Sichtprüfung durchgeführt; Quellenbefund, keine Abnahme.

## Fachliche Regeln und Invarianten
- Q04a/b und Q06b aus F-001: Desktop Chrome/Firefox/Edge, Tastatur/Maus, volle verfügbare Browserfläche auch hinter UI-Overlays, kein erzwungener Vollbildmodus, Mindestviewport 1280 × 720 CSS-Pixel. Resize ohne Neustart/Zustandsverlust. Unter Mindestbreite ODER Mindesthöhe Hinweis als Overlay, Simulation läuft weiter; bei Wiederherstellung beider Mindestwerte Hinweis automatisch weg. Verständlicher Startfehler mit Retry. Keine vollständige Bedienbarkeitszusage unter Mindestgröße.
- Q01–Q03/Q05 und Q06a aus F-001 bleiben bestehen. Die Kamera beeinflusst die Flugphysik und Ressourcen nicht. Dauerhafte Sichtbarkeit des Spielerschiffs gemäß F-001-AC-19 ist zu berücksichtigen; Konfliktklärung Q07 unten.
- Übernahme der Testflug-Kameraführung, Initialzoom, Rad-Zoom (F-001-Q02, projektweite Wiederverwendung), Starfield- und LOD-Regeln gemäß obigem Quellenbefund. Keine neue Auswahl der Faktoren, Grenzen, Ebenen, Darstellung. Demo-Seed als Referenz für F-002, keine prozedurale Sternsystemgenerierung.
- Offene PortOrbit-Integrationsregeln (Q07–Q09) sind keine freigegebenen Anforderungen; konkrete Lösung erst nach PO-Entscheidung.

## Spielerabläufe, UI/UX und Feedback
Start → Korvette im Zentrum und Sternenhintergrund → fliegen, drehen, driften oder bremsen → geglättetes Nachführen und unterschiedlich stark entgegenlaufende Sternlagen → Rad-Zoom während Flug oder Stillstand. Resize-/Overlay- und Sichtbarkeitsdetails siehe offene Fragen. Keine zusätzlichen Bedienaktionen oder Bedienelemente ohne PO-Entscheidung.

## User Stories (BA-Entwurf)
- F-002-US-01: Als Spieler möchte ich eine dem Schiff nachgeführte, ruhige Weltansicht, damit ich beim Manövrieren die Orientierung behalte.
- F-002-US-02: Als Spieler möchte ich mit dem Mausrad hinein- und herauszoomen, damit ich zwischen Details und Überblick wechseln kann.
- F-002-US-03: Als Spieler möchte ich ein räumlich gestaffeltes Sternenfeld, damit ich Richtung und relative Bewegung wahrnehme.
- F-002-US-04: Als Spieler möchte ich beim Größenwechsel und bei Overlays ohne Unterbrechung weiterfliegen, damit die Ansicht meinen Spielzustand nicht beeinträchtigt.

## Akzeptanzkriterien (BA-Entwurf, Muss; noch keine Gesamtfreigabe)
| ID | Story | Muss/Soll | Given / When / Then |
|---|---|---|---|
| F-002-AC-01 | US-01 | Muss | Gegeben ein erfolgreicher neuer Spielstart; wenn die erste Weltansicht erscheint, dann steht die Korvette im Kamerazentrum und der Initialzoom entspricht der Testflugformel. |
| F-002-AC-02 | US-01 | Muss | Gegeben regulärer Flug mit Positionsänderung; wenn die Kamera nachgeführt wird, dann nähert sie sich dem Spielerschiff auf beiden Achsen gemäß Testflug-Glättung an, ohne Mitrotation oder Blickvorlauf; bei stationärem Schiff konvergiert sie zum Zentrum. Sichtbarkeitsschutz Q07 offen. |
| F-002-AC-03 | US-02 | Muss | Gegeben ein Zoom innerhalb der Radgrenzen; wenn auf der Weltansicht nach oben/unten gerollt wird, dann steigt/sinkt der Maßstab unmittelbar um den Testflugfaktor, ohne Ankerwechsel zum Mauszeiger oder Browser-Standardaktion. |
| F-002-AC-04 | US-02 | Muss | Gegeben fortgesetztes Hinein-/Herauszoomen; wenn die Grenze erreicht wird, dann überschreitet der Rad-Zoom nicht 30 bzw. unterschreitet nicht 0,04 px/m; Gegenrichtung wirkt wieder. Q07 und Sonderfall Initialzoom unter Mindestviewport Q08 offen. |
| F-002-AC-05 | US-02 | Muss | Gegeben ein Schiff bei verschiedenen Zoomstufen; wenn die Darstellung die Bibliotheks-LOD-Schwellen durchläuft, dann entspricht sie dem Standard-LOD; Weltposition und Schiffszustand werden durch Zoom nicht verändert. |
| F-002-AC-06 | US-03 | Muss | Gegeben eine laufende Weltansicht; wenn die Kamera bei konstantem Zoom bewegt wird, dann scrollen drei kachelnde Bibliotheks-Sternlagen entgegengesetzt mit den jeweiligen Parallax-Faktoren, die nähere stärker als die fernere; der Hintergrund deckt die gesamte Renderfläche ab. |
| F-002-AC-07 | US-03 | Muss | Gegeben ein ruhendes Schiff bei konvergierter Kamera und unverändertem Zoom; wenn Zeit verstreicht oder das Schiff sich nur um die eigene Achse dreht, dann gibt es keine eigenständige Sternbewegung. Bei Nachlauf oder Zoom gilt die Bibliotheksverschiebung. |
| F-002-AC-08 | US-03 | Muss | Gegeben dieselbe festgelegte Seed-/Bibliotheksrevision und Kameraposition, Zoom, Viewport; wenn zwei neue Instanzen verglichen werden, dann entspricht das Sternmuster der reproduzierbaren Bibliotheksdarstellung. |
| F-002-AC-09 | US-04 | Muss | Gegeben eine laufende Weltansicht; wenn Größe oder Mindestgrößenhinweis wechselt, dann bleiben Welt und Sternenfeld vollflächig, das Spiel läuft in derselben Instanz ohne Zustandsverlust weiter; Q08 legt das Zoomverhalten fest. |
| F-002-AC-10 | US-01 | Muss | Gegeben integriertes F-002; wenn die Umsetzung geprüft wird, dann ist unveränderte Nutzung der gepinnten Camera-, Starfield- und ShipRenderer-Funktionalität und der Testflugregeln belegt; keine parallele Kamera-/Sternfeldbibliothek oder geänderte Flugphysik. |

Weitere Kriterien werden aus Q07–Q09 konkretisiert. IDs stabil halten, keine Muss-Kriterien still streichen.

## Randfälle und Fehlerzustände
- Maximales Hineinzoomen: projizierte Hülle kann größer als der Viewport sein; geglätteter Kameranachlauf kann das Schiff an den Rand/aus dem Bild bringen, da Camera keine Sichtbarkeitsgarantie erzwingt und ShipRenderer cullt. Statisch erkennbares Risiko, keine beobachtete Regression. Q07.
- Herauszoomen: Icon ist Bibliotheksdarstellung, keine Forderung nach vollständiger Silhouette bei jedem Maßstab.
- Gleichzeitiger Zoom und Flug; Richtungswechsel, Seitenschub, Drift ohne Assistent, Bremsung und reine Drehung. Parallax folgt Kamera, nicht Schub oder Bugrichtung; kein künstlicher Bewegungseffekt.
- Zoom an Grenzen, Richtungsumkehr am Limit, Resize bei manuell verändertem Zoom, unter Mindestviewport und Wiederherstellung; Initialformel kann bei extrem kleinen Flächen unter 0,04 liegen. Q08.
- Mausrad auf tatsächlicher Weltansicht gegenüber UI-Overlay, normale UI-Eingaben, Fokusverlust/Wechsel und Modifikatoren; Q09. F-001-Tastatur-/Fokusregeln bleiben unverändert.

## Abnahmestrategie
Q06a / project/config.md: schlank und risikobasiert. Gemeinsame repräsentative Flugszenarien für Kamera, Zoom, Parallax, LOD und Resize/Overlay; gezielte Prüfung kritischer Randfälle und Browser-Kompatibilität; vorhandene revisionsbezogene Bibliotheksevidenz nutzen, soweit aussagekräftig. Keine erneute vollständige Bibliotheks-Testsuite, keine pauschalen Coverage-/Testanzahl-Quoten, kein eigener automatisierter Test je AC nötig. Sichtprüfung mit nachvollziehbarer Evidenz zulässig. Jedes Muss-AC belegen; konkrete Testmatrix, Prüfzeitpunkt und Laufzeitbudget im Technical Design. Keine neuen Tests durchgeführt.

## Offene Fragen und Entscheidungen
- Bereits entschieden: Q01–Q06b aus F-001; insbesondere Testflug-Mausradbelegung, randlose Ansicht, Kamera-Follow, Mindestviewport, Teststrategie und Wiederverwendung. Keine erneute Abstimmung der Bibliotheksparameter.
- F-002-Q07 – Sichtbarkeit bei hohem Zoom und Nachlauf: Wie ist F-001-AC-19 bei Extremzoom zu wahren? BA-Vorschlag: Standardzoomgrenzen und Glättung beibehalten, partieller Anschnitt bei starkem Zoom zulässig, aber Spielerschiff darf durch Kameranachlauf nie vollständig verschwinden; nur bei drohendem vollständigem Verlassen Vorrang der Sichtbarkeit (PortOrbit-spezifische Ergänzung, PO-Freigabe erforderlich). Keine Änderung der Bibliothek oder der normalen Testflugregel. Alternative wäre ausdrücklich akzeptierte zeitweise Unsichtbarkeit (Änderung der bisherigen Invariante, nicht empfohlen). OFFEN, zuerst abstimmen.
- F-002-Q08 – Resize: F-001 setzt Zoom und Zentrum bei jedem Resize zurück; Testflug behält Zoom und Kameraposition. BA-Vorschlag: Testflugverhalten auch in PortOrbit, gewählten Zoom und Nachführung bei Resize erhalten, Q07-Sichtbarkeitsregel beachten; Sonderfall sehr kleiner Startviewport außerhalb normaler Radgrenzen klären. OFFEN.
- F-002-Q09 – Overlay-Eingabe: Testflug zoomt auf Canvas, nicht über Panel. Vollflächige PortOrbit-Welt hinter Overlays: BA-Vorschlag Rad über bedienbarem UI dem UI zuordnen, nicht gleichzeitig zoomen; nicht-interaktive Hinweise blockieren Weltbedienung nicht. Browser-Zoom-Modifikatoren und genaue fachliche Eingabegrenze klären, soweit relevant. OFFEN.
- Abgrenzung zu F-003 wie oben als BA-Entwurf; keine spätere Mechanik vorziehen.

## Freigabereferenz
OFFEN – fachlicher Arbeitsentwurf, keine PO-Gesamtfreigabe. Freigabe erst für konkrete Git-Revision nach Abschluss der offenen Fragen in Issue/PR-Kommentar dokumentieren. Keine technische Planung, Implementierung oder Merge.
