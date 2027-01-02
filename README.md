# Guitar Studio

Deutschsprachige responsive Gitarren-Lernplattform (Version 4.1). Rein statisch, ohne Server oder externe Abhängigkeiten.

## Start

index.html im Browser öffnen oder im Projektverzeichnis `python3 -m http.server 8000` ausführen und http://localhost:8000 öffnen. Offline/PWA benötigt HTTPS oder localhost und einen ersten erfolgreichen Online-Aufruf.

## GitHub Pages

Repository anlegen, den Inhalt dieses Ordners in dessen Wurzel hochladen. Unter Settings → Pages „Deploy from a branch“, main und /(root) wählen. Bei kostenlosem GitHub-Konto ist hierfür in der Regel ein öffentliches Repository erforderlich. Kein privater Lernfortschritt wird an GitHub übertragen.

## Version 4.1 – Zentrale Einstellungen

- Einstellungen im Hauptmenü: eigener SoundFont für alle Notenplayer, Kursklang nach Stilrichtung oder einheitlich, Vorgaben für Notenansicht, Metronom und Loop.
- Klang und Effekte von Guitar Flow zentral; direkter Lautstärkeregler bleibt verfügbar. Vorhandene gerätebezogene Klangwahl wird übernommen. Der SoundFont bleibt lokal, Guitar Flow nutzt weiterhin seine eigene Synthese.

## Version 4.0 – Einfacher üben

- Fünf mobile Hauptbereiche: Start, Kurse, Üben, Repertoire und Menü. Dieselben direkten Ziele in der Desktop-Navigation, einklappbare Funktionsgruppen mit Suche. Alle bisherigen Seiten bleiben erreichbar.
- Kompakte Startseite mit nächster Lektion und kurzem Direktzugriff; separate Kursübersicht und Übungszentrale. Lernziel und Zeitbudget im Übungsplan sind aufklappbar.
- Guitar Flow direkt in der Player-Leiste, Klangwahl und einfache Vorschau in einem kompakten Abschnitt. Vorhandene Partituren, Einstellungen, Lernstände und Trainingsfunktionen bleiben unverändert.

## Version 3.9 – Gitarrenklang im Browser

- Unter „Taktbereich und Spuren“ können Kurse und Repertoire einen eigenen, rechtmäßig bezogenen General-MIDI-SoundFont (.sf2, maximal 64 MiB) aus dem Dateisystem des Geräts verwenden. Der Browser speichert ihn in IndexedDB; keine Synchronisierung, kein Server-Update. Standardklang lässt sich jederzeit wiederherstellen. Die Qualität hängt vom gewählten SoundFont ab; bei Ladefehlern wird der Standardklang verwendet.
- Guitar Flow verwendet einen sanften lokalen Dynamikkompressor zur Begrenzung lauter Spitzen, weiterhin mit der vorhandenen Saitensynthese, Klangreglern und Effekten. Eigene SF2-Dateien wirken nur auf den Notenplayer, nicht auf Guitar Flow. Keine Betriebssystem- oder Treibereinstellungen werden geändert.

## Version 3.8.3 – Einheitliche Notenansichten

- Der gemeinsame Player wendet die sichtbaren Notationseinstellungen vor dem ersten Rendern jedes Stücks explizit an. Beide aufgeräumten Notenansichten sind für alle 79 Kurslektionen getestet; beim Öffnen der Website wird eine aktuelle Version des HTML-Dokuments angefordert.

## Version 3.8.2 – Übersichtliche Noten und TAB

- „Noten + TAB“ zeigt den Notensatz ohne Greif- und Anschlagfinger; die Bundnummern bleiben ausschließlich in der TAB-Zeile. Die separate Ansicht „Noten mit Fingersatz“ bleibt unverändert.

## Version 3.8.1 – Originalansicht

- „Original“ zeigt den klassischen Notensatz ohne TAB, Fingersatz oder Akkordgriffdiagramme. „Noten mit Fingersatz“, „Noten + TAB“ und „TAB“ bleiben verfügbar. Die Partitur und ihre Spielinformationen werden nicht verändert.

## Version 3.8 – Musiklehre Pro

- 18 vertiefte Kapitel mit 98 Lernabschnitten, 99 Verständnisfragen mit Begründungen und 55 originalen Hörbeispielen; zusätzliche Tabellen und ausgewählte Notenbilder.
- Aufklappbare Prüfungscheckliste mit 12 Bronze-, 10 Silber- und 13 Gold-Übungsbereichen auf Grundlage des veröffentlichten Theorie-Katalogs ab 2025/26. Direkter Wechsel zwischen Lernstoff und Übung, Lernstand je Stufe.
- Umfangreichere Rhythmus- und Melodiediktate, Instrumenten- und Fachbegriffspools, stufengerechte Akkordaufgaben, Intervalltonräume und erweiterte Kadenzen. Textbasierte Antworten; die Notenschrift und individuelle Stimmführung können nicht vollständig automatisch bewertet werden. Der Trainingsstatus (mindestens fünf Aufgaben, mindestens 80 % richtig) ist kein offizielles Prüfungsergebnis.
- Bestehende Lernstände bleiben erhalten; für den vollständigen Kapitelabschluss sind die hinzugekommenen Fragen zu beantworten.

