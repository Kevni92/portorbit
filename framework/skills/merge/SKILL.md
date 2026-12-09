---
name: merge
description: Manuellen PO-Merge vorbereiten und nach tatsächlichem Merge verifizieren; niemals selbst mergen.
---
# Manueller Merge und Abschluss
Input: Feature-Issue/PR (READY_TO_MERGE bei Feature-PR), aktuelle Prüfbelege und gegebenenfalls bereits vom PO durchgeführter Merge. Jeder PR wird ausschließlich vom menschlichen PO händisch in GitHub gemergt. Agenten dürfen weder Merge-Tools/Git-Merge in den Standardbranch noch Auto-Merge, Merge-Queue, direkte Standardbranch-Schreibvorgänge oder andere Umgehungen verwenden; auch nicht auf ausdrückliche Merge-Autorisierung.

## Vor manuellem Merge
Lies aktuellen PR-Head, Base, Checks, Review- und Issue-Nachweise. Bei Feature-PR müssen beide Freigaben zum Head passen, Fach-/Planrevision gültig, alle Blocker gelöst und Branchregeln erfüllt sein. Für Dokumentations-/sonstige PRs gelten die jeweils einschlägigen Gates. Bei Änderungen erneut Review; bei ausstehenden Checks Status offen halten. Übergib dem PO konkreten PR-Link, geprüften Head, Gate-Ergebnis, offene Punkte und die Aufforderung, den Merge selbst in GitHub auszuführen, sobald die Gates erfüllt sind. Stoppe; kein Merge durch Agenten.

## Nach manuellem Merge
Auf ausdrücklichen Folgeauftrag oder beim nächsten beauftragten Workflow-Schritt den tatsächlichen Merge über GitHub verifizieren: merged=true, Merge-Commit, gemergter Head, Zielbranch und integrierter Stand; ggf. Merge-Akteur und Prüfstand abgleichen. Nur wenn der geprüfte Feature-Stand tatsächlich integriert ist und die erforderlichen Nachweise vorliegen, DONE setzen und das Feature-Issue schließen. Bei Abweichung Blocker/Restarbeit benennen; keine implizite Freigabe, kein eigenmächtiger Revert. Dokumentiere die PO-Aktion und die Verifikation. Optional Abnahmebericht separat archivieren, ohne geprüften PR-Head zu verändern. Liefere den nächsten konkreten Schritt und ggf. Startprompt. Kein Merge durch Agenten.
