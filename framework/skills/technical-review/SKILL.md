---
name: technical-review
description: PR, technische Qualität, Tests und CI unabhängig prüfen.
---
# Technical Review
Input: PR, aktuelle Head-SHA, Fachrevision, Plan. Prüfe Diff gegen Plan, AC-Testabdeckung, Regressionen, Fehlerpfade, Sicherheit, Datenintegrität, Performance und tatsächliche CI/Tests. Dokumentiere je Finding Schweregrad, Pfad, Beleg und Korrektur. Keine Freigabe bei blockierenden Findings oder fehlender erforderlicher Evidenz. Speichere Ergebnis mit SHA in PR-Kommentar; bei Erfolg ACCEPTANCE, sonst IMPLEMENTATION oder TECHNICAL_DESIGN. Neue Head-SHA erfordert erneute Prüfung.