## Version 3.7.1 – Schlankes Studio

Der interne Noten- und TAB-Editor samt Menüeintrag und Guitar-Flow-Schaltfläche wurde entfernt. Extern bearbeitete Partituren (z. B. aus SoundScore) bleiben über den vorhandenen MusicXML-/Repertoire-Import nutzbar. Bestehende Repertoire-Dateien, TAB-Anzeige, Smart Fingering, Kursexport und Trainingsdaten bleiben unverändert. Ein eventuell gespeicherter Editorentwurf wird nicht gelöscht, ist jedoch im aktuellen Studio nicht mehr bearbeitbar.

## Version 3.1–3.7 – Guitar Studio Pro

- **3.1 Guitar Flow Pro:** Schrittmodus wartet im Mikrofonmodus auf einen erkannten Einzelton (Akkordhinweise experimentell, Überspringen möglich). Wiederholung des Bereichs, des schwächsten Takts oder +5 BPM ab 85 % sicheren Treffern bis zum Zieltempo. Taktstatistik, selbstständige Scrollgeschwindigkeit, mobiler Fokusmodus, sichtbare Anschlagfinger.
- **3.2 Klang:** lokale orientierende Klangmodulation für Palm Mute, Hammer-on/Pull-off, Slide, Vibrato, Bend (notierte Bend-Punkte soweit vorhanden) und Flageolett. Bass/Höhen, Effektintensität, vereinfachtes Verstärker-/Lautsprechermodell. Nicht jede importierte Technik, Bend-Verbindung oder Slide-Richtung kann exakt gerendert werden; Referenzklang, keine Live-Gitarreneffekte.
- **3.3 Smart Fingering Pro:** zwei Optimierungsvarianten vergleichen, Lagewechsel, Gesamtbewegung und vorbereitbare Kontakte anzeigen. Anschlagfinger-Empfehlungen und Griffvorbereitung in der alternativen TAB und Guitar Flow. Heuristische Vorschläge; nicht individuell anatomisch geprüft.
- **3.4 TAB-Editor:** eigenständige 4/4-Übung mit einer Stimme einschließlich Akkorden und Pausen, Saiten/Bünde, linke/rechte Hand, Rhythmus, Taktmarkierungen/Notizen, TAB- und Tonnamenvorschau, lokale Speicherung, Vorschauklang, Guitar Flow und MusicXML-Export. Kompatible aktive Guitar-Flow-Übung als Kopie übernehmen; komplexe Mehrstimmigkeit, andere Stimmung, Bindungen und Spezialtechniken nicht in den Basis-Editor übernehmen. Kein grafischer Notensatzeditor, keine Originaldatei wird geändert.
- **3.5 Spielerkennung:** geschätzte Ausklingdauer isolierter Einzeltöne über Signalpegel; Frequenzhinweise auf erwartete Akkordtöne. Keine sichere polyphone Transkription, keine zuverlässige Diagnose von Nebengeräuschen oder individuelle Sustain-Bewertung bei mehrstimmigem Spiel. Timing und monophone Tonhöhe bleiben eigenständige Messgrößen.
- **3.6 Coach:** letzter schwieriger Takt, passendes freies Übungsstück nach Lernziel, schwächere Prüfungsthemen und Fortschritt der drei Leistungsabzeichen im Übungsplan. Bestehende Tagespläne und synchronisierte Leistungsdaten bleiben erhalten. Neue detaillierte Taktstatistik bleibt lokal.
- **3.7 Tonstudio:** eigene Akkordfolge mit 1–32 Takten (Dur, Moll, 7, m7, maj7), Mixer für Bass, Gitarre und Schlagzeug, Begleitung mit lokaler Mikrofonaufnahme und A/B-Vergleich im Aufnahmestudio. Keine getrennte Direktaufnahme der Instrumentenstems; Kopfhörer für reine Gitarrenaufnahme empfohlen. Generische synthetische Übungsbegleitung, keine bekannten Songs.

## Version 3.0.2 – Natürlichere Gitarrenklänge

- Lokales, prozedurales Saitenmodell mit stimmgenauen Teiltönen, Saitendämpfung, Anschlagsgeräusch und Korpusresonanzen. Gitarrentöne in Griffbrett, Akkordbibliothek, Musiklehre und weiteren Übungen nutzen standardmäßig Nylon.
- Guitar Flow: Klassik/Nylon, Akustik/Stahl, E-Gitarre/Clean sowie vorhandene Overdrive-, Delay- und Hall-Effekte. Vorhandene Klangwahl bleibt erhalten; neue Einstellungen beginnen mit Nylon. Die bisherigen Repertoire- und Kursplayer bleiben beim AlphaTab-Soundfont.
- Dauerunabhängiger natürlicher Ausklang, begrenzter Speicher für wiederverwendbare Klangpuffer, keine zusätzlichen Downloads oder Samples. Die Klänge sind modelliert, keine echten Instrumentenaufnahmen.

