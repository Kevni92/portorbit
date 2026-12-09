---
name: acceptance
description: Fachliche Akzeptanz anhand freigegebener Kriterien prüfen.
---
# Acceptance
Input: Fachrevision, PR-Head, technische Freigabe und Nachweise. Nutze [Abnahmevorlage](../../templates/acceptance.md). Prüfe jedes Muss-AC gegen tatsächliche Beobachtung/Testartefakt/Diff; für UI- und Verhaltenskriterien geeignete Browsernachweise bevorzugen. Ergebnis PASS, FAIL, NOT_VERIFIED oder N/A (nur begründet und nicht für Muss-Kriterien). Keine grüne CI als alleinigen Beleg. Fachstempel nur wenn alle Muss-Kriterien PASS und kein Blocker. Als PR-Kommentar mit Head-SHA und Fachrevision speichern. READY_TO_MERGE und Übergabe an den menschlichen PO zum manuellen Merge (PR-Link und Head), oder zurück an zuständige Rolle. Kein Agenten-Merge. Bei fehlendem Zugriff konkret benötigte Nachweise anfordern; nicht freigeben.
