# Werkzeugregeln und Fähigkeiten

| Fähigkeit | Bevorzugtes Werkzeug | Fallback |
|---|---|---|
| Repo/Issue/PR lesen | GitHub-Connector oder authentifiziertes Git/gh in Work | Nutzer um Zugriff bitten |
| Mehrdatei-Commit | Git/gh oder Git Data API (Tree, Commit, Ref) | sequenzielle Contents API; Teilerfolg dokumentieren |
| Aufgaben/status | GitHub Issues | keine ungespeicherten Statuswechsel behaupten |
| Recherche | Web mit Primärquellen | Annahmen markieren |
| Implementieren | Work-Dateisystem/Terminal | Connector-Dateiänderungen nur wenn sinnvoll; Tests separat |
| Browser-/UI-Test | Playwright oder verfügbarer Browser | reproduzierbare Schritte und fehlende Prüfung dokumentieren |
| CI | GitHub Actions/Checks | tatsächlich ausgeführte lokale Tests, expliziter Gate-Entscheid |
| Abnahme | Chat liest PR/Diff, Testevidenz, Screenshots, Demo | gezielte Work-Nachweise anfordern |

Vor Nutzung die tatsächlichen verfügbaren Werkzeuge, Rechte und Ergebnisse prüfen. Keine Toolnamen erfinden, keine Secrets abrufen oder veröffentlichen. Repository-Skills sind Markdown-Verfahrensanleitungen: Agenten müssen sie aktiv lesen, sie werden nicht automatisch als native ChatGPT-Skills installiert oder ausgeführt.

Modellpräferenzen stehen in project/config.md: Chat fachlich; Work Architect hohe Reasoning-Qualität; Developer effizientes Coding-Modell; Reviewer unabhängig. Keine Garantie für ein bestimmtes Modell, keinen eigenmächtigen Modellwechsel behaupten. Wenn Work nicht automatisch gestartet werden kann, exakten Übergabe-Prompt liefern. GitHub allein startet keine ChatGPT-Sessions. Keine Hintergrundarbeit oder periodische Tasks ohne ausdrücklichen Auftrag.