## Version 3.0.1 – Notendauern in Guitar Flow

- Zeitproportionale Notenbalken: an der Spiellinie anschlagen, bis zum Balkenende halten; Pausen bleiben frei. Unterschiedliche Notenwerte in gleichzeitigen Stimmen bleiben einzeln erhalten. Erkannte Haltebögen verlängern den Ursprungston, ohne einen neuen Anschlag zu erzeugen.
- Referenzklang nutzt die individuelle Dauer pro Ton. Mikrofonwertung weiterhin für Anschläge und einzelne Tonhöhen, nicht Haltedauer. Lange synthetische Klänge sind auf acht Sekunden begrenzt; Bindungen, deren Ursprung außerhalb des gewählten Bereichs liegt, werden nicht neu angeschlagen.

## Version 3.0 – Musiklehre-Lernbuch

- Eigenständige, durchsuchbare Kapitel mit ausführlichen Erklärungen, Tabellen, originalen Hörbeispielen und Verständnisfragen mit Lösungsbegründung. Grundlagen, Tonarten, Harmonielehre, musikalische Gestaltung und Gitarrenpraxis.
- Interaktive Quintenzirkel-, Griffbrett-, Akkord-, CAGED-, Pentatonik- und Gehöransichten bleiben verfügbar. Leistungsabzeichen-Themen verlinken auf die entsprechenden Kapitel. Lernbuch-Fortschritt lokal; keine amtliche Prüfungsbewertung.

## Version 2.9.4 – Kompakte Akkordsuche

- Suche, Grundton, Akkordtyp und Merkliste bleiben direkt erreichbar; Griffart, Lage und Bass werden platzsparend aufgeklappt. Aktive Filter sind am Schalter erkennbar.

## Version 2.9.3 – Navigation am unteren Bildschirmrand

- Übernommenen Außenabstand der mobilen Schnellnavigation entfernt; sicherer Innenabstand für die Systemleiste bleibt erhalten.

## Version 2.9.2 – Kompakte mobile Navigation

- Mobile Schnellnavigation wieder einzeilig mit vier Direktzielen und Menü. Akkordbibliothek weiterhin auf der Startseite und im Hauptmenü.

## Version 2.9.1 – Erweiterte Akkordbibliothek

- 12 Grundtöne und 24 Akkordtypen (288 Kombinationen), lokale generierte Griffvarianten, vorhandene Einsteigergriffe, Fingersatzdiagramme, Klangvorschau und Griffbrettübergabe.
- Akkordsuche nach deutschen Namen, Filter nach Bass/Umkehrung, Lage und Griffart, lokale Merkliste. Bei erweiterten Akkorden können nicht zwingend benötigte Töne entfallen; sie werden ausdrücklich markiert. Standardstimmung, keine beliebigen Nicht-Akkordtöne als Slash-Bass. Fingersätze sind praktikable Vorschläge, keine individuelle Handprüfung.

## Version 2.9 – Smart Fingering

- Lokale alternative Fingersatzberechnung für sechssaitige Gitarrenspuren, einschließlich eigener Stimmung und Kapodaster. Vier Präferenzen: geringe Bewegung, Akkordgriffe, klassische Gitarre und E-Gitarre. Leersaiten optional; unvermeidbare bleiben zulässig.
- Begrenzte Beam-Suche in notierter Reihenfolge über die ganze Spur; simultane und gehaltene Noten, Handlage, mögliche Barrégriffe, vorbereitbare Griffe und Greiffinger 1–4. Verbindungen und Spezialtechniken werden nicht verschoben; bei nicht sicher lösbaren Passagen bleibt das Original aktiv. Kein Anspruch auf mathematisch optimalen oder medizinisch/individuell geeigneten Fingersatz.
- Separate optimierte TAB im Repertoire mit ursprünglicher Partitur als Rhythmusreferenz, synchron zum Mitspiel-Griffbrett und optional in Guitar Flow. Finger- und Lagevorschläge sind heuristisch, nicht als verbindliche Griffvorschrift gedacht. Originaldatei, Originalnotation, Audio und Export bleiben unverändert. Berechnung nur lokal; Wiederholungen und individuelle Handanatomie werden nicht modelliert.

## Version 2.8 – Leistungsabzeichen Südtirol

- Eigener Prüfungsbereich Bronze, Silber und Gold: Gehör, Musiktheorie, praktische Übungen, Prüfungsprogramm und Trainingssimulation. Orientiert an den offiziellen Theorieanforderungen ab 2025/26 sowie Gitarrenanforderungen ab 2022 (Links im Studio).
- Generierte Gehör- und Theoriefragen, selbständige Textantworten, Notenbild-Aufgaben, Wiederholung mit lokaler Statistik. Inhaltliches Training, keine amtliche Prüfungsbewertung; rhythmische Schreibweisen können mehrdeutig sein.
- Eigenständige Tonleiter-, Kadenz-, Zweiklang-, Begleit- und Blattspielübungen mit Guitar Flow; Noten der Pflichtwerke werden nicht mitgeliefert. Programmwahl und manuelle Praxis-Selbsteinschätzung lokal gespeichert. Interne Arbeitsmappen und individuelle Prüfungsdetails bleiben bei der Musikschule.
- Eingaben zur Notenschreibung erfolgen über Notennamen und Werttokens, nicht über einen vollständigen Partitureditor.

