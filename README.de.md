<p align="center">
  <img src="docs/media/logo.png" alt="C3D Reader logo" width="160">
</p>

<h1 align="center">C3D Reader</h1>

<p align="center"><strong>Bewegung erkunden. Daten prüfen.</strong></p>

<p align="center"><a href="README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a> · Deutsch · <a href="README.pt-BR.md">Português</a> · <a href="README.ru.md">Русский</a></p>

<p align="center">
  <a href="https://github.com/SourorangeChen/C3D_Reader/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/SourorangeChen/C3D_Reader?style=flat&label=stars&color=007ec6"></a>
  <a href="https://github.com/SourorangeChen/C3D_Reader/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/SourorangeChen/C3D_Reader?style=flat&label=version&color=007ec6"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/SourorangeChen/C3D_Reader?style=flat&label=license&color=007ec6"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-macOS%20%7C%20browser-e05d44?style=flat">
</p>

![C3D Reader im Überblick: ein lokaler Arbeitsbereich für C3D-Bewegungsdaten mit 3D-Markern, synchronisierten Signalen und Ereignissen sowie CSV-Export in voller Abtastrate](docs/media/overview.en.png)

Ein lokaler C3D-Viewer für Motion-Capture-Daten nach dem Vorbild von [Mokka](https://biomechanical-toolkit.github.io/mokka/), entwickelt für die Prüfung von Vicon-Aufnahmen, Ganganalysen und biomechanischen Daten. Öffnen Sie Aufnahmen, prüfen Sie 3D-Marker und synchronisierte Signale, navigieren Sie durch Gangereignisse und exportieren Sie CSV-Daten in voller Auflösung. Verfügbar sind eine macOS-Desktop-App und eine lokale Browserversion. Die Oberfläche unterstützt vereinfachtes Chinesisch und Englisch.

[Download für macOS](https://github.com/SourorangeChen/C3D_Reader/releases/latest) · [Erste Schritte](#erste-schritte) · [Entwicklung](#entwicklung-und-tests)

## Demo

Aufgenommen an der echten Oberfläche, ausschließlich mit dem generierten synthetischen Gangbeispiel: 3D-Wiedergabe → Ansichten und Markerspuren → synthetische Kraft- und EMG-Signale → Navigation durch Gangereignisse → CSV-Export → Design- und Spracheinstellungen → Anpassen der Panelgrößen.

Das Beispiel wird von `backend/demo.py` erzeugt: eine Ganzkörperfigur mit den Körperproportionen eines Erwachsenen und gewöhnlichem Gangtiming, mit 39 Markern im Stil von Plug-in Gait. Sie steht, läuft los, legt etwa 5,5 m zurück und bremst bis zum Stillstand ab, sodass die Positionsverläufe stufenweise ansteigen, statt sich als periodische Welle zu wiederholen. Jeder aufgesetzte Fuß bleibt ohne Rutschen an seiner Landestelle. Das Becken hebt sich, schwankt und rotiert über dem jeweiligen Standbein; die Füße durchlaufen Fersenkontakt (heel strike), Fußsohlenkontakt, Fersenablösung und Abstoß; die Knie beugen sich in der Schwungphase um etwa 60°; die Arme schwingen gegengleich zu den Beinen. Die beiden Seiten sind nicht symmetrisch: Schrittlänge, Bodenfreiheit des Fußes, Armschwung und Kadenz variieren bei jedem Doppelschritt leicht, und der Weg ist weder vollkommen gerade noch gleichmäßig. Im Stand trägt jeder Fuß etwa die Hälfte des Körpergewichts, Belastung und EMG unterscheiden sich bei jedem Schritt. Das Beispiel umfasst 800 Frames bei 100 Hz sowie vier Analogkanäle bei 1000 Hz. Bewegung, Kräfte, EMG, COM und Ereignisse sind illustrative, generierte Daten, keine Messungen an einer Person, und haben keine klinische Aussagekraft. Die 3D-Verbindungen sind aus den Markerbezeichnungen abgeleitete Darstellungshilfen.

![C3D Reader-Demo mit 3D-Wiedergabe, Kanalauswahl, Ereignisnavigation und CSV-Export](docs/media/demo.gif)

[Die schärfere MP4-Version ansehen](https://github.com/SourorangeChen/C3D_Reader/raw/refs/heads/main/docs/media/demo.mp4). Die Demo verwendet die Browserversion; die Desktop-App nutzt dieselbe Datenarbeitsfläche. Die aktuellen Medien enthalten nur das synthetische Beispiel, also keine Probandenbewegungen, gemessenen Signalverläufe, Quellvideos oder Aufnahmedateien.

## Funktionen

- 3D-Markerwiedergabe, Orbit, Schwenken, Zoom, Front-, Seiten- und Draufsicht sowie Umschaltung zwischen Z-up und Y-up.
- Markerauswahl, Sichtbarkeit, Beschriftungen und Spuren, die die letzten 1,5 Sekunden des ausgewählten Markers zeigen.
- Aus gängigen Bezeichnungen von Plug-in Gait abgeleitete Verbindungen; Koordinatenpunkte von Vicon-Modellen lassen sich optional ausblenden.
- XYZ-Diagramme, Modellausgaben wie Gelenkwinkel / -kräfte / -momente / -leistungen sowie Analogsignale einschließlich EMG- / IMU-Kanälen.
- Synchronisierte Zeitachse, originale Framenummern, Wiedergabe mit 0,1×–2×, Schleife, Ereignisnavigation und Beobachtungsintervalle.
- Manuelles Markieren von Fersenkontakt und Zehenablösung (toe off) links / rechts (Tasten 1–4), gespeichert in `<trial>.events.json` neben der C3D-Datei, ohne die Aufnahme zu verändern, mit CSV-Export der Ereignisse.
- Lokale Videos und nummerierte Bildsequenzen parallel zu Vicon, mit automatischem Bewegungsabgleich unter macOS, manuellen Ankerpunkten, COM-Alignment-JSON, Zeitstempel-Basislinien und Korrelationssuche auf vorhandenen Videosignalen.
- C3D-Parameterinspektor mit Gruppen, Dimensionen und Rohwerten; Umrisse der Kraftmessplatten in der 3D-Ansicht.
- Der CSV-Export umfasst standardmäßig alle Punkte der aktuellen Datei, einschließlich Modellausgaben und COM aus der Quelldatei. Wählbar sind COM / Bodenprojektionen, ein ausgewählter Kanal oder alle Analogkanäle sowie die gesamte Aufnahme oder der aktuelle Framebereich.
- Ordnerweiter CSV-Export aller Punkt-/Modell- und Analogkanäle in voller Auflösung, mit Fortschrittsanzeige, Abbruchmöglichkeit und Fehlermanifest.
- Einstellungen für dunkles / helles / System-Design und Chinesisch / Englisch, automatisch gespeichert.
- Tooltips: Ruht der Mauszeiger auf einer Schaltfläche oder Option, werden Name, Funktion und Tastenkürzel angezeigt, bei deaktivierten Elementen auch der Grund. Auch bei Tastaturfokus erscheinen sie.
- **Auto trim** (automatisches Zuschneiden): überspringt die Frames am Anfang und Ende, in denen Marker fehlen, und spielt nur den Abschnitt dazwischen ab.
- Ein größerer 3D-Bereich als Standard und verschiebbare Trennlinien für beide Seitenpanels und die Aufteilung zwischen 3D und Signalen; die Größen werden gespeichert.
- Unterstützung der aufgeteilten Vicon-Parameter für Bezeichnung, Einheit, Skalierung und Offset bei Aufnahmen mit mehr als 255 Kanälen.
- Speicherabgebildetes Lesen (Memory Mapping) und Übertragungsblöcke von 500 Frames für Aufnahmen von mehreren hundert MB.
- Eine reproduzierbare synthetische Gangdemo, sodass Sie die App ohne experimentelle Aufnahme ausprobieren können.

## Erste Schritte

### macOS-Desktop-App (empfohlen)

Laden Sie `C3D-Reader-0.4.6-macOS-arm64.dmg` unter [Releases](https://github.com/SourorangeChen/C3D_Reader/releases) herunter. Doppelklicken Sie auf das Disk-Image, ziehen Sie **C3D Reader.app** auf die Verknüpfung **Programme** (Applications) und starten Sie die App aus dem Ordner „Programme“. Werfen Sie das Disk-Image nach der Installation aus. Ein ZIP-Archiv ist ebenfalls verfügbar. Der aktuelle Build erfordert **Apple Silicon (M1 / M2 / M3 / M4 und neuer) und macOS 14+**. Ein Build für Intel-Macs ist nicht verfügbar.

Die Desktop-App enthält Python, die Lese-Engine, Chromium und die Frontend-Assets. Sie müssen weder Python noch Node.js installieren, keine Internetverbindung herstellen und keinen Webdienst selbst starten.

- Ziehen Sie eine `.c3d`-Datei in das App-Fenster, um sie zu öffnen. Aufnahmen werden direkt am Speicherort gelesen, ohne sie hochzuladen oder zu kopieren.
- Klicken Sie auf **打开 C3D (Open C3D)** oder drücken Sie **⌘O**, um eine Datei über den nativen macOS-Dialog auszuwählen.
- Öffnen Sie Dateien im Finder über **Öffnen mit** (Open With), ziehen Sie sie auf das Dock-Symbol oder öffnen Sie eine Aufnahme, bevor die App läuft. Wird die App dort noch nicht aufgeführt, wählen Sie **Öffnen mit → Andere …** und dann C3D Reader.
- Klicken Sie auf **打开文件夹 (Open folder)** oder drücken Sie **⌘⇧O**, um ein Verzeichnis mit Aufnahmen zu durchsuchen.
- Klicken Sie unten links auf **Settings** (Einstellungen) oder drücken Sie **⌘,**, um Design und Oberflächensprache zu wählen.
- Ziehen Sie den rechten Rand des Dateipanels, den linken Rand des Inspektors oder die Trennlinie zwischen 3D und Signalen. Ein Doppelklick auf eine Trennlinie setzt sie zurück. Fokussieren Sie eine Trennlinie, um ihre Position mit den Pfeiltasten zu ändern oder sie mit Enter zurückzusetzen; in Settings lässt sich das gesamte Layout zurücksetzen.
- Klicken Sie auf **Batch export CSV → Start export** und laden Sie anschließend die ZIP-Datei herunter. Bei großen Dateien werden der Frame-Fortschritt der Punkt-/Analogkonvertierung, der ZIP-Fortschritt und die verstrichene Zeit laufend aktualisiert. Wenn Sie die Oberfläche schließen oder neu laden, öffnen Sie den Dialog erneut, um sich wieder mit dem Vorgang zu verbinden.
- Beim Beenden der App oder Schließen ihres letzten Fensters wird der lokale Lesedienst automatisch gestoppt.

Der aktuelle Build ist **ad-hoc signiert; er ist weder mit einer Apple Developer ID signiert noch notarisiert**. Lokal gebaute Kopien lassen sich direkt ausführen, Gatekeeper kann jedoch eine auf einen anderen Mac heruntergeladene Kopie blockieren. Wenn Sie dem Projekt vertrauen, bestätigen Sie die Ausführung mit **Dennoch öffnen** (Open Anyway) unter macOS **Datenschutz & Sicherheit** (Privacy & Security). Deaktivieren Sie keine Sicherheitsprüfungen des Systems.

![macOS-Desktop-App von C3D Reader mit dem synthetischen Gangbeispiel](docs/desktop.jpg)

### Browserversion aus dem Quellcode starten

Erfordert **Python 3.9+** und für den ersten Frontend-Build **Node.js 22.12+ oder 24+**. Für die Installation der Abhängigkeiten ist eine Internetverbindung nötig. Nach dem Build laufen Schriften, Oberfläche und Datenverarbeitung lokal ohne CDN.

```sh
git clone https://github.com/SourorangeChen/C3D_Reader.git
cd C3D_Reader
python3 run.py
```

Legen Sie zuerst die Conda-Umgebung `c3d-reader` an, wie unten unter Entwicklung beschrieben. Der Launcher verwendet diese Umgebung, installiert fehlende Python-Abhängigkeiten, baut das Frontend und öffnet [http://127.0.0.1:8000](http://127.0.0.1:8000). Klicken Sie auf **打开文件夹 (Open folder)** und fügen Sie den Pfad zu einem Ordner mit `.c3d`-Dateien ein. Unter macOS wählen Sie dazu im Finder einen Ordner aus und drücken **⌥⌘C**, um seinen Pfad zu kopieren.

In einem Quellcode-Checkout unter macOS können Sie auch auf `Start C3D Reader.command` doppelklicken. Unter Windows führen Sie nach der Installation von Python und Node.js `start.bat` aus.

Weitere Launcher-Optionen:

```sh
python3 run.py --data "/path/to/Vicon"
python3 run.py --port 8001 --no-browser
python3 run.py --rebuild
```

Drücken Sie **Ctrl+C** in dem Terminal, in dem das Programm läuft, um den Dienst zu beenden. Standardmäßig lauscht er nur auf `127.0.0.1`. Lassen Sie externe Laufwerke verbunden, solange deren Aufnahmen gelesen werden.

## Bedienung

| Aktion                       | Bedienung                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Orbit / Schwenken / Zoom     | Ziehen mit linker Maustaste / Ziehen mit rechter Maustaste / Mausrad                                                            |
| Kanal auswählen              | Marker-, Modell- oder Analog-Tab links verwenden oder einen 3D-Marker anklicken                                                 |
| Wiedergabe / Pause           | Leertaste                                                                                                                       |
| Einzelbildschritt            | ← / →; Shift gedrückt halten, um 10 Frames zu springen                                                                          |
| Zu Intervallgrenzen springen | Home / End                                                                                                                      |
| Zu einem Sample springen     | Diagramm oder Ereignismarke anklicken oder eine originale Framenummer eingeben                                                  |
| Gangereignisse markieren     | 1 / 2 für Fersenkontakt links / rechts, 3 / 4 für Zehenablösung links / rechts; erneut drücken zum Entfernen, ⌘Z zum Rückgängigmachen |
| Aktuelle Datei exportieren   | **Export CSV** anklicken; standardmäßig sind alle Punkte und die gesamte Aufnahme ausgewählt. Bei Bedarf den aktuellen Framebereich wählen |

### Videos und Bildsequenzen synchronisieren (ab 0.4.0)

1. Öffnen Sie eine C3D-Datei, klicken Sie auf **Video sync** und importieren Sie ein Video oder nummerierte Bilder einer einzelnen Aufnahme. Drag & Drop funktioniert ebenfalls. MP4 / MOV / WebM hängen von der Codec-Unterstützung des Browsers ab; JPG- / PNG- / WebP- / BMP-Bilder werden unterstützt.
2. Bilddateinamen müssen auf ihre originale Framenummer enden, etwa `frame_000123.jpg`. Geben Sie die FPS der Aufnahme ein und wählen Sie null- oder einsbasierte Dateinamen. Bei variabler Bildrate importieren Sie eine CSV-Datei mit `frame,video_pts_s`; deren Frame-Spalte verwendet immer nullbasierte Quell-Frames. Fehlende Bilder bleiben Lücken.
3. **Ab 0.4.1 erkennt die macOS-App nach dem Import automatisch Bewegungen, gleicht sie mit dem aktuellen Vicon-Beobachtungsbereich ab und wendet einen zuverlässigen Offset an** (**Automatic alignment**). Bilder benötigen zuerst FPS oder PTS. Der Fortschritt erscheint bei Videos unter **Determine lag from one trial** und bei Bildern unter **Automatic motion alignment**. Schwache oder mehrdeutige Treffer werden nicht angewendet; die App wertet einen Offset von null nicht standardmäßig als ausgerichtet. Passen Sie den Beobachtungsbereich oder die Position der Versuchsperson an und versuchen Sie es erneut, oder wechseln Sie zu **Manual alignment**: Springen Sie auf der Zeitachse zum C3D-Frame, suchen Sie denselben Moment in den Medien und klicken Sie dann auf **Apply manual alignment**. Mit **Adjust alignment** können Sie die Ausrichtung später ändern. Wiedergabe, Zeitlupe, Schleife und Einzelbildschritte im Überlappungsbereich erfolgen über die vorhandene Zeitachse.
4. Klappen Sie **More alignment options** auf und klicken Sie auf **Import result / time offset**, um **Time alignment** zu öffnen. Dort stehen manuelle Offsets, zeitzonenbewusste Aufnahmezeitstempel, COM-Alignment-Ergebnisse und die Schätzung des Zeitversatzes aus berechneten Videosignal-CSVs zur Verfügung. COM verwendet `overall_lag_s` plus `timestamp_only_start_s` des ausgewählten Versuchs; fehlt der gemeinsame Zeitversatz, tragen nur Versuche mit Status `accepted` ihre Median-Korrektur bei.
5. **Save current alignment** lädt eine JSON-Datei mit Informationen zu Aufnahme und Medien, Timing und Belegen der Signalsuche herunter. Ab 0.4.5 bestimmt jeder Videoimport unter macOS den Zeitversatz nur aus dem ausgewählten Referenzversuch und Beobachtungsintervall. Andere Versuche übernehmen diesen Zeitversatz direkt, ohne eigene Erkennung oder eigenen Abgleich. Beim Wechsel des Versuchs bleiben Aufnahme und Zeitversatz erhalten. Wählen Sie einen anderen Versuch und nutzen Sie **Recalculate lag using this trial**, um den gemeinsamen Zeitversatz zu ersetzen; eine unzuverlässige Referenz lässt alle Versuche unausgerichtet. Separat erfasste Versuche beginnen ihre Framenummern jeweils neu; daher wird der Erfassungsbeginn aus der `.xcp`-Datei neben jeder C3D-Datei gelesen und der Offset jedes Versuchs um die Differenz verschoben. Enthält ein Video mehrere ähnliche Bewegungen und ist der Referenztreffer nicht eindeutig, werden bis zu zwei weitere Versuche an der Stelle abgeglichen, die jeder Kandidat vorhersagt; ein Kandidat wird nur akzeptiert, wenn alle eindeutig übereinstimmen. Versuche ohne `.xcp` gelten als Ausschnitte aus einer durchgehenden Erfassung; fehlt sie nur bei einigen Versuchen, erhalten diese keinen gemeinsamen Zeitversatz. Wählen Sie nach einem Neustart der App die ursprünglichen Medien und die FPS- / PTS-Einstellungen der Bilder, bevor Sie die gespeicherte JSON-Datei importieren.

Es gilt die Konvention `video PTS = timestamp baseline + shared offset + relative C3D time`; positive Offsets wählen spätere Videoframes. Die Präsentationszeit des Videos steuert Vicon, ohne eine feste FPS anzunehmen. Der automatische Abgleich nutzt lokale Apple-Vision-Beobachtungen und eine an COM angelehnte Anpassung von Gelenkprojektionen zur unterstützenden Synchronisierung im Viewer, nicht zur formalen COM/PCT-Validierung. Er benötigt Kanäle für Schulter, Hüfte, Knie und Sprunggelenk sowie einen Beobachtungsbereich von 2–60 Sekunden. Verdeckungen, sich wiederholende Bewegungen und mehrere Personen können einen zuverlässigen Abgleich verhindern; eine visuelle Prüfung bleibt erforderlich. Eine Korrektur der Uhrendrift gibt es nicht. Im Browsermodus bleiben manueller, COM-JSON- und CSV-Abgleich verfügbar. Medien bleiben lokal. Siehe [Details zur Synchronisierung](docs/media-sync.md). 0.4.5 ist das erste veröffentlichte Release mit Videosynchronisierung: Manuelle, COM-JSON- und CSV-Methoden kamen mit 0.4.0, der automatische Bewegungsabgleich unter macOS mit 0.4.1, und ab 0.4.5 bestimmt ein Referenzversuch den Zeitversatz, den die übrigen Versuche übernehmen. Version 0.3.4 und älter bieten keine Videosynchronisierung.

### Alle Punkte und COM aus einer Datei exportieren

Klicken Sie im Hauptarbeitsbereich auf **Export CSV**. Standardmäßig sind **alle Punkte und die gesamte Aufnahme** ausgewählt, sodass Marker nicht einzeln exportiert werden müssen. Jede Punkt-CSV enthält eine Zeile pro Frame und Spalten für X / Y / Z / Residuum mit originalen Bezeichnungen, Einheiten, Framenummern und relativer Zeit. Kanalsuche, ausgeblendete Marker und das Downsampling der Diagramme schränken den Export nicht ein.

**Export contents** bietet außerdem **COM and floor projections only**, **Selected channel** und **All analog channels**. Unter **Export range** lässt sich der aktuelle Framebereich wählen.

COM wird unverändert aus Kanälen der Quell-C3D gelesen, die `CentreOfMass`, `CenterOfMass`, `COM` oder entsprechende `Floor`-Varianten heißen; Präfixe für die Versuchsperson, abweichende Groß-/Kleinschreibung, Leerzeichen und Unterstriche sind zulässig. 3D-COM und seine Bodenprojektion bleiben getrennt; zu den Projektionskonventionen siehe das [Referenzhandbuch zu Vicon Plug-in Gait](https://help.vicon.com/download/attachments/406490967/Plug-in%20Gait%20Reference%20Guide.pdf). Der Reader berechnet COM nicht neu und ersetzt ihn nicht durch einen Markermittelwert. Fehlender COM wird ausdrücklich gemeldet. Kanäle mit eigenen Namen bleiben in **All points** enthalten, auch wenn sie nicht als COM erkannt werden.

### Aufbau des CSV-Stapelexports

Der Export umfasst jede `.c3d`- / `.C3D`-Datei im aktuellen Verzeichnis, unabhängig von Dateisuche, ausgewähltem Kanal oder Framebereich. Unterordner werden nicht einbezogen. Jede erfolgreich verarbeitete Aufnahme erhält im ZIP ein eigenes nummeriertes Verzeichnis:

- `points.csv`: X / Y / Z / Residuum für alle Marker und Modellausgaben, mit originalen Framenummern und relativen Zeiten.
- `analog.csv`: jedes Sample aller Analogkanäle; entfällt bei Aufnahmen ohne Analogkanäle.
- `manifest.json` auf oberster Ebene: Quelldateinamen, Framebereiche, Kanaleinheiten, Abtastraten und fehlgeschlagene Dateien. Ungültige oder unlesbare Aufnahmen halten die übrigen Dateien nicht auf.

Es läuft jeweils nur ein Stapelexport. Temporäre CSV- und ZIP-Dateien verbleiben im lokalen temporären Verzeichnis. Fertige ZIP-Dateien werden nach 30 Minuten ohne Download, beim Start eines weiteren Stapelexports oder beim Beenden der App entfernt. Für das Packen wird freier temporärer Speicherplatz benötigt. Exportierte Dateinamen und Kanalbezeichnungen übernehmen die Quelldaten; der Export anonymisiert Aufnahmen nicht.

## Datenkonventionen und Funktionsumfang

- **Die Zeit ist relativ zum ersten Frame und beginnt bei 0 Sekunden.** Framenummern behalten die Nummerierung der Quelle bei. Ereignisse werden von der C3D-Aufnahmezeit in originale Framenummern umgerechnet. Intervallgrenzen sind in der Oberfläche und in CSV-Exporten jeweils eingeschlossen.
- Punktkoordinaten behalten die in der Datei angegebenen Einheiten. Nur der 3D-Renderer rechnet `mm` / `cm` / `m` in Szenenmeter um. Modellausgaben verwenden ihre jeweiligen Parameter `ANGLE_UNITS`, `FORCE_UNITS` usw.
- Analogwerte werden nach `(raw − OFFSET) × SCALE × GEN_SCALE` berechnet. Diese Umrechnung gilt auch für Gleitkommadateien.
- Fehlende Marker werden in der 3D-Ansicht ausgelassen und unterbrechen die Diagrammlinien. In der CSV bleiben die Koordinaten leer, und das Residuum ist −1.
- Diagramme verwenden für die Anzeige ein extremwerterhaltendes Downsampling und den tatsächlichen Zeitstempel jedes angezeigten Samples. CSV-Exporte behalten jedes Sample. Die Hover-Informationen im Diagramm beziehen sich auf das nächstgelegene angezeigte Sample und zeigen die Cursorzeit und die tatsächliche Samplezeit jeder Kurve getrennt an; fehlende Samples bleiben fehlend.
- Markerverbindungen sind visuelle Hilfen auf Basis gängiger Bezeichnungen, kein angepasstes Skelettmodell. Kraftmessplatten werden derzeit als Umrisse dargestellt; rohe Kraft- und Momentkanäle lassen sich in den Analogdiagrammen prüfen. **COP- / GRF-Berechnungen sind nicht implementiert.**
- Unterstützt Gleitkomma- und Ganzzahlspeicherung in den Formaten Intel / IEEE Little Endian und MIPS Big Endian. DEC- / VAX-Dateien führen zu einer ausdrücklichen Fehlermeldung wegen nicht unterstützten Formats. Die lokale experimentelle Validierung deckt Intel-Gleitkommadateien ab, synthetische Regressionstests decken Ganzzahldateien ab. MIPS wurde noch nicht mit echten Aufnahmen validiert.
- Bearbeiten oder Zurückschreiben von C3D-Dateien, Import von VSK- / VST-Modellen, Zusammenführen von Aufnahmen, allgemeine Signalverarbeitung und klinische Interpretation sind nicht enthalten. Ziel ist ein erweiterbares Werkzeug zum Lesen und Prüfen; ein vollständiger Ersatz für Mokka ist es noch nicht.

## Datenschutz

Es gibt keine Uploads von Aufnahmen, keine Telemetrie und keine Remote-Analysen. Die Browserversion speichert ihren Ordner in `~/.config/c3d-reader/settings.json` und die Oberflächeneinstellungen im lokalen Speicher des Browsers. Ordnereinstellungen, Oberflächeneinstellungen (`preferences.json`) und Startprotokolle der Desktop-App liegen in `~/Library/Application Support/c3d-reader/`; den Verlauf zuletzt geöffneter Dateien verwaltet macOS. Mit `C3D_READER_CONFIG_DIR` ändern Sie das Einstellungsverzeichnis. Experimentelle Aufnahmen werden nicht ins Repository kopiert. Die Standard-`.gitignore` schließt C3D-Aufnahmen, Vicon-Kalibrierungs- und -Modelldateien, CSV-Exporte, Konfiguration, Build-Artefakte und lokale Testausgaben aus.

Veröffentlichte Validierungsstatistiken und das integrierte Beispiel verwenden synthetische Daten aus `backend/demo.py`. Alle aktuellen README-Screenshots, das GIF und das MP4 zeigen das synthetische Beispiel; Quellaufnahmen, Videos und Kalibrierungsdateien werden nicht verbreitet. Das Aufzeichnungswerkzeug für die Demo öffnet standardmäßig nur das integrierte synthetische Beispiel. Eine echte Aufnahme muss ausdrücklich angegeben werden; das Werkzeug öffnet sie dann über eine umbenannte Kopie ohne den Namen der Versuchsperson und prüft vor jeder Bildschirmaufnahme, dass die Seite weder den ursprünglichen Dateinamen noch den Namen der Versuchsperson oder des Quellordners zeigt. Vor dem Signieren entfernen Desktop-Builds Installationsprotokolle der Abhängigkeiten und Metadaten zur lokalen Herkunft und prüfen anschließend Dateien, komprimierte Inhalte und eingefrorene Python-Module auf Quell- und Home-Pfade des Erstellers, gängige Formate von Zugangsdaten und nicht verteilbare Dateien. Diese Prüfung ersetzt keine manuelle Datenschutzprüfung. Das Ersetzen aktueller Dateien entfernt keine Medien oder Validierungsstatistiken aus früheren Git-Commits.

Nutzen Sie den lokalen Dienst nur auf Ihrem eigenen, vertrauenswürdigen Gerät. Er hat keine Mehrbenutzer-Authentifizierung und ist nicht für den Betrieb im öffentlichen Internet vorgesehen.

## Entwicklung und Tests

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
pip install -r requirements-dev.txt
npm ci
python -m pytest -q
npm run build
npx playwright install chromium
npm test
```

Starten Sie für die Entwicklung Backend und Frontend in getrennten Terminals:

```sh
python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
npm run dev
```

Öffnen Sie die von Vite ausgegebene lokale Adresse. Vite leitet `/api` an den Python-Dienst weiter. Browsertests verwenden isolierte Einstellungen und Port 8011 und lesen keine persönlichen Ordnereinstellungen.

Projektstruktur: `backend/acquisition.py` verarbeitet C3D-Daten und Skalierung, `backend/app.py` stellt die lokale API bereit. `frontend/src/Viewer.tsx` implementiert die Three.js-Szene, `SignalPlot.tsx` zeichnet die Signale, und `App.tsx` koordiniert Auswahl, Wiedergabe und Intervalle. Siehe [Architektur und Validierung](docs/architecture.md) sowie [Quellen und Danksagungen](docs/references.md).

### Desktop-App bauen

Bauen Sie auf einem Apple-Silicon-Mac mit installiertem Python, Node.js und den Xcode Command Line Tools:

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
python -m pip install -r requirements-desktop.txt -r requirements-dev.txt
npm ci
npm run desktop:build
npm run test:desktop
C3D_TEST_APP="$PWD/release/mac-arm64/C3D Reader.app/Contents/MacOS/C3D Reader" npm run test:desktop
```

Die App wird nach `release/mac-arm64/C3D Reader.app` geschrieben. DMG, ZIP und SHA-256-Prüfsummen liegen ebenfalls in `release/`. Das Frontend erhält native Dateipfade über das isolierte Preload-Skript von Electron, und PyInstaller paketiert die Python-Engine. Der nur in der Desktop-App vorhandene Endpunkt zum Öffnen von Dateien verwendet ein privates Token, das bei jedem Start neu erzeugt wird, und der Dienst bindet sich an einen zufälligen Loopback-Port. Build-Grenzen und Testergebnisse finden Sie unter [Desktop-Implementierung und Verifizierung](docs/desktop.md).

Zwei Akzeptanztests für die automatische Ausrichtung in der Desktop-Testsuite werden standardmäßig übersprungen, da sie echte Aufnahmen außerhalb des Repositorys benötigen. Um sie auszuführen, setzen Sie lokale Pfade: `C3D_SYNC_C3D` (eine C3D-Datei) sowie `C3D_SYNC_VIDEO` (ein Video) oder `C3D_SYNC_IMAGES` (ein Ordner mit nummerierten Bildern).

## Lizenz

[MIT](LICENSE). Unabhängige Implementierung; keine Verbindung zu den Projekten Mokka oder Biomechanical ToolKit.
