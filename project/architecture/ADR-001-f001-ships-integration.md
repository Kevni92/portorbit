# ADR-001 – Reproduzierbare Schiffs- und PixiJS-Integration für F-001
Datum: 2026-12-08. Rolle: Architect, Session ARC-F001-20261208-01.
Fachbasis: b428e2e3673a4d4533e44eb5d096575bd1baf71a. Geltung: technische Entscheidung zu F-001, kein Feature-Status und keine Implementierungsfreigabe durch den PO nötig oder behauptet.

## Kontext
PortOrbit hat noch keine Runtime. PortOrbit Ships ist verbindlich vorgegeben: @starforge/ships 0.1.0 am Commit 4a9bc88193ffb544d2ac320190abd7b434436dee. Die Bibliothek exportiert dist, hat aber weder dist im Git noch ein prepare-Skript. Veröffentlichte npm-/Release-Artefakte müssen nicht vorhanden sein. Die wiederzuverwendende Logik ist bereits öffentlich exportiert; die Inputübersetzung der Demo ist kein Paketexport.

## Entscheidung
1. Unveränderten Quellcommit mit dessen Lockfile und fixierter Linux-Toolchain Node 24.22.3/npm 11.19.1 bauen und packen. Consumer installiert das geprüfte lokale Archiv, niemals rohe src-Kopien oder floating Git-Branches. Ein Node-Bootstrapskript läuft vor Root-npm-ci; eine technische Provenienzdatei, Archiv-SHA256 und npm-SRI sichern Cachemiss und Cachehit.
2. PixiJS exakt 8.23.0 einmal direkt installieren; Imports über @starforge/ships/core und /pixi. ShipGenerator/ShipController und ShipRenderer/Camera wiederverwenden. Keine eigene Physik-/Ressourcen-/Geometrieimplementierung.
3. Dünne TypeScript/Vite-Anwendung mit DOM/CSS-Overlays. ShipController besitzt den gesamten Schiffsstatus; GameSession besitzt Takt und Befehlsweitergabe; AppHost besitzt Lebenszyklus und Retry.
4. Controller.update einmal pro Tick. ShipRenderer.update wendet Camera.apply einmal auf seinen Weltcontainer an. F-001 bekommt direktes Follow und einen technischen Fit-Maßstab; Zoom, Starfield und ausgearbeitete Kamera-/HUD-/Effekte verbleiben in F-002/F-003.
5. Schlanke risikobasierte Consumer-CI und gezielte Browserqualifikation; keine vollständige Upstream-Testwiederholung oder Coveragequote.

## Alternativen
- Direkte Git-Dependency: ohne Build fehlen Exporte, ohne prepare nicht ausreichend.
- Erst npm-/GitHub-Release veröffentlichen: zusätzliche externe Mutation und unnötige Release-Abhängigkeit; kann später den Bezug ersetzen.
- Eingepacktes Buildartefakt im Git versionieren: technisch möglich, hier unnötige Binärhistorie; geprüfter Quellbau und kleines Cacheartefakt genügen.
- Quelldateien kopieren/patchen oder eigene Schiffsphysik: widerspricht PO-Wiederverwendung.
- UI-Framework/ECS und neuer globaler Store: für den F-001-Umfang unnötig.

## Folgen und Risiken
Erster kalter Setup benötigt GitHub/npm; Cachehits werden immer gehasht, ein Cachemiss baut aus demselben Pin. Root-npm-ci alleine benötigt bereits das Archiv, daher dokumentiertes npm run setup. Node/npm/OS sind Teil der reproduzierbaren Buildreferenz; Windows-native Gleichheit nicht behaupten, geprüften Linux-/WSL-Bau verwenden. Jede gewollte Dependencyänderung benötigt neue Provenienz, Lockfiles und Integrationsevidenz. Bibliothekslücken werden upstream mit reproduzierbarem Finding behandelt.

## Evidenz und Details
Zwei saubere Linux-Checkouts bauten dasselbe vollständige npm-Archiv mit SHA256 b77c474ebd5593d9671dee936143b6cfe295fd194f91f69e09b0ef49087d32c5. Core-Import ohne Pixi/Browser, Standardkorvette, Bewegung/Fuel, Pixi-Import/Peer und Bundle sind geprüft.
[Technical Design](../features/F-001-grundlegende-schiffssteuerung/technical-design.md), [Implementierungsplan](../features/F-001-grundlegende-schiffssteuerung/implementation-plan.md), [technische Evidenz](../features/F-001-grundlegende-schiffssteuerung/technical-evidence.md).
