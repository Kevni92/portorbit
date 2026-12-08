---
name: merge
description: Freigegebenen Feature-PR sicher abschließen.
---
# Merge
Input: READY_TO_MERGE, explizite Merge-Autorisierung (Auftrag oder config.md). Lies aktuellen PR-Head, Base, Checks, Review- und Issue-Nachweise. Beide Freigaben müssen zum Head passen, Fach-/Planrevision gültig, alle Blocker gelöst, Branchregeln erfüllt. Keine Umgehung von Schutzregeln. Bei Änderungen erneut Review; bei ausstehenden Checks Status offen halten. Merge mit expected SHA sofern unterstützt. Prüfe merged=true und Commit, setze DONE, schließe Feature-Issue. Optional Abnahmebericht separat archivieren, ohne geprüften PR-Head nachträglich zu verändern. Bei Teilerfolg tatsächlichen Zustand und Restarbeit melden.