## Version 2.7 – Guitar Flow mit Effekten und verbessertem Import

- Clean, Crunch/Overdrive, Lead/Delay und Clean/Hall: optionale lokale Gitarrenklänge für die synthetische Referenzwiedergabe und den Tontest, nicht für das Live-Mikrofon.
- Importierte Gitarrenspuren nutzen die tatsächlichen AlphaTab-Notenstartzeiten inklusive Vor- und Nachschlag; simultane Stimmen werden zusammengeführt. Bei der Mikrofonwertung wird auf die notierten Hauptanschläge vereinfacht. Dead Notes werden als × dargestellt, nicht melodisch abgespielt.
- Bend, Slide, Hammer-on/Pull-off, Vibrato, Flageolett und Palm Mute als Technikhinweise; ihre Klangdetails bleiben vereinfacht. Wiederholungen und Tempoautomation werden weiterhin nicht expandiert.

## Version 2.6.2 – Mobile Tonwiedergabe

- Direkter Tontest mit 440-Hz-Signal und einzelnem Gitarrenton; Lautstärkeregelung, sichtbare Versionsnummer, höhere Referenzlautstärke und zeitgesteuerte Audioplanung zusätzlich zum Animationszyklus.

## Version 2.6.1 – Guitar Flow mit Ton

- Standardmodus „Mit Ton“: hörbarer Vier-Schläge-Vorzähler und synchronisierte synthetische Gitarrentöne. Keine Mikrofonwertung im Audiomodus; die Mikrofonübung bleibt ohne Referenzton, um Fehlwertungen durch Lautsprecher zu vermeiden. Lautloser Modus weiterhin verfügbar.

## Version 2.6 – Guitar Flow

- Sechs horizontale TAB-Saitenbahnen mit vorbeilaufenden Bundzahlen, Spiellinie, Vorzähler, Tempo und Taktbereich. Startseite, Training, Kurslektionen und Repertoire bieten Einstiegspunkte.
- Mikrofonmodus nutzt die vorhandene lokale Anschlag- und monophone Tonanalyse; Akkorde werden nur im Timing bewertet. Mitspielmodus ist ohne Mikrofon möglich. Latenzkorrektur manuell, keine Aufnahme.
- Vollständige Mikrofonrunden speichern Timing und Einzeltontreffer in der vorhandenen adaptiven Leistungsstatistik (mit bestehender Praim-Synchronisierung). Kein automatischer Kursabschluss.
- Importierte Gitarrenspuren mit sechs Saiten können aus dem Repertoire über Taktbereich und Spuren geöffnet werden. Lineare notierte Taktfolge bei festem Tempo; komplexe Mehrstimmigkeit, Dead Notes und Verzierungsnoten werden nicht unterstützt. Fehlende TAB-Positionen werden als spielbare Vorschläge berechnet.

## Version 2.5 – Ergonomie

- Gruppierte Navigation mit direkt erreichbarem Quintenzirkel, kompakter Startseite (nächste/letzte Lektion, Übungsplan, Schnellzugriff auf Werkzeuge) und fokussierter Ansicht ohne Seitenleiste am PC.
- Auf Mobilgeräten feste Schnellnavigation mit vollständigem, per Tastatur bedienbarem Menü. Keine horizontale Menüleiste mehr.
- Lektionsauswahl und Anleitung sind aufklappbar, Vor-/Zurück-Navigation direkt bei der Lektion. Abschließen ohne Neuinitialisierung des Notenplayers.
- Noten vor dem Mitspiel-Griffbrett, feststehende Wiedergabe- und Tempoleiste, Taktbereich/Spuren aufklappbar. Bibliotheken klappen beim Öffnen einer Partitur zu; Stückdaten bleiben direkt erreichbar.
- Bestehende Daten, Importformate, Synchronisierung und API bleiben unverändert. Fokusmodus ist eine lokale Anzeigeeinstellung.

## Version 2.4 – Freie Musikbibliothek

- 70 direkt abspielbare, kurze Studien: 30 Klassik (2 historische Sor-Etüden und 28 Originalminiaturen), je 10 originale Blues-, Fingerstyle-, Folk- und Rockstudien. Je 35 Einsteiger- und Aufbaustücke. Die Miniaturen sind bewusst kurze Lernstücke, keine Arrangements bekannter Titel.
- Historische Quelle: Fernando Sor, Op. 60, Nr. 1 und 3, Paris chez l’auteur ca. 1837, IMSLP #836891, gedruckte Seiten 2–3. Eigene Transkription mit neuen Fingersätzen und ausgeschriebenen Wiederholungen; keine moderne Ausgabe übernommen. Quellennachweise im Player.
- Noten und TAB, Gitarrenklang, Tempo, Taktloops, Schrittmodus und Übungsstudio über den vorhandenen alphaTab-Player. Filter nach Stil, Niveau, Lernstatus und Titel/Künstler. Externe Notenarchive sind verlinkt, nicht automatisch importiert.
- Übungsminuten und Selbsteinschätzung werden über die bestehenden Synchronisierungsdatensätze (IDs q01–q70) gespeichert; lokale Übungspassagen bleiben auf dem jeweiligen Gerät. Kein Serverupdate erforderlich, wenn die Praim-API bereits läuft. Keine privaten Noten werden öffentlich gespeichert.

