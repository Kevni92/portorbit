---
name: dispatch
description: Nächste geeignete Aufgabe und zuständige Rolle bestimmen.
---
# Dispatch
Input: Zielrepo, optional Rolle/Feature. Lies Issue-Liste (vollständig paginieren soweit nötig), Roadmap, Claims, Abhängigkeiten und Status. Wähle gemäß Dispatcher-Profil. Vor Claim Zustand neu prüfen; nur passende Rolle starten, wenn tatsächlich verfügbar und beauftragt. Sonst Übergabe-Prompt mit Repo, ID, Rolle, Phase und Referenzen. Stoppe wenn keine geeignete Aufgabe existiert, oder nach beauftragter Phase. Bei READY_TO_MERGE keine Merge-Aktion starten, sondern den manuellen PO-Merge als nächsten Schritt nennen. Nach erfolgtem Merge kann der Dispatcher auf Auftrag bzw. beim nächsten beauftragten Workflow-Schritt verifizieren und abschließen. Kein Endlosloop.
