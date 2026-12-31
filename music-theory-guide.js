/* Guitar Studio – self-contained music theory course. Original pedagogical examples. */
'use strict';
const mtgQ=(question,options,correct,why)=>({question,options,correct,why});
const mtgS=(title,text,table)=>({title,text,table});
const mtgE=(label,notes,kind='sequence',staff=false)=>({label,notes,kind,staff});
const mtgChapters=[
{id:'notation',group:'Grundlagen',level:'bronze',title:'Notenschrift und Tonhöhen',exam:['notes'],sections:[
 mtgS('Das Notensystem','Fünf Notenlinien bilden ein System. Töne stehen auf Linien und in Zwischenräumen; Hilfslinien erweitern den Tonumfang. Mit dem Notenschlüssel wird festgelegt, welche Tonhöhe einer Linie entspricht. Die Stammtöne lauten C, D, E, F, G, A, H. Nach H beginnt der nächste Oktavraum wieder mit C.',[['Schlüssel','Linien von unten nach oben','Zwischenräume'],['Violin','E4 · G4 · H4 · D5 · F5','F4 · A4 · C5 · E5'],['Bass','G2 · H2 · D3 · F3 · A3','A2 · C3 · E3 · G3']]),
 mtgS('Oktavlagen und Gitarre','C4 ist das eingestrichene c (c¹, mittleres C). C3 ist das kleine c, C5 das zweigestrichene c. Auf der Gitarre ist die klingende hohe e-Saite E4. In der üblichen Gitarrennotation steht sie als E5 im Violinschlüssel: Die Gitarre klingt eine Oktave tiefer als notiert. MIDI-Töne und Griffbrettbezeichnungen im Studio geben die klingende Tonhöhe an.'),
 mtgS('Vom Notenbild zum Griffbrett','Die leeren Saiten von tief nach hoch sind E2, A2, D3, G3, H3, E4. Jeder Bund erhöht den Ton um einen Halbton. Der 12. Bund ergibt die Oktave. Ein klingendes E4 ist beispielsweise auf Saite 1 leer, Saite 2 im 5. Bund und Saite 3 im 9. Bund spielbar. Die günstigste Position hängt vom nächsten Ton ab.')
],examples:[mtgE('Klingende C-Dur-Stammtöne ab C4',[60,62,64,65,67,69,71,72],'sequence',true)],quiz:[
 mtgQ('Was bezeichnet C4?',['Das mittlere C (c¹)','Die tiefe E-Saite','Das zweigestrichene c'],0,'C4 ist c¹; C5 ist c².'),
 mtgQ('Welche Note steht im Violinschlüssel auf der untersten Linie?',['G4','E4','C4'],1,'Der Violinschlüssel legt G4 auf die zweite Linie fest.'),
 mtgQ('Wie klingt die übliche Gitarrennotation?',['Eine Oktave höher','Gleich hoch','Eine Oktave tiefer'],2,'Die Gitarrenpartitur ist oktavierend notiert.')
]},
{id:'rhythm',group:'Grundlagen',level:'bronze',title:'Notenwerte, Rhythmus und Pausen',exam:['rhythm'],sections:[
 mtgS('Taktschlag und Notenwert','Der Puls ist die regelmäßige zeitliche Orientierung. Notenwerte geben an, wie lange Töne dauern; Pausen entsprechen derselben Dauer ohne Anschlag. Bei Viertelpuls zählt eine ganze Note vier Schläge.',[['Notenwert','Dauer in Viertelschlägen'],['Ganze','4'],['Halbe','2'],['Viertel','1'],['Achtel','½'],['Sechzehntel','¼'],['Achteltriole','⅓']]),
 mtgS('Punktierung und Haltebogen','Ein Punkt verlängert den Wert um die Hälfte: punktierte Viertel = 1½ Schläge; punktierte Achtel = ¾. Ein Haltebogen verbindet zwei gleich hohe Noten zu einem einzigen Klang, auch über eine Taktgrenze. Ein Bindebogen über verschiedene Töne ist dagegen ein Artikulationszeichen und kein Haltebogen.'),
 mtgS('Unterteilen und üben','Zähle Viertel mit 1–2–3–4, Achtel mit 1-und-2-und, Sechzehntel mit 1-e-und-a. Drei Achteltriolen passen in einen Viertelschlag. Klopfe zunächst den Puls, sprich dann die Unterteilungen und spiele erst danach die Noten.')
],examples:[{label:'Vier Viertel, danach Achtel',notes:[[60],[60],[60],[60],[60],[60],[60],[60],[60],[60],[60],[60]],kind:'rhythm',durations:[1,1,1,1,.5,.5,.5,.5,.5,.5,.5,.5]},{label:'Punktierte Viertel + Achtel, anschließend Halbe',notes:[[60],[60],[60]],kind:'rhythm',durations:[1.5,.5,2]}],quiz:[
 mtgQ('Wie viele Viertel zählen in eine punktierte Halbe?',['2½','3','4'],1,'Die Hälfte von zwei ist eins: 2 + 1 = 3.'),
 mtgQ('Wie viele Sechzehntel passen in eine Viertel?',['2','3','4'],2,'Vier Sechzehntel ergeben eine Viertel.'),
 mtgQ('Was geschieht bei einem Haltebogen?',['Der zweite Ton wird neu angeschlagen','Gleich hohe Töne werden zusammengehalten','Der zweite Ton ist stumm'],1,'Der zweite Ton wird nicht neu angeschlagen.')
]},
{id:'meter',group:'Grundlagen',level:'silver',title:'Taktarten, Betonung und Synkopen',exam:['rhythm'],sections:[
 mtgS('Taktangabe lesen','Die obere Zahl gibt die Anzahl notierter Zähleinheiten, die untere den zugehörigen Notenwert an. 3/4 enthält drei Viertel; 6/8 enthält sechs Achtel, wird aber häufig als zwei punktierte Viertelschläge empfunden.',[['Takt','Typische Puls- oder Akzentstruktur'],['2/4','stark – leicht'],['3/4','stark – leicht – leicht'],['4/4','stark – leicht – mittel – leicht'],['6/8','zwei Dreiergruppen: 1-2-3, 4-5-6'],['9/8','drei Dreiergruppen']]),
 mtgS('Auftakt und Synkope','Ein Auftakt ist ein unvollständiger Beginn vor der ersten vollen Taktgruppe. Eine Synkope betont eine normalerweise schwache Position oder hält einen Ton über einen starken Schlag hinweg. Bei 4/4 ist ein Anschlag auf „und“ zwischen 2 und 3 mit Bindung über die 3 ein typisches Beispiel.'),
 mtgS('Triolen und Swing','Eine Triole teilt einen Notenwert in drei statt zwei gleich lange Teile. Swing verwendet oft ein ungleiches Achtelpaar, grob lang–kurz; das Verhältnis hängt von Tempo und Stil ab und ist nicht immer genau 2:1.')
],examples:[{label:'3/4 – drei Schläge je Takt',notes:[[72],[60],[60],[72],[60],[60]],kind:'rhythm',durations:[1,1,1,1,1,1]},{label:'6/8 – zwei Dreiergruppen',notes:[[72],[60],[60],[72],[60],[60]],kind:'rhythm',durations:[.5,.5,.5,.5,.5,.5]}],quiz:[
 mtgQ('Wie wird 6/8 häufig empfunden?',['Zwei punktierte Viertelschläge','Sechs ganze Noten','Drei Viertelschläge'],0,'Zwei Gruppen zu je drei Achteln ergeben 6/8.'),
 mtgQ('Was ist ein Auftakt?',['Eine Oktave','Ein unvollständiger Beginn vor dem Volltakt','Ein schneller Taktwechsel'],1,'Ein Auftakt führt zur ersten schweren Zählzeit.'),
 mtgQ('Was ist eine Synkope?',['Nur ein sehr schnelles Tempo','Immer eine Triole','Akzent auf schwacher Zählzeit oder Überbindung'],2,'Das übliche Betonungsmuster wird verschoben.')
]},
{id:'accidentals',group:'Grundlagen',level:'bronze',title:'Vorzeichen und Enharmonik',exam:['enharmonic','notes'],sections:[
 mtgS('Kreuz, Be und Auflösungszeichen','Ein Kreuz (♯) erhöht um einen Halbton, ein Be (♭) erniedrigt um einen Halbton. Ein Auflösungszeichen (♮) hebt ein Vorzeichen auf. Doppelkreuz und Doppel-Be erhöhen bzw. erniedrigen um zwei Halbtöne. Vorzeichen am Schlüssel gelten als Tonartvorzeichnung durchgehend; ein Versetzungszeichen vor einer Note gilt normalerweise für dieselbe Tonhöhe im betreffenden Takt.'),
 mtgS('Deutsche Notennamen','Bei Erhöhung wird -is angehängt: C → Cis. Bei Erniedrigung -es, mit Ausnahmen Es, As und B (erniedrigtes H). Internationale Akkordsymbole verwenden B für das deutsche H und B♭ für deutsches B.',[['Gleichklingende Töne','Halbtonposition'],['Cis / Des','zwischen C und D'],['Dis / Es','zwischen D und E'],['Fis / Ges','zwischen F und G'],['Gis / As','zwischen G und A'],['Ais / B','zwischen A und H']]),
 mtgS('Warum verschiedene Namen?','Auf der gleichstufig gestimmten Gitarre klingen Cis und Des gleich. Trotzdem bezeichnet die Schreibweise eine andere musikalische Funktion: D-Dur braucht Cis als siebte Stufe, Des-Dur Des als Grundton. Beim Schreiben einer Tonleiter kommt jeder Stammtonbuchstabe einmal je Oktave vor.')
],examples:[mtgE('C – Cis/Des – D',[60,61,62],'sequence',true)],quiz:[
 mtgQ('Welcher Ton klingt wie Fis?',['F','Ges','G'],1,'Fis und Ges bezeichnen dieselbe Tonhöhe in gleichstufiger Stimmung.'),
 mtgQ('Wie heißt international der deutsche Ton H?',['B','B♭','A'],0,'International B ist deutsch H.'),
 mtgQ('Um wie viele Halbtöne erniedrigt ein Doppel-Be?',['1','2','3'],1,'Zwei Be entsprechen zwei Halbtonschritten.')
]},
{id:'intervals',group:'Tonhöhen & Tonarten',level:'bronze',title:'Intervalle: Größe und Qualität',exam:['intervalWrite','intervalEar'],sections:[
 mtgS('Zwei Dinge bestimmen','Ein Intervall beschreibt den Abstand zweier Töne. Zuerst werden die Stammtonbuchstaben einschließlich Anfang und Ende gezählt: C–E = Terz. Danach entscheidet der Halbtonabstand über die Qualität: C–Es = kleine Terz (3), C–E = große Terz (4). Auf dem Griffbrett entspricht ein Bund einem Halbton.',[['Intervall','Halbtöne','Beispiel ab C'],['reine Prime','0','C'],['kleine/große Sekunde','1 / 2','Des / D'],['kleine/große Terz','3 / 4','Es / E'],['reine Quarte','5','F'],['ü. Quarte / v. Quinte','6','Fis / Ges'],['reine Quinte','7','G'],['kleine/große Sexte','8 / 9','As / A'],['kleine/große Septime','10 / 11','B / H'],['reine Oktave','12','C nächste Oktave']]),
 mtgS('Rein, klein, groß, übermäßig, vermindert','Prime, Quarte, Quinte und Oktave sind in der Standardform rein. Sekunde, Terz, Sexte und Septime sind klein oder groß. Durch Erhöhung oder Erniedrigung entstehen übermäßige bzw. verminderte Intervalle. C–Fis ist eine übermäßige Quarte, C–Ges eine verminderte Quinte: gleich klingend, anders geschrieben.'),
 mtgS('Umkehrung und zusammengesetzte Intervalle','Wird der tiefere Ton um eine Oktave nach oben versetzt, ergänzen sich die Intervallzahlen zu neun: Terz ↔ Sexte, Quarte ↔ Quinte. Groß ↔ klein, rein ↔ rein. Eine None besteht aus Oktave + Sekunde (13/14 Halbtöne), eine Dezime aus Oktave + Terz (15/16).')
],examples:[mtgE('Kleine Terz C–Es',[60,63]),mtgE('Große Terz C–E',[60,64]),mtgE('Reine Quinte C–G',[60,67],'chord'),mtgE('Große Dezime C–E über der Oktave',[60,76])],quiz:[
 mtgQ('Wie viele Halbtonschritte hat eine große Terz?',['3','4','5'],1,'Die kleine Terz hat drei, die große vier.'),
 mtgQ('Welches Intervall ist C–Fis?',['Verminderte Quinte','Reine Quarte','Übermäßige Quarte'],2,'C–F ist eine Quarte; Fis erhöht sie um einen Halbton.'),
 mtgQ('Wie heißt die Umkehrung einer kleinen Terz?',['Große Sexte','Kleine Sexte','Reine Quinte'],0,'3 + 6 = 9; klein wird groß.')
]},
{id:'scales',group:'Tonhöhen & Tonarten',level:'bronze',title:'Dur und die drei Molltonleitern',exam:['scale','degree'],sections:[
 mtgS('Dur','Dur hat die Schrittfolge Ganz–Ganz–Halb–Ganz–Ganz–Ganz–Halb. Ausgangspunkt ist die Tonika. Der siebte Ton liegt einen Halbton unter der Oktave und ist der Leitton. Beispiel D-Dur: D E Fis G A H Cis D. Die Halbtonschritte liegen zwischen Stufe 3/4 und 7/8.'),
 mtgS('Natürliches, harmonisches und melodisches Moll','Natürliches Moll hat die Halbtonschritte zwischen 2/3 und 5/6. Harmonisch Moll erhöht Stufe 7 für eine stärkere Dominante. Melodisch Moll erhöht in klassischer Theorie aufwärts Stufe 6 und 7, abwärts kehrt es zum natürlichen Moll zurück. Im Jazz wird melodisch Moll häufig in beiden Richtungen gleich gespielt.',[['a-Moll','Töne aufwärts'],['Natürlich','A H C D E F G A'],['Harmonisch','A H C D E F Gis A'],['Melodisch','A H C D E Fis Gis A']]),
 mtgS('Tonleitern systematisch bilden','Schreibe zuerst acht Stammtonbuchstaben vom Grundton bis zur Oktave. Setze danach Vorzeichen entsprechend der Schrittfolge. Spiele den Grundton und die Oktave auf der Gitarre; kontrolliere jeden Abstand in Bünden. Paralleltonarten teilen ihre Vorzeichen, nicht aber den Grundton.')
],examples:[mtgE('C-Dur',[60,62,64,65,67,69,71,72]),mtgE('a-Moll natürlich',[57,59,60,62,64,65,67,69]),mtgE('a-Moll harmonisch',[57,59,60,62,64,65,68,69]),mtgE('a-Moll melodisch aufwärts und abwärts',[57,59,60,62,64,66,68,69,67,65,64,62,60,59,57])],quiz:[
 mtgQ('Welche Halbtonschritte besitzt Dur?',['2/3 und 5/6','3/4 und 7/8','1/2 und 4/5'],1,'Die Durformel lautet G G H G G G H.'),
 mtgQ('Welche Stufe wird in harmonisch Moll erhöht?',['6','3','7'],2,'Die erhöhte siebte Stufe erzeugt einen Leitton.'),
 mtgQ('Welche Töne werden in klassisch melodisch Moll aufwärts erhöht?',['6 und 7','2 und 3','4 und 5'],0,'Gegenüber natürlich Moll werden 6 und 7 erhöht.')
]},
{id:'circle',group:'Tonhöhen & Tonarten',level:'bronze',title:'Quintenzirkel und Tonarten',exam:['scale'],sections:[
 mtgS('Der Aufbau','Gehe von C im Uhrzeigersinn in reinen Quinten aufwärts: C–G–D–A–E–H–Fis–Cis. Dabei kommt jeweils ein Kreuz hinzu. Gegen den Uhrzeigersinn gehst du in Quinten abwärts: C–F–B–Es–As–Des–Ges–Ces; pro Schritt kommt ein Be hinzu. Fis und Ges sind enharmonisch gleich klingend, anders notiert.'),
 mtgS('Vorzeichensystem','Die Reihenfolge der Kreuze lautet Fis, Cis, Gis, Dis, Ais, Eis, His. Die Be-Reihenfolge ist B, Es, As, Des, Ges, Ces, Fes. Bei Kreuztonarten ist der letzte erhöhte Ton einen Halbton unter dem Grundton der Durtonart. Bei Be-Tonarten ist ab zwei Be das vorletzte Be der Durgrundton; F-Dur hat nur B.',[['Dur','Vorzeichen','Paralleles Moll'],['C','keine','a'],['G','Fis','e'],['D','Fis, Cis','h'],['F','B','d'],['B','B, Es','g'],['Es','B, Es, As','c']]),
 mtgS('Paralleltonart und harmonische Beziehungen','Die parallele Molltonart beginnt auf Stufe 6 der Durtonleiter. C-Dur und a-Moll haben dieselben Vorzeichen. Nachbartonarten im Zirkel unterscheiden sich um ein Vorzeichen und besitzen gemeinsame Töne; das macht sie häufige Ziele für musikalische Tonartwechsel.')
],examples:[],tool:'scale',quiz:[
 mtgQ('Welche Tonart hat zwei Kreuzvorzeichen?',['G-Dur','D-Dur','A-Dur'],1,'G hat eins, D zwei und A drei Kreuze.'),
 mtgQ('Paralleles Moll zu Es-Dur?',['g-Moll','c-Moll','as-Moll'],1,'Es-Dur und c-Moll teilen drei Be.'),
 mtgQ('Was liegt im Quintenzirkel direkt gegen den Uhrzeigersinn von C?',['F','G','D'],0,'Die Quinte abwärts von C führt nach F.')
]},
{id:'transpose',group:'Tonhöhen & Tonarten',level:'silver',title:'Transposition und Kapodaster',exam:['transpose'],sections:[
 mtgS('Was bedeutet transponieren?','Bei einer Transposition wird jeder Ton um dasselbe Intervall verschoben. Rhythmus, Intervallstruktur und Dur/Moll-Geschlecht bleiben gleich. C–E–G nach D-Dur wird D–Fis–A. Schreibe bei diatonischer Musik die Noten entsprechend der Zieltonart und nicht nur nach klingenden Halbtonpositionen.'),
 mtgS('Diatonisch nach Stufen übertragen','Ordne jedem Ton seine Stufe zu. Beispiel C–D–F–E = I–II–IV–III. In B-Dur ergibt das B–C–Es–D. Chromatische Töne werden zusätzlich entsprechend ihrem Versetzungszeichen übertragen.'),
 mtgS('Kapodaster','Ein Kapodaster erhöht jede Leersaite pro Bund um einen Halbton. Mit C-Dur-Griff und Kapodaster im 2. Bund klingt D-Dur. Die Form bleibt unverändert. In der Akkordbibliothek sind Griffe für Standardstimmung ohne Kapodaster angegeben.')
],examples:[mtgE('C–E–G und D–Fis–A',[60,64,67,62,66,69])],quiz:[
 mtgQ('Transponiere C–F–G einen Ganzton aufwärts.',['D–G–A','D–Fis–A','E–G–H'],0,'Alle Töne werden um zwei Halbtöne erhöht.'),
 mtgQ('Was ändert sich bei der Transposition einer Melodie?',['Ihr Rhythmus','Ihre absolute Tonhöhe','Ihre Intervallfolge'],1,'Die relativen Abstände und Rhythmen bleiben gleich.'),
 mtgQ('Welcher Akkord klingt beim E-Dur-Griff mit Kapodaster im 3. Bund?',['Fis','G','A'],1,'E drei Halbtonschritte höher ergibt G.')
]},
{id:'triads',group:'Harmonielehre',level:'bronze',title:'Dreiklänge und Umkehrungen',exam:['chordWrite','chordEar'],sections:[
 mtgS('Akkorde aus Terzen','Ein Dreiklang besteht aus Grundton, Terz und Quinte. Die beiden übereinandergeschichteten Terzen bestimmen den Akkordtyp.',[['Typ','Halbtonabstände ab Grundton','Beispiel C'],['Dur','0–4–7','C E G'],['Moll','0–3–7','C Es G'],['Vermindert','0–3–6','C Es Ges'],['Übermäßig','0–4–8','C E Gis']]),
 mtgS('Grundstellung und Umkehrungen','Der tiefste klingende Ton bestimmt die Umkehrung. Bei C-Dur liegt in Grundstellung C im Bass; in der ersten Umkehrung E, in der zweiten G. Die obere Reihenfolge darf variieren, ohne die Umkehrung zu ändern.',[['Lage','Bass','Ein mögliches Voicing'],['Grundstellung','C','C–E–G'],['1. Umkehrung','E','E–G–C'],['2. Umkehrung','G','G–C–E']]),
 mtgS('Griffe sind Voicings','Auf der Gitarre dürfen Akkordtöne verdoppelt werden. Ein C-Dur-Griff kann C–E–G–C–E enthalten; er bleibt ein Dreiklang. C/E bezeichnet C-Dur mit E im Bass. Mit getrennten Griffvarianten lassen sich Stimmführung und Melodietöne im höchsten Ton gestalten.')
],examples:[mtgE('C-Dur',[60,64,67],'chord'),mtgE('c-Moll',[60,63,67],'chord'),mtgE('C/E – erste Umkehrung',[64,67,72],'chord'),mtgE('C/G – zweite Umkehrung',[67,72,76],'chord')],tool:'chords',quiz:[
 mtgQ('Welche Töne enthält c-Moll?',['C E G','C Es G','C Es Ges'],1,'Moll hat kleine Terz und reine Quinte.'),
 mtgQ('In welcher Lage ist C/E?',['Grundstellung','Erste Umkehrung','Zweite Umkehrung'],1,'In der ersten Umkehrung liegt die Terz im Bass.'),
 mtgQ('Welche Struktur hat ein verminderter Dreiklang?',['Zwei kleine Terzen','Zwei große Terzen','Große dann kleine Terz'],0,'Zwei kleine Terzen ergeben 0–3–6.')
]},
{id:'sevenths',group:'Harmonielehre',level:'silver',title:'Septakkorde, Erweiterungen und Symbole',exam:['chordWrite','chordEar','symbols'],sections:[
 mtgS('Vierklänge','Wird auf einen Dreiklang eine weitere Terz geschichtet, entsteht ein Septakkord. Die Septime ist je nach Typ klein, groß oder vermindert. In C7 liegt B (international B♭), in Cmaj7 H (international B).', [['Symbol','Töne ab C','Halbtöne'],['C7','C E G B','0–4–7–10'],['Cmaj7','C E G H','0–4–7–11'],['Cm7','C Es G B','0–3–7–10'],['Cm7♭5','C Es Ges B','0–3–6–10'],['C°7','C Es Ges Heses','0–3–6–9']]),
 mtgS('Erweiterte Akkorde','Eine None (9), Undezime (11) oder Tredezime (13) ist eine über die Septime hinaus geschichtete Terz. C9 enthält grundsätzlich C E G B D; Cadd9 enthält C E G D ohne verpflichtende Septime. Sus2/Sus4 ersetzen die Terz durch Sekunde bzw. Quarte. Ein Powerchord C5 enthält nur Grundton und Quinte (oft mit Oktavverdopplung).'),
 mtgS('Auf der Gitarre','Bei erweiterten Voicings werden häufig Grundtöne verdoppelt oder weniger wichtige Akkordtöne wie die reine Quinte ausgelassen. In Begleitung mit Bass kann auch der Grundton entfallen. Die charakteristischen Töne müssen die gewünschte Funktion erkennen lassen. Die Akkordbibliothek zeigt ausgelassene Töne ausdrücklich an.')
],examples:[mtgE('C7',[60,64,67,70],'chord'),mtgE('Cmaj7',[60,64,67,71],'chord'),mtgE('Cm7',[60,63,67,70],'chord'),mtgE('Cadd9',[60,64,67,74],'chord')],tool:'chords',quiz:[
 mtgQ('Welche Septime hat Cmaj7?',['B','H','A'],1,'Die große Septime liegt elf Halbtöne über C: H.'),
 mtgQ('Was unterscheidet Cadd9 von C9?',['Cadd9 enthält keine verpflichtende Septime','Cadd9 enthält keine None','Cadd9 ist ein Mollakkord'],0,'Bei add9 wird die None direkt zum Dreiklang hinzugefügt.'),
 mtgQ('Welche Töne enthält Cm7♭5?',['C Es G B','C E Ges B','C Es Ges B'],2,'Mollseptakkord mit verminderter Quinte.')
]},
{id:'functions',group:'Harmonielehre',level:'silver',title:'Stufenakkorde und harmonische Funktionen',exam:['degree','cadence'],sections:[
 mtgS('Dreiklänge auf jeder Stufe','Bilde auf jeder Stufe einer Tonleiter einen Dreiklang aus leitereigenen Terzen. Die Qualität ergibt sich aus der Tonleiter, nicht aus einer willkürlichen Dur/Moll-Wahl.',[['Stufe','C-Dur','Funktion / häufige Rolle'],['I','C','Tonika (T)'],['ii','Dm','Subdominantbereich'],['iii','Em','Tonikagegenklang / Dominantparallele'],['IV','F','Subdominante (S)'],['V','G','Dominante (D)'],['vi','Am','Tonikaparallele'],['vii°','H°','Dominantbereich']]),
 mtgS('Tonika, Subdominante, Dominante','Die Tonika ist das harmonische Zentrum. Die Subdominante führt häufig davon weg, die Dominante erzeugt Spannung zur Tonika. Besonders der Leitton (H in C-Dur) tendiert nach C. In natürlichem a-Moll ist die fünfte Stufe e-Moll; im tonalen harmonischen Moll wird Gis erhöht, damit E-Dur bzw. E7 zur Tonika Am führt.'),
 mtgS('Stufen erkennen','Bestimme zuerst die Tonart. Bei D-Dur sind die Hauptdreiklänge D (I), G (IV) und A (V). Beim spontanen Begleiten hilft es, die römischen Stufen zu denken statt einzelne Akkorde auswendig zu lernen.')
],examples:[mtgE('C-Dur I–IV–V–I',[[60,64,67],[60,65,69],[59,62,67],[60,64,67]],'groups'),mtgE('a-Moll: Am–Dm–E–Am',[[57,60,64],[57,62,65],[56,59,64],[57,60,64]],'groups')],tool:'chords',quiz:[
 mtgQ('Welche Stufe ist G-Dur in C-Dur?',['IV','V','vi'],1,'G ist die fünfte Stufe von C-Dur.'),
 mtgQ('Welche Stufen heißen Hauptdreiklänge?',['I, IV, V','ii, iii, vi','I, ii, iii'],0,'Tonika, Subdominante und Dominante.'),
 mtgQ('Warum wird in a-Moll oft E-Dur statt e-Moll verwendet?',['Wegen Fis','Wegen des Leittons Gis zum A','Weil Moll immer Durakkorde ausschließt'],1,'Gis leitet einen Halbton aufwärts nach A.')
]},
{id:'cadence',group:'Harmonielehre',level:'gold',title:'Kadenzen und Stimmführung',exam:['cadence','extended'],sections:[
 mtgS('Cadenzformen','Eine Kadenz bündelt harmonische Funktionen zu einem Abschluss oder einer vorläufigen Ruhe. Die authentische Kadenz V–I hat besonders starke Schlusswirkung. IV–I wird als plagaler Schluss bezeichnet. Ein Halbschluss endet auf V, ein Trugschluss führt V statt nach I beispielsweise nach vi.',[['Form','In C-Dur'],['Authentisch','G–C'],['Plagal','F–C'],['Halbschluss','C–F–G'],['Trugschluss','G–Am'],['Vollkadenz','C–F–G7–C']]),
 mtgS('Enge Lage und Umkehrung','Bei enger Lage liegen die Töne eines Dreiklangs möglichst dicht beieinander. Verbindet man C–E–G mit F–A–C, kann C liegen bleiben, E nach F und G nach A wandern. Ein mögliches Voicing ist C–E–G → C–F–A → H–D–G → C–E–G. Die Namen der Akkorde ändern sich wegen der Umkehrungen nicht, nur ihre Basslage.'),
 mtgS('Praktische Stimmführung auf der Gitarre','Halte gemeinsame Töne möglichst auf derselben Saite und reduziere unnötige Lagenwechsel. Achte auf Basslinie, Melodie und auflösungsbedürftige Töne (etwa Septime und Leitton). Bei vierstimmigen Kadenzen sollte jeder Klang vollständig sein, soweit die Aufgabe es verlangt. Smart Fingering bietet Griffvorschläge, aber die musikalische Entscheidung bleibt bei dir.')
],examples:[mtgE('Enge Kadenz I–IV–V–I',[[60,64,67],[60,65,69],[59,62,67],[60,64,67]],'groups'),mtgE('Trugschluss V–vi statt V–I',[[59,62,67],[60,64,69]],'groups')],quiz:[
 mtgQ('Wohin geht die Dominante beim typischen Trugschluss in C-Dur?',['F','Am','C'],1,'V–vi: G–Am.'),
 mtgQ('Was ist ein Halbschluss?',['Ende auf der Dominante','Ende auf der Tonika','Ende auf vi'],0,'Der Halbschluss bleibt auf V offen.'),
 mtgQ('Welcher Ton ist C-Dur und F-Dur gemeinsam?',['E','H','C'],2,'C bleibt beim Wechsel C–F erhalten.')
]},
{id:'modes',group:'Tonhöhen & Tonarten',level:'gold',title:'Kirchentonarten, Pentatonik und Blues',exam:['modes','scale'],sections:[
 mtgS('Sieben Modi','Die Kirchentonarten ergeben sich aus verschiedenen Grundtönen innerhalb derselben diatonischen Sammlung. Ionisch entspricht Dur, äolisch natürlich Moll. Der charakteristische Ton unterscheidet oft einen Modus von vertrautem Dur oder Moll.', [['Modus','Stufen relativ zur Durtonleiter','Beispiel mit weißen Tönen'],['Ionisch','1 2 3 4 5 6 7','C'],['Dorisch','1 2 ♭3 4 5 6 ♭7','D'],['Phrygisch','1 ♭2 ♭3 4 5 ♭6 ♭7','E'],['Lydisch','1 2 3 ♯4 5 6 7','F'],['Mixolydisch','1 2 3 4 5 6 ♭7','G'],['Äolisch','1 2 ♭3 4 5 ♭6 ♭7','A'],['Lokrisch','1 ♭2 ♭3 4 ♭5 ♭6 ♭7','H']]),
 mtgS('Pentatonik und Blues-Tonleiter','Die Dur-Pentatonik enthält 1, 2, 3, 5, 6; die Moll-Pentatonik 1, ♭3, 4, 5, ♭7. In der A-Moll-Pentatonik sind das A C D E G. Die Blues-Tonleiter ergänzt ♭5 (Es). Der zusätzliche Ton wird oft als Durchgangston eingesetzt. Blues-Intonation ist nicht auf gleichstufige Halbtonschritte beschränkt.'),
 mtgS('Anwendung beim Improvisieren','Spiele A-Moll-Pentatonik über eine einfache a-Moll-Begleitung. Im Dur-Blues kann die Moll-Pentatonik über Dominantseptakkorden eine charakteristische Spannung erzeugen. Orientiere dich beim Phrasieren an den Akkordtönen und dem Rhythmus; ein Tonvorrat allein macht noch keine musikalische Phrase.')
],examples:[mtgE('D-Dorisch',[62,64,65,67,69,71,72,74]),mtgE('A-Moll-Pentatonik',[57,60,62,64,67,69]),mtgE('A-Blues-Tonleiter',[57,60,62,63,64,67,69])],tool:'pent',quiz:[
 mtgQ('Welche Stufe unterscheidet Dorisch von natürlich Moll?',['Große Sexte','Große Terz','Reine Oktave'],0,'Dorisch hat gegenüber Äolisch die erhöhte sechste Stufe.'),
 mtgQ('Welcher Ton wird zur A-Moll-Pentatonik für die Blues-Tonleiter ergänzt?',['Fis','Es','H'],1,'Die verminderte Quinte ist Es.'),
 mtgQ('Welcher Modus hat eine kleine Septime und eine große Terz?',['Phrygisch','Lokrisch','Mixolydisch'],2,'Mixolydisch entspricht Dur mit kleiner Septime.')
]},
{id:'forms',group:'Musikalische Gestaltung',level:'gold',title:'Formenlehre und musikalischer Aufbau',exam:['forms'],sections:[
 mtgS('Motiv, Phrase, Periode','Ein Motiv ist eine kurze prägnante musikalische Einheit. Eine Phrase kann aus mehreren Motiven bestehen. Eine klassische Periode besteht häufig aus Vordersatz und Nachsatz, beispielsweise vier + vier Takte, mit offener bzw. abschließender Kadenz. Nicht jede Phrase besitzt diese feste Länge.'),
 mtgS('Formen im Überblick','Formbuchstaben bezeichnen wiederkehrende oder kontrastierende musikalische Abschnitte. Sie verraten nicht deren Tonart oder Dauer.',[['Form','Schema / Kennzeichen'],['Zweiteilig','AB'],['Dreiteilig','ABA oder ABA′'],['Rondo','ABACA (Beispiel)'],['Thema und Variation','A, A′, A″ …'],['Sonatenhauptsatz','Exposition, Durchführung, Reprise'],['Fuge','Themeneinsätze in verschiedenen Stimmen']]),
 mtgS('Ein Stück analysieren','Markiere Wiederholungen, Phrasenenden, Kadenzen und Kontraste in der Partitur. Übe schwierige Phrasen getrennt und verbinde sie zu größeren Einheiten. Beim klassischen Gitarrenspiel hilft das, musikalisch zu atmen statt jeden Takt isoliert zu behandeln.')
],examples:[],quiz:[
 mtgQ('Welche Form hat ein typisches Schema ABACA?',['Rondo','Zweiteilige Liedform','Fuge'],0,'A kehrt zwischen kontrastierenden Episoden zurück.'),
 mtgQ('Welche drei Teile sind typisch für die Sonatenhauptsatzform?',['Intro, Solo, Outro','Exposition, Durchführung, Reprise','Tonika, Subdominante, Dominante'],1,'Das Thema wird vorgestellt, entwickelt und wieder aufgenommen.'),
 mtgQ('Was ist ein Motiv?',['Immer acht Takte','Ein bestimmter Gitarrengriff','Eine kurze charakteristische musikalische Einheit'],2,'Ein Motiv ist ein musikalischer Baustein.')
]},
{id:'terms',group:'Musikalische Gestaltung',level:'bronze',title:'Tempo, Dynamik, Artikulation und Spielzeichen',exam:['terms'],sections:[
 mtgS('Tempo','Tempobezeichnungen geben den Charakter und die Geschwindigkeit vor. Eine Metronomangabe wie Viertel = 72 bedeutet 72 Viertelschläge pro Minute. Manche Begriffe beschreiben Veränderungen statt eines festen Tempos.',[['Begriff','Bedeutung'],['Largo / Adagio','breit / langsam'],['Andante / Moderato','gehend / mäßig'],['Allegro / Presto','lebhaft schnell / sehr schnell'],['accelerando','allmählich schneller'],['ritardando','allmählich langsamer'],['a tempo','zum vorherigen Tempo zurück']]),
 mtgS('Dynamik und Artikulation','Dynamik betrifft die Lautstärke, Artikulation die Verbindung und den Anschlag von Tönen.',[['Zeichen / Begriff','Bedeutung'],['pp, p, mp','sehr leise, leise, mäßig leise'],['mf, f, ff','mäßig laut, laut, sehr laut'],['crescendo / diminuendo','lauter / leiser werden'],['staccato / legato','kurz getrennt / verbunden'],['Akzent','betonter Anschlag'],['Fermate','Ton oder Pause über die notierte Dauer hinaus halten']]),
 mtgS('Wiederholung und Gitarrentechnik','D.C. (Da capo) = vom Anfang, D.S. (Dal segno) = vom Zeichen, Fine = Ende, Coda = Schlussteil. Bei Gitarre: p/i/m/a stehen für Daumen, Zeige-, Mittel- und Ringfinger der Anschlaghand. 1–4 bezeichnen die Greiffinger, 0 die Leersaite. Apoyando bezeichnet angelegten, tirando freien Anschlag.')
],examples:[],quiz:[
 mtgQ('Was bedeutet ritardando?',['Allmählich langsamer','Allmählich lauter','So schnell wie möglich'],0,'Ritardando verlangsamt das Tempo.'),
 mtgQ('Was ist legato?',['Sehr laut','Verbunden spielen','Mit Wiederholung'],1,'Legato beschreibt eine gebundene Artikulation.'),
 mtgQ('Welcher Anschlagfinger ist p?',['Ringfinger','Zeigefinger','Daumen'],2,'p = pulgar (Daumen).')
]},
{id:'ear',group:'Musikalische Gestaltung',level:'silver',title:'Gehörbildung und musikalisches Diktat',exam:['intervalEar','chordEar','degree','error','dictation'],sections:[
 mtgS('Intervalle hören','Präge dir zunächst Kontraste ein: Prime gegen Oktave, kleine gegen große Terz, Quarte gegen Quinte. Singe den Grundton und den Zielton. Danach bestimme die Richtung und den Abstand. Der Tritonus ist klanglich gleich, egal ob er als übermäßige Quarte oder verminderte Quinte geschrieben ist.'),
 mtgS('Akkorde und Stufen hören','Höre zuerst den Basston, dann die oberen Stimmen. Dur und Moll unterscheiden sich durch die Terz, Septakkorde zusätzlich durch die Septime. Bei einer Umkehrung klingt der Grundton nicht notwendigerweise im Bass. Stufenhören benötigt eine Tonika als Bezugspunkt.'),
 mtgS('Melodie- und Rhythmusdiktat','Höre den Puls und die Taktstruktur. Notiere beim ersten Durchgang den Melodieverlauf und auffällige Wiederholungen; beim zweiten den Rhythmus; beim dritten kontrolliere Intervalle und Notenwerte. Auf dem Griffbrett kann derselbe Ton an mehreren Stellen liegen, doch im Diktat zählt die notierte Tonhöhe.')
],examples:[mtgE('Kontrast: kleine Terz und große Terz',[[60,63],[60,64]],'groups'),mtgE('Kontrast: Dur und Moll',[[60,64,67],[60,63,67]],'groups')],tool:'ear',quiz:[
 mtgQ('Was sollte beim Stufenhören zuerst feststehen?',['Die Tonika','Die Gitarrenmarke','Die Anzahl Bünde'],0,'Die Stufe bezieht sich auf den Grundton der Tonart.'),
 mtgQ('Was bestimmt eine Akkordumkehrung?',['Der höchste Ton','Der tiefste klingende Ton','Die Lautstärke'],1,'Der Basston bestimmt die Umkehrung.'),
 mtgQ('Was hilft beim Rhythmusdiktat zuerst?',['Tempo und Puls erfassen','Alle Tonhöhen raten','Nur den letzten Ton zählen'],0,'Die Dauer der Noten wird relativ zum Puls gehört.')
]},
{id:'instruments',group:'Musikalische Gestaltung',level:'bronze',title:'Instrumentenkunde und Gitarre',exam:['instruments'],sections:[
 mtgS('Klangerzeugung','Instrumente werden nach Art der Klangerzeugung gruppiert. Bei Saiteninstrumenten schwingen Saiten; bei Aerophonen Luftsäulen; bei Membranophonen gespannte Membranen; bei Idiophonen der Instrumentenkörper selbst. Elektronische Instrumente erzeugen Schall mit elektronischen Mitteln.',[['Familie','Beispiele'],['Zupfsaiten','Gitarre, Harfe'],['Streichsaiten','Violine, Violoncello'],['Holzbläser','Flöte, Klarinette'],['Blechbläser','Trompete, Posaune'],['Membranophone','Pauke, Trommel'],['Idiophone','Xylophon, Triangel']]),
 mtgS('Die klassische Gitarre','Die Saiten werden gezupft; Steg und Decke übertragen die Schwingung auf den Resonanzkörper. Die Länge der schwingenden Saite wird durch Greifen verkürzt. Die Mechaniken verändern die Spannung. Klassische Gitarren nutzen üblicherweise Nylonsaiten, Westerngitarren Stahlsaiten.'),
 mtgS('Elektrische Gitarre und Klang','Tonabnehmer wandeln Saitenschwingungen in elektrische Signale um. Verstärker, Lautsprecher und Effekte verändern den Klang. Verzerrung erzeugt zusätzliche Obertöne; Hall simuliert räumliche Reflexionen; Delay wiederholt das Signal.')
],examples:[],quiz:[
 mtgQ('Zu welcher Familie gehört eine Gitarre?',['Zupfsaiteninstrumente','Blechbläser','Membranophone'],0,'Die Saiten werden gezupft.'),
 mtgQ('Was passiert mit der Tonhöhe beim Greifen höherer Bünde?',['Sie sinkt','Sie steigt','Sie bleibt gleich'],1,'Die schwingende Saitenlänge wird kürzer.'),
 mtgQ('Welche Funktion haben die Mechaniken?',['Die Saitenspannung einstellen','Den Verstärker steuern','Das Tempo messen'],0,'Die Saitenspannung bestimmt mit die Tonhöhe.')
]},
{id:'guitar',group:'Gitarrenpraxis',level:'silver',title:'Griffbrett, CAGED und effiziente Griffe',exam:[],sections:[
 mtgS('Töne entlang einer Saite','Die Tonabstände sind auf jeder Saite gleich: zwischen zwei benachbarten Bünden liegt ein Halbton. Die fünf Saitenabstände in Standardstimmung sind nicht alle gleich: E–A, A–D, D–G und H–e sind Quarten; G–H ist eine große Terz. Deshalb verschieben sich Griffmuster beim Überqueren der G- und H-Saite.'),
 mtgS('CAGED-System','Die fünf offenen Dur-Griffbilder C, A, G, E und D dienen als Ausgangspunkt für verschiebbare Akkordformen. Eine Form kann mit Barré, Teilgriff oder ausgelassenen Verdopplungen in andere Lagen übertragen werden. Jede Form verbindet Akkordtöne mit benachbarten Tonleiterpositionen; vollständige verschobene Griffe sind nicht immer für jede Hand bequem.'),
 mtgS('Fingersatz und Stimmführung','Wähle Positionen nicht nur für eine einzelne Note, sondern für die nächste Phrase. Bevorzuge einen gemeinsamen Griff bei arpeggierten Akkordtönen, wenn sie gleichzeitig ohne Spannung erreichbar sind. Lass gehaltene Basstöne klingen. Smart Fingering analysiert alternative Positionen, während die Originalpartitur unverändert bleibt.')
],examples:[],tool:'caged',quiz:[
 mtgQ('Wie viele Halbtonschritte liegen zwischen G- und H-Saite?',['4','5','7'],0,'G–H ist eine große Terz.'),
 mtgQ('Wofür steht CAGED?',['Fünf Tonleitertempi','Fünf verschiebbare Dur-Griffbilder','Fünf Gitarrensaiten'],1,'C, A, G, E, D sind offene Ausgangsformen.'),
 mtgQ('Was ist ein Vorteil eines vorbereiteten Akkordgriffs?',['Er verändert den Rhythmus','Er ergänzt neue Töne automatisch','Er reduziert unnötige Fingerbewegungen'],2,'Gemeinsame Töne können vorbereitet oder gehalten werden.')
]}
];
let mtgCurrent=null,mtgAnswers={},mtgFromExam=null,mtgFilter='';
const mtgEl=id=>document.getElementById(id);
function mtgProgress(){const p=storage.get('musicTheoryProgress',{});return p&&typeof p==='object'?p:{}}
function mtgChapter(id){return mtgChapters.find(c=>c.id===id)}
function mtgForExam(topic){return mtgChapters.find(c=>c.exam.includes(topic))}
function mtgResetAudio(){if(typeof stop==='function')stop()}
function mtgPage(){
 mtgFilter='';
 if(mtgCurrent&&mtgChapter(mtgCurrent))mtgRenderChapter();else mtgOverview();
}
function mtgTop(title,sub){return '<div class="eyebrow">Verstehen & anwenden</div><h1>'+esc(title)+'</h1><p class="small">'+esc(sub)+'</p><div class="mtg-top-buttons"><button id="mtgIndex">Lernbuch</button><button id="mtgTools">Interaktive Werkzeuge</button><button data-page="exam">Leistungsabzeichen</button></div>'}
function mtgBindTop(){mtgEl('mtgIndex').onclick=()=>{mtgResetAudio();mtgCurrent=null;mtgFromExam=null;mtgOverview();window.scrollTo?.(0,0)};mtgEl('mtgTools').onclick=()=>mtgOpenTools();}
function mtgOpenTools(view){
 mtgResetAudio();storage.set('musicTheoryMode','tools');if(view){const p=storage.get('theoryPrefs',{});storage.set('theoryPrefs',{...p,view})}
 theoryPage();window.scrollTo?.(0,0);
}
function mtgReturnGuide(){mtgResetAudio();storage.set('musicTheoryMode','guide');mtgPage();window.scrollTo?.(0,0)}
function mtgOpenChapter(id){
 if(!mtgChapter(id))return;mtgResetAudio();if(mtgFromExam&&!mtgChapter(id).exam.includes(mtgFromExam.topic))mtgFromExam=null;mtgCurrent=id;mtgAnswers={};mtgRenderChapter();window.scrollTo?.(0,0)
}
function mtgOpenFromExam(level,topic){
 const c=mtgForExam(topic);if(!c)return;
 mtgCurrent=c.id;mtgAnswers={};mtgFromExam={level,topic};storage.set('musicTheoryMode','guide');go('theory');
}
function mtgExamPractice(chapter){
 const levels=[chapter.level,...Object.keys(lazLevels).filter(x=>x!==chapter.level)],supports=(level,topic)=>!!lazLevels[level]&&[...lazLevels[level].a,...lazLevels[level].b].includes(topic);
 let topic=mtgFromExam?.topic,level=mtgFromExam?.level;
 if(!topic||!chapter.exam.includes(topic)||!supports(level,topic)){level=levels.find(l=>chapter.exam.some(t=>supports(l,t)));topic=chapter.exam.find(t=>supports(level,t));}
 if(!topic||!level){go('exam');return;}
 go('exam');lazLevel=level;storage.set('lazLevel',level);lazSection='quiz';lazSession=null;lazNew(topic);
}
function mtgOverview(){
 const p=mtgProgress(),done=mtgChapters.filter(c=>p[c.id]?.best===c.quiz.length).length,stats=mtgChapters.reduce((sum,c)=>sum+(p[c.id]?.best||0),0),total=mtgChapters.reduce((sum,c)=>sum+c.quiz.length,0);
 mtgEl('content').innerHTML=mtgTop('Musiklehre','Von den Grundlagen bis zur Harmonielehre und Gitarrenpraxis.')+'<div class="panel mtg-overview"><div class="row space"><strong>'+done+' / '+mtgChapters.length+' Kapitel gemeistert</strong><small>'+stats+' / '+total+' Fragen richtig</small></div><progress max="'+mtgChapters.length+'" value="'+done+'"></progress><label class="mtg-search-label">Thema suchen <input id="mtgSearch" type="search" placeholder="z. B. Intervalle, Moll, Rhythmus" autocomplete="off"></label></div><div id="mtgIndexList"></div>';
 mtgBindTop();const input=mtgEl('mtgSearch');input.value=mtgFilter;input.oninput=()=>{mtgFilter=input.value;mtgRenderIndex()};mtgRenderIndex();
}
function mtgRenderIndex(){
 const p=mtgProgress(),query=mtgFilter.trim().toLowerCase(),matches=mtgChapters.filter(c=>!query||[c.title,c.group,...c.sections.map(s=>s.title+' '+s.text)].join(' ').toLowerCase().includes(query)),groups=[...new Set(matches.map(c=>c.group))];
 mtgEl('mtgIndexList').innerHTML=matches.length?groups.map(g=>'<section class="panel mtg-group"><h2>'+esc(g)+'</h2><div class="mtg-list">'+matches.filter(c=>c.group===g).map(c=>{const v=p[c.id];return '<button data-mtg-chapter="'+c.id+'"><div><strong>'+esc(c.title)+'</strong><small>'+esc(c.level==='bronze'?'Grundlagen':c.level==='silver'?'Vertiefung':'Fortgeschritten')+' · '+(v?.best===c.quiz.length?'✓ Gemeistert':v?(''+v.best+' / '+c.quiz.length+' Fragen'):'Noch offen')+'</small></div><span aria-hidden="true">›</span></button>';}).join('')+'</div></section>').join(''):'<div class="panel">Kein passendes Kapitel. Verwende einen anderen Suchbegriff.</div>';
 mtgEl('mtgIndexList').querySelectorAll('[data-mtg-chapter]').forEach(e=>e.onclick=()=>mtgOpenChapter(e.dataset.mtgChapter));
}
function mtgTable(rows){if(!rows)return '';return '<div class="mtg-table-scroll"><table><thead><tr>'+rows[0].map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(row=>'<tr>'+row.map((x,i)=>i===0?'<th scope="row">'+esc(x)+'</th>':'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function mtgRenderChapter(){
 const c=mtgChapter(mtgCurrent);if(!c){mtgOverview();return;}const i=mtgChapters.indexOf(c);
 mtgEl('content').innerHTML=mtgTop(c.title,c.group+' · Kapitel '+(i+1)+' von '+mtgChapters.length)+'<div class="panel mtg-reading">'+c.sections.map(s=>'<section><h2>'+esc(s.title)+'</h2><p>'+esc(s.text)+'</p>'+mtgTable(s.table)+'</section>').join('')+(c.examples.length?'<section class="mtg-examples"><h2>Hörbeispiele</h2>'+c.examples.map((e,j)=>'<div class="mtg-example">'+(e.staff&&typeof lazStaff==='function'?lazStaff(e.notes.map(m=>({m,duration:1}))):'')+'<button data-mtg-example="'+j+'">♪ '+esc(e.label)+'</button></div>').join('')+'<button id="mtgStop">■ Stopp</button></section>':'')+(c.tool||c.exam.length?'<div class="mtg-practice-links">'+(c.tool?'<button id="mtgSpecificTool">Interaktive '+(c.tool==='chords'?'Akkorde':c.tool==='pent'?'Pentatonik':c.tool==='ear'?'Gehörübung':c.tool==='caged'?'CAGED-Ansicht':'Tonleiter')+' öffnen →</button>':'')+(c.exam.length?'<button id="mtgExam">'+(mtgFromExam?'Zur Prüfungsübung zurück':'Passende Prüfungsübung →')+'</button>':'')+'</div>':'')+'</div><div class="panel" id="mtgQuiz"></div><div class="mtg-chapter-nav"><button id="mtgPrev" '+(i===0?'disabled':'')+'>‹ Vorheriges Kapitel</button><button id="mtgNext" '+(i===mtgChapters.length-1?'disabled':'')+'>Nächstes Kapitel ›</button></div>';
 mtgBindTop();mtgEl('mtgPrev').onclick=()=>{if(i>0)mtgOpenChapter(mtgChapters[i-1].id)};mtgEl('mtgNext').onclick=()=>{if(i<mtgChapters.length-1)mtgOpenChapter(mtgChapters[i+1].id)};
 if(c.tool)mtgEl('mtgSpecificTool').onclick=()=>mtgOpenTools(c.tool);
 if(c.exam.length)mtgEl('mtgExam').onclick=()=>mtgExamPractice(c);
 if(c.examples.length){mtgEl('mtgStop').onclick=mtgResetAudio;mtgEl('content').querySelectorAll('[data-mtg-example]').forEach(e=>e.onclick=()=>mtgPlay(c.examples[Number(e.dataset.mtgExample)]));}
 mtgRenderQuiz();
}
function mtgExampleEvents(e){
 const groups=e.kind==='chord'?[e.notes]:e.kind==='groups'||e.kind==='rhythm'?e.notes:e.notes.map(n=>[n]);
 let time=0;return groups.map((notes,i)=>{const dur=e.kind==='rhythm'?(e.durations[i]||1)*.65:e.kind==='groups'?1.25:e.kind==='chord'?1.8:.48,at=time;time+=dur;return {notes,time:at,duration:dur*.88};});
}
function mtgPlay(e){
 if(!e)return;mtgResetAudio();const token=playToken;
 context().then(()=>{if(page!=='theory'||token!==playToken)return;const start=audio.currentTime+.04;for(const ev of mtgExampleEvents(e))for(const m of ev.notes)pluck(m,start+ev.time,ev.duration,audio,.24/Math.sqrt(ev.notes.length))}).catch(()=>{});
}
function mtgRenderQuiz(){
 const c=mtgChapter(mtgCurrent),answered=Object.keys(mtgAnswers).length,correct=c.quiz.filter((q,i)=>mtgAnswers[i]===q.correct).length;
 mtgEl('mtgQuiz').innerHTML='<div class="row space"><h2>Wissen prüfen</h2><span class="small">'+answered+' / '+c.quiz.length+' beantwortet</span></div>'+c.quiz.map((q,i)=>{const a=mtgAnswers[i];return '<div class="mtg-question"><h3>'+esc(q.question)+'</h3><div class="mtg-options">'+q.options.map((o,j)=>'<button data-mtg-q="'+i+'" data-mtg-a="'+j+'" '+(a!==undefined?'disabled':'')+' class="'+(a!==undefined?(j===q.correct?'mtg-right':j===a?'mtg-wrong':''):'')+'">'+esc(o)+'</button>').join('')+'</div>'+(a!==undefined?'<p class="mtg-feedback" role="status">'+(a===q.correct?'Richtig. ':'Lösung: '+esc(q.options[q.correct])+'. ')+esc(q.why)+'</p>':'')+'</div>'}).join('')+(answered===c.quiz.length?'<div class="mtg-result"><strong>'+correct+' / '+c.quiz.length+' richtig</strong><button id="mtgRepeat">Fragen wiederholen</button></div>':'');
 mtgEl('mtgQuiz').querySelectorAll('[data-mtg-q]').forEach(e=>e.onclick=()=>mtgGrade(Number(e.dataset.mtgQ),Number(e.dataset.mtgA)));
 if(answered===c.quiz.length)mtgEl('mtgRepeat').onclick=()=>{mtgAnswers={};mtgRenderQuiz()};
}
function mtgGrade(i,a){
 const c=mtgChapter(mtgCurrent),q=c?.quiz[i];if(!q||mtgAnswers[i]!==undefined||!Number.isInteger(a)||a<0||a>=q.options.length)return false;
 mtgAnswers[i]=a;const p=mtgProgress(),correct=c.quiz.filter((q,j)=>mtgAnswers[j]===q.correct).length,old=p[c.id]||{best:0,attempts:0};
 if(Object.keys(mtgAnswers).length===c.quiz.length){p[c.id]={best:Math.max(old.best||0,correct),attempts:(old.attempts||0)+1};storage.set('musicTheoryProgress',p);}
 mtgRenderQuiz();return a===q.correct;
}
