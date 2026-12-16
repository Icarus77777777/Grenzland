# Grenzland · Rhön 1988

Fiktives Einzelspieler-Planspiel in der Ich-Perspektive. Das Szenario nutzt abstrakte Impulse und erfundene Fahrzeuge. Ortsnamen und Gelände sind frei gestaltet.

## Spielen

Das Archiv vollständig entpacken und **index.html** in einem Desktop-Browser mit WebGL öffnen. **Einsatz starten** aktiviert die Audioausgabe. H öffnet die vollständige Steuerung und pausiert. Falls die Maus nicht eingefangen wird, mit gedrückter Maustaste ziehen oder Pfeiltasten verwenden. Der Browser speichert Kampagnendaten lokal pro Ursprung. Ein Wechsel vom lokalen Spiel zur gehosteten Seite übernimmt den Spielstand nicht automatisch.

| Eingabe | Funktion |
| --- | --- |
| 1–4 | Fahrer, Richtschütze, Ladeschütze, Kommandant |
| WASD, Maus | Bewegen und umsehen |
| F, B | Ein- und aussteigen, Fernglas |
| M, X | Karte und Markierung |
| V, Z | Sichtmodus und Zoom |
| U, H, P | Audio, Pause mit Hilfe, Einsatz abbrechen |

## GitHub Pages

Den **Inhalt** des entpackten Archivs einschließlich der versteckten Dateien in die oberste Ebene eines eigenen GitHub-Repositorys übernehmen. Die index.html liegt direkt neben style.css. Für die Veröffentlichung eine der folgenden Varianten wählen.

- **Actions** – unter Settings → Pages → Build and deployment die Quelle GitHub Actions wählen. Den Hauptbranch main verwenden. Nach einem Push oder über Actions → Grenzland Pages → Run workflow führt der Workflow die Tests aus und veröffentlicht nur die Spieldateien.
- **Branch** – die Datei .github/workflows/pages.yml vor dem Hochladen weglassen. Unter Settings → Pages → Deploy from a branch den Branch main und das Verzeichnis / (root) auswählen.

Die Website ist nach erfolgreichem Deployment unter der in Pages angegebenen Adresse erreichbar. Dateien im Web sind öffentlich einsehbar, sofern keine Zugriffsbeschränkung eingerichtet ist. Das Spiel benötigt keinen Serverprozess, kein npm und keine externen Medien.

## Entwicklung

index.html lädt klassische Skripte in fester Reihenfolge mit defer. Sie teilen sich den globalen Skriptbereich. Das erlaubt auch den direkten Start per file:// ohne Modullader.

- core.js, base.js und campaign.js verwalten Speicherstand, Menü und Einsätze.
- terrain.js, rhoen.js, vehicles.js und atmosphere.js erzeugen Gelände, Ortsdetails, Fahrzeuge, Straßen und Himmel.
- simulation.js, events.js und input.js steuern die Spielwelt.
- camera.js, hud.js und interior.js zeichnen die Stationsansichten.
- audio.js und soundscape.js synthetisieren Geräusche und mischen die Innen- und Außenperspektive.
- main.js verbindet die Systeme in der Animationsschleife.

Mit Node.js ab Version 20 im Projektordner **node tests/smoke.cjs** ausführen. Die Tests laden die tatsächlichen Skripte mit Three.js, ersetzen aber WebGL, DOM, Canvas und Speicher durch Testobjekte. Sie prüfen Stationswechsel, Ressourcen, Menü und die Abschlussbedingungen aller vier Aufträge. Grafik, Shader, Ton und Pointer Lock separat im Browser testen.

Three.js r160 ist lokal unter vendor enthalten. Die MIT-Lizenz liegt neben der Bibliothek.