## Version 2.3 – Repertoire nach Musikrichtungen

- Ein Musikstil pro Stück, vom Blues über Classic Rock bis Klassik und Fingerstyle. Vorhandene Stücke bleiben zunächst „Nicht zugeordnet“.
- Gemeinsamer Musikrichtungs-, Titel-/Künstler- und Favoritenfilter für lokale Stücke und die private Praim-Bibliothek.
- Musikrichtung unter „Mein Stück“ wählen und lokal speichern oder ausdrücklich auf dem Praim sichern. API v4 synchronisiert die zusätzliche Metadatenangabe; ältere Clients können weiterhin sichern, ohne gespeicherte Kategorien zu löschen. Mit älterer API bleibt die Musikrichtung zunächst lokal.

## Version 2.2 – Aufnahmestudio

- Lokale Gitarrenaufnahmen per MediaRecorder nach expliziter Mikrofonfreigabe, maximal fünf Minuten bzw. 50 MB pro Aufnahme. Wiedergabe, A/B-Vergleich, Download und Löschen. Keine Aufnahmen werden auf den Praim oder GitHub übertragen. Beim Verlassen des Studios werden Mikrofontracks beendet; beim Schließen des Browsers kann die letzte Aufnahme nicht garantiert gespeichert werden.
- Unterstützung hängt vom Browser ab (HTTPS, MediaRecorder, IndexedDB und Mikrofonberechtigung). Kein automatischer Klangvergleich oder polyphone Leistungsbewertung.

## Version 2.1 – Griffbrett-Meisterschaft

- Dreiklänge auf benachbarten Saitengruppen (Dur/Moll), Grundstellung und Umkehrungen mit geprüften Tonpositionen und maximal vier Bünden Spannweite. Markierte Töne können einzeln oder zusammen/nacheinander angehört werden.
- Benachbarte Moll-Pentatonik-Boxen mit gemeinsamen Positionen; CAGED-Durformen für alle Tonarten. Griffbrettgröße entsprechend Gitarrentyp.

## Version 2.0 – Adaptiver Tagesplan

- Fünf Aufgaben aus Technik, schwächeren Griffbrettübungen, Lernstand/fälligen Kurslektionen, Gehörbildung und musikalischer Anwendung. Zeitbudget entsprechend persönlichen Einstellungen (10–60 Minuten). Tatsächlich absolvierte Aufgaben werden ausdrücklich als Übungszeit protokolliert und synchronisiert. Die Empfehlungen werden aus den aktuellen Daten berechnet, keine automatische Bewertung der Gitarre.

## Version 1.9 – Gehörbildung

- Fünf Übungstypen mit synthetischen Tönen: Intervalle, Akkordqualitäten, Tonleitern, melodisches Gedächtnis (vier Töne) und gehörten Ton auf einer Saite finden. Referenztöne, Wiederholung, Auswertung der ersten Antwort; neue Ergebnisse mit Praim-API v3 synchronisierbar.

## Version 1.8 – Private Songbibliothek

- Eigene, rechtmäßig zugängliche Guitar-Pro/MusicXML/MuseScore-Dateien ausdrücklich auf dem Praim sichern und auf anderen Geräten lokal laden. SHA-256-Prüfsumme, unveränderliche Originaldatei, Revisionsprüfung für Übungspassagen, Tempo, Favoriten und Notizen; lokales und zentrales Löschen getrennt.
- Dateien werden erst durch die Schaltfläche „Auf Praim sichern“ übertragen. Metadatenänderungen werden lokal gespeichert und mit derselben Schaltfläche erneut gesichert; bei Konflikten Serverversion bewusst laden. Max. 30 MiB pro Datei, 100 Stücke und 250 MiB gesamt. Keine öffentlichen Uploads, kein Zugriff ohne persönlichen Schlüssel.
- Praim-API v3 erforderlich; bestehende Datenbank, Zugangsschlüssel und Proxy bleiben erhalten. Korrigiert zudem die Übernahme älterer einstelliger Lektions-IDs unter Erhalt der Kompatibilität mit älteren APIs.

## Version 1.7 – Technikstudio

- Zwölf zusätzliche Originalstudien (insgesamt 79 Lektionen): Chromatik, Fingerunabhängigkeit, Lagenwechsel, Wechselschlag, Saitensprünge, Palm Muting, Arpeggien, Travis Picking, klassische Diskant-Koordination, Hammer-on/Pull-off, Slides, Bending/Vibrato.
- Noten und TAB, Fingersätze, gemeinsamer Player, Taktloops, Tempotraining, Lernstand und Übungsprotokoll. Verbundene Töne und Bendings werden nicht im Anschlag-Rhythmustrainer bewertet.

