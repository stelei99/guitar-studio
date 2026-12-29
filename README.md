# Guitar Studio

Deutschsprachige responsive Gitarren-Lernplattform (Version 0.1). Rein statisch, ohne Server oder externe Abhängigkeiten.

## Start

index.html im Browser öffnen oder im Projektverzeichnis `python3 -m http.server 8000` ausführen und http://localhost:8000 öffnen. Offline/PWA benötigt HTTPS oder localhost und einen ersten erfolgreichen Online-Aufruf.

## GitHub Pages

Repository anlegen, den Inhalt dieses Ordners in dessen Wurzel hochladen. Unter Settings → Pages „Deploy from a branch“, main und /(root) wählen. Bei kostenlosem GitHub-Konto ist hierfür in der Regel ein öffentliches Repository erforderlich. Kein privater Lernfortschritt wird an GitHub übertragen.

## Version 0.1

- 4 Lernbereiche mit 7 einfachen Viertelnotenübungen
- Standardnotation (oktavierte Gitarrennotation), Tabulatur, Fingersätze, synthetische Vorschau, Tempo, Taktloop und Metronom
- MusicXML-Export mit Saiten-/Bundangaben für MuseScore; derzeit keine Importfunktion und keine separate TAB-Notenzeile im exportierten MusicXML
- Metronom, Griffbrett, Hell-/Dunkelmodus, lokale Lernfortschrittspeicherung
- Offline-PWA; keine Konten oder geräteübergreifende Synchronisierung

Die Übungen sind elementare eigenständige Lernmuster, nicht Auszüge aus Liedern. Das Notenmodell unterstützt aktuell 4/4-Takte aus vier Viertelschlägen mit einzelnen Noten oder simultanen Tönen. Komplexe Rhythmik, unabhängige Stimmen und Repertoireverwaltung folgen.
