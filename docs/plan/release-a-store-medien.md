# Release A – Aufnahmeplan für Store und Web

Medien für DE, en-US und en-GB mit eindeutigem Build, Commit und Scope erfassen. Lernpfad, Einführung, Aufgabe und Hinweis als vier Store-Motive. Ein kurzes vorgesehenes Video zeigt die echte Bedienung. Die Screenshots werden nach Fachfreigabe mit einem Kursstand aufgenommen, den der Kern-Build tatsächlich ausliefert.

## Android

1. Einen Kern-Preview- oder Beta-Build mit passender Paket-ID installieren. Im Emulator ein sauberes Profil öffnen und die App-Sprache jeweils umstellen. Bildschirmgröße und Auflösung passend zum Zielgerät wählen.
2. Aufnahme am Emulator mit `adb exec-out screencap -p > bild.png` und `adb shell screenrecord /sdcard/harmonia.mp4` starten. Danach die Datei per `adb pull` in den privaten Medienordner übernehmen.
3. Prüfdateien als Emulatoraufnahmen kennzeichnen. Für den bestehenden Release-Gate-Nachweis echte Geräte verwenden und Geräte-/Aufnahmebeleg getrennt erfassen.

## iOS

1. EAS baut den bestätigten Kandidaten für TestFlight. Für Phillips Mac einen Simulator-Build aus demselben Quellcommit zusätzlich vorsehen. Xcode Simulator booten und das App-Bundle mit `xcrun simctl install booted APP` installieren.
2. `xcrun simctl io booted screenshot PFAD` oder `xcrun simctl io booted recordVideo PFAD` verwenden. Die Aufnahme auf dem echten iPhone separat für die Store-Medienabnahme durchführen.
3. Statusleiste und Locale reproduzierbar einstellen. App-Funktion, Ton und Bildausschnitt vor dem Upload kontrollieren. Bleibende Statusangaben müssen dem tatsächlich gezeigten Build entsprechen.

## Web und Paket

Die Webreferenz nutzt den isolierten Produktions-Export mit `kern-v1`. Solange der öffentliche Katalog leer ist, bilden Referenzen nur die tatsächlich im Build erreichbaren Einstiege ab. Das bestehende `store:capture` zeichnet den vollständigen Kursablauf gegen die isolierte Vorschau auf. `store:prepare` übernimmt nur echte referenzierte Medien aus einem passenden Manifest mit Prüfsummen. Das native Gate bleibt offen, bis die geprüften Geräteaufnahmen verfügbar sind.

Festhalten pro Motiv: Sprache, Plattform, Gerät/Simulator, OS, Build und Commit, Scope, Screenshot-Pixelmaß beziehungsweise Videoformat, Prüfsumme, private Belegreferenz und Ergebnis der Sichtung. [Storefront-Verfahren](store-auftritt-und-website.md)
