# PortOrbit

Browserbasierte 2D-Weltraum-Wirtschaftssimulation mit modularen Schiffen, Handel, Bergbau, Kampf und Unternehmensaufbau.

Projektentwicklung nach [Game Framework](https://github.com/Kevni92/game-fw). Einstieg: [AGENTS.md](AGENTS.md), [Vision](project/vision.md), [Roadmap](project/roadmap.md) und [ChatGPT-Projektquelle](CHATGPT-PROJECT.md).

Status: Projektinitialisierung, noch keine spielbare Implementierung.
# PortOrbit

F-001 stellt den ersten steuerbaren Testflug mit einem Bibliotheksschiff bereit.

## Voraussetzungen

- Node.js `24.22.3`
- npm `11.19.1`
- Git sowie Zugriff auf GitHub und die npm-Registry beim ersten Setup

## Lokal starten

```sh
npm run setup
npm run dev
```

`npm run setup` baut PortOrbit Ships aus dem fixierten Commit `4a9bc88193ffb544d2ac320190abd7b434436dee`, prüft Lockfile und Paket-Prüfsummen und führt anschließend `npm ci` aus. Ein gültiges Paketarchiv im lokalen Cache wird vor jeder Installation erneut gehasht.

Weitere Befehle:

```sh
npm run typecheck
npm test
npm run build
npm run preview
npm run test:e2e
```

Für `npm run preview` muss zuvor ein Build vorliegen. Die Playwright-Tests verwenden Chromium aus Playwright `1.65.2`; den Browser einmalig installieren mit `npx playwright install chromium`.

## Steuerung

| Taste | Befehl |
|---|---|
| `W` / `↑` | Vorwärtsschub |
| `S` / `↓` | Rückwärtsschub |
| `A` / `←` | nach links drehen |
| `D` / `→` | nach rechts drehen |
| `Q` / `E` | Seitenschub links / rechts |
| `X` | Bremsen, solange die Taste gehalten wird |
| `F` | Flugassistent umschalten |

Die Demo nutzt PixiJS `8.23.0` und die vorhandene Bewegungs-, Energie-, Treibstoff- und Renderlogik aus PortOrbit Ships. Die Flugansicht läuft im Browser-Viewport; die Mindestgröße beträgt `1280 × 720` CSS-Pixel. Mausrad-Zoom, Sternenfeld und ausgearbeitete Flug-/HUD-Effekte gehören zu späteren Features.