## Version 1.6

- Improvisationsstudio mit drei 12-Takt-Bluesformen (Standard, Quick Change, Moll-Blues), allen 12 Tonarten, 40–180 BPM, vier Schlägen Vorzähler und optionaler Endlosschleife.
- Eigenständige, synthetisch erzeugte Übungsbegleitung (Bass, Akkorde/Arpeggio, Schlagzeug) im Shuffle, geraden Achteln oder Fingerstyle. Einzelne Spuren ein-/ausschaltbar; Gesamtlautstärke während der Wiedergabe regelbar. Bei Tabwechsel oder Verlassen des Studios stoppt die Wiedergabe.
- Akkordfolge und Takt-/Zählanzeige folgen derselben Web-Audio-Uhr wie die Musik. Interaktives Griffbrett mit fünf verschiebbaren Boxen bzw. ganzem Hals, Dur-/Moll-Pentatonik, Blues-Tonleiter und aktuellen Akkord-Zielnoten. Gitarrentyp und Bundzahl einstellbar. Standardstimmung.
- Vier Übungsziele: freie Improvisation, Grundtöne, Terzen/Septimen und Zwei-Takt-Phrasen mit Pausen. Allgemeine Blues-Schemata, keine nachgebildeten Songs. Begleitung ist synthetisch; es gibt keine automatische Beurteilung einer improvisierten Melodie. Einstellungen bleiben lokal, bestehende Praim-Synchronisierung unverändert.

## Version 1.5

- Acht Griffbrett-Quizformen: Ton finden, Ton benennen, Ton auf einer bestimmten Saite, alle Tonpositionen, exakte Oktaven auf einer anderen Saite, Intervalle (Tonklassen), Akkordtöne und Tonleitertöne. Die bestehenden Akkord- und Tonleiterkarten bleiben erhalten.
- Option „Schwächen gezielt wiederholen“: gewichtete Auswahl nach jüngsten Fehlern und wenig geübten Tönen/Saiten/Positionen. Die persönliche Übersicht zeigt die Leistung und empfiehlt eine Übung. Mehrteilige Aufgaben zählen als eine Frage, bei einem Fehler oder Lösungsanzeige gilt die erste Runde als nicht korrekt.
- Neue Leistungsdaten für Griffbrett, Rhythmus und Tonhöhe, einschließlich beobachtetem Tempo. Historische aggregierte Trainerwerte bleiben lokal erhalten, werden jedoch nicht rückwirkend in die neue Einzelstatistik umgerechnet. Die Übersicht basiert auf den 250 jüngsten Ergebnissen.
- Trainingsergebnisse werden als unveränderliche Ereignisse lokal gespeichert und mit einer aktualisierten Praim-API (Version 2) zusammengeführt. Bei alter API läuft die bisherige Kurssynchronisierung weiter, Trainingsergebnisse bleiben lokal, bis das Update erfolgt. Das Backend akzeptiert bis zu 15.000 Trainingsergebnisse; bei Erreichen der Grenze bleiben weitere Ergebnisse lokal. Keine Audio-/Notendateien werden synchronisiert.

## Version 1.4

- Neuer Bereich „Mein Lernstand“: besuchte und abgeschlossene Lektionen, letzte besuchte Lektion, Übungsprotokoll und Lernziele/Übungsplan geräteübergreifend synchronisieren.
- Private Single-User-API für Praim (FastAPI, SQLite, Bearer-Zugangsschlüssel, HTTPS-Reverse-Proxy); Konfiguration je Browser. Ohne Konfiguration bleibt der Lernstand lokal.
- Offline-Änderungen werden in einer lokalen Warteschlange gehalten; einzelne Abschlussmarkierungen werden synchronisiert, Übungseinträge mit eindeutigen IDs zusammengeführt und bei erneuter Verbindung idempotent übertragen. Die zuletzt auf dem Server eingegangene Änderung derselben Lektion/Einstellung gewinnt. Kein automatischer Upload von Noten, Repertoire-Dateien oder Audio. Trainerstatistiken, Geräteinstellungen und Passagen bleiben vorerst lokal.
- Installation, HTTPS und Backup: siehe [server/README.md](server/README.md). Kein Zugangsschlüssel und keine Datenbank im Repository.

## Version 1.3

- Rhythmustrainer mit Vierteln, Achteln, Offbeats und gemischten Anschlägen/Pausen; 40–140 BPM, vier Schläge Vorzähler, visuelle Achtel-Zählleiste, optionaler Metronomton, einstellbare Toleranz und manueller Latenzausgleich.
- Noten im Takt: geeignete gerade 4/4-Kurslektionen mit separater Bewertung von Tonhöhe (Einzeltöne, inklusive Oktave) und Anschlagzeitpunkt. Akkorde werden nur zeitlich geprüft; Spezialtechniken wie Legato/Shuffle sind ausgeschlossen.
- Ergebnis je Anschlag: pünktlich, zu früh, zu spät oder verpasst; zusätzliche Anschläge, Zeitabweichung in Millisekunden. AudioWorklet analysiert Audio lokal; kein Mitschnitt, Upload oder Monitoring. HTTPS/localhost und AudioWorklet-fähiger Browser erforderlich.
- Kopfhörer für das hörbare Metronom empfohlen. Timing ist eine Näherung; Geräte- und Mikrofonlatenz, Umgebungsgeräusche und Anschlagtechnik beeinflussen die Bewertung. Keine Erkennung der gespielten Saite oder Akkordharmonie.

