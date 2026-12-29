# Guitar Studio

Deutschsprachige responsive Gitarren-Lernplattform (Version 0.3). Rein statisch, ohne Server oder externe Abhängigkeiten.

## Start

index.html im Browser öffnen oder im Projektverzeichnis `python3 -m http.server 8000` ausführen und http://localhost:8000 öffnen. Offline/PWA benötigt HTTPS oder localhost und einen ersten erfolgreichen Online-Aufruf.

## GitHub Pages

Repository anlegen, den Inhalt dieses Ordners in dessen Wurzel hochladen. Unter Settings → Pages „Deploy from a branch“, main und /(root) wählen. Bei kostenlosem GitHub-Konto ist hierfür in der Regel ein öffentliches Repository erforderlich. Kein privater Lernfortschritt wird an GitHub übertragen.

## Version 0.3

- 4 Lernbereiche mit 7 einfachen Viertelnotenübungen
- Standardnotation (oktavierte Gitarrennotation), Tabulatur, Fingersätze, synthetische Vorschau, Tempo, Taktloop und Metronom
- MusicXML-Export mit Saiten-/Bundangaben für MuseScore; derzeit keine Importfunktion und keine separate TAB-Notenzeile im exportierten MusicXML
- Metronom, Griffbrett für klassische Gitarre, Westerngitarre und E-Gitarre (18–24 Bünde je nach Typ), Tonleiteranzeige und lokale Speicherung der Instrumentwahl
- Akkordbibliothek mit 20 Akkorden und 34 Griffvarianten (offene Griffe, Barré, Septakkorde und Powerchords), Griffbilder, Fingersätzen, synthetischer Akkord- und Arpeggiowiedergabe und Anzeige auf dem Griffbrett
- Hell-/Dunkelmodus, lokale Lernfortschrittspeicherung
- Offline-PWA; keine Konten oder geräteübergreifende Synchronisierung

Die Übungen sind elementare eigenständige Lernmuster, nicht Auszüge aus Liedern. Das Notenmodell unterstützt aktuell 4/4-Takte aus vier Viertelschlägen mit einzelnen Noten oder simultanen Tönen. Komplexe Rhythmik, unabhängige Stimmen und Repertoireverwaltung folgen.