## Version 1.2

- Vereinheitlichter Player: alle 67 Kurslektionen werden direkt aus dem vorhandenen Notenmodell in alphaTab-Score-Objekte umgesetzt. Dieselben Bedienelemente, synchrones Griffbrett, Vorzähler, Notengruppen-Schrittmodus, Taktloops, Tempotraining und lokal gespeicherte Passagen wie im Repertoire. Keine doppelten Einträge im Repertoire.
- Sieben General-MIDI-Gitarrenklänge aus dem vorhandenen lokalen Soundfont, Standard je Lernrichtung, Auswahl bleibt lokal gespeichert.
- Gezielte alphaTab-Artikulationen in passenden Kurslektionen: Hammer-on/Pull-off, Slide, Ganzton-Bending, Vibrato, Palm Muting, Flageolett, Anschlagrichtung, Dynamik und umschaltbarer Shuffle. Klang ist eine Synthese-Näherung, kein realer Gitarrenmitschnitt.
- Einfache Noten-/TAB-Vorschau als Fallback; unveränderte Lektionen, Lernstände und MusicXML-Basisexport (Spezialtechniken sind dort nicht vollständig enthalten). Die bestehenden Kursübungen bleiben im 4/4-Takt.

## Version 1.1

- Mikrofon-Stimmgerät mit chromatischer, automatischer Saiten- oder manueller Saitenauswahl; Cent- und Frequenzanzeige, A4 einstellbar (430–450 Hz), fünf Stimmungen (Standard, Drop D, DADGAD, Halbton tiefer, Open G).
- Lokale monophone Tonerkennung auf Basis einer YIN-artigen Periodenanalyse, mögliche Griffpositionen des erkannten Tons inklusive Oktave.
- Mitspieltrainer mit 12 zufälligen Einzeltönen oder den einzelnen Notengruppen einer Kurslektion. Akkordgruppen und Pausen werden übersprungen; korrekte Tonhöhe inklusive Oktave innerhalb ±35 Cent und stabiler Ton lösen den nächsten Schritt aus. Keine Erkennung der tatsächlich verwendeten Saite, Akkorde oder Rhythmik.
- Mikrofon erst nach explizitem Start und Browserfreigabe; kein Mitschnitt, kein Upload, kein Audio-Monitoring. Beim Verlassen des Bereichs oder Wechsel in einen anderen Tab werden die Mikrofontracks beendet. HTTPS/localhost und unterstützter Browser erforderlich.
- Automatisierte Tonerkennungstests mit synthetischen Signalen; reale Mikrofonqualität hängt vom Gerät, Signal und Umgebungsgeräuschen ab.

## Version 1.0

- 67 Lektionen: 15 Grundlagen, je 12 für Klassik, Fingerstyle, akustischen Blues und E-Gitarre, 4 Theorie-Praxisübungen. Die Kurse sind in aufeinander aufbauende Module unterteilt und enthalten Schwierigkeitsgrade, technische Übungen, Übungsanweisungen und Lernziele.
- Persönlicher Übungsplan mit Schwerpunkt, Erfahrungsstufe, Einheitsdauer und Wochenziel. Empfehlungen für Aufwärmen, Hauptlektion und Anwendung/Wiederholung; Wochenübersicht und manuelles Übungsprotokoll.
- Selbsteinschätzung je Lektion: schwierig (erneut nach 1 Tag), wiederholen (3 Tage), sicher (7 Tage). Letzteres markiert die Lektion als abgeschlossen. Der Plan ist lokal, ohne automatische Leistungsbewertung oder geräteübergreifende Synchronisierung.
- Die Notenübungen sind eigenständige technische Lernstudien in 4/4. Spezialtechniken wie Bendings, Legato, Vibrato, Flageolett und Shuffle werden erklärt, aber in der einfachen Synthese nicht originalgetreu artikuliert.

## Version 0.9

- Interaktiver Quintenzirkel mit 12 Durtonarten und parallelen natürlichen Molltonarten, korrekter deutscher Notenbezeichnung und Vorzeichen; Fis/Ges als enharmonische Entsprechung.
- Tonleiterkarte, Stufenakkorde (Drei-/Septakkorde), theoretische Umkehrungen mit Hörvorschau, Intervalle, Quintenzirkel-Quiz und Intervall-Gehörtraining mit lokaler Statistik.
- CAGED-Durformen: fünf verschiebbare Griffe mit Tabulaturwerten und Griffbrett-Anzeige. Bei Molltonarten wird die parallele Durtonart verwendet.
- Fünf Moll-Pentatonik-Boxen in allen zwölf Tonarten; automatische Oktavverschiebung bei kürzerem Griffbrett. Grundtöne und Intervalle farbig hervorgehoben.
- Alle Theorie-Ansichten in Standardstimmung, Klangvorschau für einzelne Töne, Akkorde und elementare Tonleiterübungen.

## Version 0.8

- Übungsstudio im Repertoire: einzelne Notengruppen (eine Note oder ein Akkord pro Beat/Stimme) in notierter Reihenfolge anhören und am Griffbrett anzeigen, vor/zurück navigieren. Bei „Alle Spuren“ wird die erste Spur verwendet.
- Vorzähler beim Start der regulären Wiedergabe (integrierter alphaTab-Vorzähler) und automatisches Tempotraining mit konfigurierbarem Start/Ziel, prozentualer Steigerung und Wiederholungszahl. Nach den vorgesehenen Durchgängen am Zieltempo endet das Training.
- Benannte Übungspassagen pro importierter Datei speichern und lokal wieder laden (Taktbereich, Tempo, Spur und Loop). Bei Wiederholungszeichen folgt die reguläre Wiedergabe der MIDI-Wiedergabereihenfolge.

## Version 0.7

- Synchrones Mitspiel-Griffbrett im Repertoire: notierte Saiten und Bünde, Akkorde, wählbares System, Stimmung/Kapodaster, automatische horizontale Lagenverfolgung und Notennamen. Ohne Saitenpositionen werden mögliche Positionen in angenommener Standardstimmung (falls keine Stimmung angegeben ist) separat markiert. Nicht als verbindlicher Fingersatz zu verstehen.
- Tippen auf einen Notenbeat zeigt dessen Positionen; Pausen und Taktwechsel werden aktualisiert.

## Version 0.6

- Repertoire: eigene Dateien lokal importieren (Guitar Pro GP3–8 einschließlich GPX, MusicXML/XML/MXL sowie MuseScore MSCX/MSCZ als Basisimport).
- Notation und Tabulatur, Spurwahl, Solo/Stumm, Tempo, Metronom, Taktbereich und Wiederholung; Wiedergabe mit alphaTab und lokalem Soundfont.
- Importierte Originaldateien bleiben in IndexedDB im eigenen Browser; kein Upload an GitHub oder andere Dienste, keine geräteübergreifende Synchronisierung.
- MuseScore-Dateien werden lokal in MusicXML übersetzt. Komplexe Stimmen, Tuplets, Bindungen, Spieltechniken und Layout können abweichen; für höhere Wiedergabetreue nach Möglichkeit MusicXML aus MuseScore exportieren.
- Noten-Engine: [alphaTab 1.8.4](https://github.com/CoderLine/alphaTab), MPL-2.0. Lizenzhinweise für Engine, Bravura und Soundfont liegen unter `vendor/`.

## Version 0.5

- 6 Lernbereiche mit insgesamt 27 Lektionen: 15 aufeinander aufbauende Anfängerlektionen (Haltung, Stimmen, Anschlag, Noten/TAB, Rhythmus, Koordination, offene Akkorde, Akkordwechsel, Strumming, Arpeggien und Abschlussübung) und 12 Vertiefungsübungen einschließlich 5 neuen Übungen für E-Gitarre (Wechselschlag, Powerchords, Palm Muting, Moll-Pentatonik, Akkordtöne)
- Freie Wahl der Lernroute für Anfänger oder bereits Spielende; Lernziele, Übungsaufgaben und Selbstkontrolle
- Stimmreferenz mit sechs synthetischen Tönen in Standardstimmung (kein Mikrofontuner)
- Standardnotation (oktavierte Gitarrennotation), Tabulatur, Fingersätze, synthetische Vorschau, Tempo, Taktloop und Metronom
- MusicXML-Export mit Saiten-/Bundangaben für MuseScore; keine separate TAB-Notenzeile im eigenen Übungs-MusicXML
- Metronom, Griffbrett für klassische Gitarre, Westerngitarre und E-Gitarre (18–24 Bünde je nach Typ), Tonleiteranzeige und lokale Speicherung der Instrumentwahl
- Akkordbibliothek mit 20 Akkorden und 34 Griffvarianten (offene Griffe, Barré, Septakkorde und Powerchords), Griffbilder, Fingersätzen, synthetischer Akkord- und Arpeggiowiedergabe und Anzeige auf dem Griffbrett
- Griffbrett-Training: Ton finden, markierten Ton benennen, Akkordtöne finden; alle 12 Grundtöne, 12 Akkordtypen (144 Kombinationen), 8 Tonleiterarten, verschiebbare Griffvarianten für gängige Akkordfamilien, Intervalle, Lage-/Saitenfilter und lokale Quizstatistiken
- Hell-/Dunkelmodus, lokale Lernfortschrittspeicherung
- Offline-PWA; keine Konten oder geräteübergreifende Synchronisierung

Die Übungen sind elementare eigenständige Lernmuster, nicht Auszüge aus Liedern. Das Notenmodell unterstützt aktuell 4/4-Takte mit ganzen, halben, Viertel- und Achtelnoten sowie Pausen, einzelnen oder simultanen Tönen. Der neue Repertoire-Player verwendet ein separates, umfangreicheres Notenmodell.
