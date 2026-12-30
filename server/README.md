# Guitar Studio – private Synchronisierungs-API (Praim)

Die öffentliche GitHub-Pages-Webseite enthält ausschließlich Kurscode. Private Lernstände liegen in einer SQLite-Datenbank auf dem Praim. Die API hat ein persönliches Profil und einen lokal erzeugten, zufälligen Zugangsschlüssel; kein öffentlicher Registrierungsdienst.

## Installation auf dem Praim (Linux, Python 3.10+)

Vorher sicherstellen, dass TCP-Port 8894 auf dem Praim frei ist. Es wird nur an 127.0.0.1 gebunden, nicht direkt im Internet freigegeben.

```bash
ss -ltn | grep ':8894' || true
# Falls der Port bereits belegt ist, erst dessen Nutzung klären.
git clone https://github.com/stelei99/guitar-studio.git ~/guitar-studio
cd ~/guitar-studio
bash server/install.sh
curl -fsS http://127.0.0.1:8894/health
```

Falls das Repository bereits existiert, statt des Klonens `cd ~/guitar-studio && git pull --ff-only` ausführen. Erforderlich sind Python venv/pip und systemd. Der Installer erstellt ~/guitar-studio-api, eine virtuelle Umgebung und zwei getrennte systemd-Benutzerdienste. Er lässt vorhandene Anwendungen und den Reverse-Proxy unverändert. Für automatischen Start auch ohne Benutzeranmeldung gegebenenfalls einmal `sudo loginctl enable-linger "$USER"` ausführen.

## HTTPS-Reverse-Proxy

Verwende die vorhandene HTTPS-Infrastruktur. Beispiel für Nginx innerhalb eines bereits bestehenden TLS-Serverblocks, falls eine Unteradresse gewünscht ist:

```nginx
location /guitar-studio-api/ {
    proxy_pass http://127.0.0.1:8894/;
    proxy_set_header Host $host;
    proxy_set_header Authorization $http_authorization;
    proxy_set_header X-Forwarded-Proto https;
    client_max_body_size 512k;
}
```

Den tatsächlichen Proxy und die Domain zuerst prüfen; keine bestehende Konfiguration ersetzen. Bei einer eigenen Subdomain kann der Proxy direkt auf den lokalen Port zeigen. Der Proxy muss HTTPS und POST/OPTIONS unterstützen, darf den Authorization-Header nicht protokollieren und Antworten der API nicht cachen. Für eine andere Frontend-Origin muss GS_ORIGIN in der Service-Konfiguration angepasst werden (nur Origin, kein URL-Pfad). Keinen unverschlüsselten Port nach außen öffnen.

Prüfe die tatsächliche HTTPS-Adresse mit angehängtem /health. Die API antwortet mit {"ok":true,"version":3}, ohne Geheimnisse auszugeben.

## Geräte verbinden

Zugangsschlüssel ausschließlich lokal auf dem Praim anzeigen:

```bash
sed -n 's/^GS_TOKEN=//p' ~/guitar-studio-api/.env
```

In Guitar Studio unter „Mein Lernstand“ die HTTPS-Basisadresse (ohne /health oder /v1/sync) und den Schlüssel eingeben; auf jedem Gerät dieselben Daten. Der Schlüssel wird im Browser lokal gespeichert, daher nur auf eigenen, vertrauenswürdigen Geräten anmelden. Niemals den Schlüssel im Chat, GitHub oder öffentlichen URLs veröffentlichen. Bei Verlust einen neuen Schlüssel in der privaten .env-Datei erzeugen und den API-Dienst neu starten.

Bestehende Lernstände werden bei der ersten Verbindung zusammengeführt. Bei einer bereits gespeicherten Abschlussmarkierung hat der Server Vorrang vor der erstmaligen Übernahme; nach der Verbindung werden Änderungen einzeln übertragen, einschließlich Rückgängig. Gleichzeitige Änderungen derselben Einstellung oder Abschlussmarkierung werden in Server-Eingangsreihenfolge aufgelöst. Neue Übungsprotokolle erhalten eigene IDs; identische ältere Einträge ohne IDs werden beim Import anhand Inhalt und Auftretensnummer dedupliziert. Lernstandsänderungen werden bei offline ausgeführten Übungen lokal gespeichert. Das Browserfenster muss zur späteren Übertragung wieder geöffnet werden.

## Daten und Backup

- Daten: ~/guitar-studio-api/data/studio.sqlite3
- Schlüssel: ~/guitar-studio-api/.env (Dateirechte 0600)
- Backup: ~/guitar-studio-api/data/backups (täglich, letzte 30 Sicherungen, konsistente SQLite-Backup-API)
- Status: systemctl --user status guitar-studio-api.service guitar-studio-backup.timer
- Logs: journalctl --user -u guitar-studio-api.service -n 50 --no-pager
- Manuelles Backup: systemctl --user start guitar-studio-backup.service

Die Datenbank und der Schlüssel gehören nicht in GitHub. Eine zusätzliche externe Sicherung schützt gegen den Ausfall des Praim. Die lokale API wurde mit automatisierten Tests geprüft, die tatsächliche HTTPS-Verbindung muss auf deinem Praim eingerichtet und getestet werden.

## Update von Version 1 auf Version 2 (Guitar Studio 1.5)

Bei bestehender Installation genügen diese Befehle auf dem Praim:

```bash
cd ~/guitar-studio
git pull --ff-only
install -m 600 server/app.py ~/guitar-studio-api/app.py
systemctl --user restart guitar-studio-api.service
curl -fsS http://127.0.0.1:8894/health
```

Erwartet: {"ok":true,"version":2}. Bestehende Datenbank, Zugangsschlüssel, Tailscale- und Caddy-Konfiguration bleiben unverändert. Die API meldet die Fähigkeit skills-v1; neue Browser senden Trainingsereignisse erst nach dieser Erkennung. Die alte Kurssynchronisierung bleibt kompatibel. Trainingsereignisse sind unveränderlich und werden über ihre IDs dedupliziert. Obergrenze: 15.000 Trainingsereignisse auf dem Server, weitere Daten bleiben lokal; unabhängig davon werden Kursänderungen weiterhin zuerst übertragen.


## Update auf API-Version 3 (Guitar Studio 2.2)

```bash
cd ~/guitar-studio
git pull --ff-only
install -m 600 server/app.py ~/guitar-studio-api/app.py
systemctl --user restart guitar-studio-api.service
curl -fsS http://127.0.0.1:8894/health
```

Erwartet: {"ok":true,"version":3}. Es sind keine neuen Python-Abhängigkeiten, kein neues Passwort und keine Änderung an Tailscale/Caddy erforderlich. Die SQLite-Tabelle für private Songs wird bei Bedarf hinzugefügt; vorhandene Daten bleiben unverändert. Die bisherige Synchronisierung ist kompatibel. Alte einstellige Lektions-IDs und Gehördaten werden nach erkannten neuen Fähigkeiten übernommen.

Die private Songbibliothek akzeptiert nur explizite authentifizierte Uploads der vorhandenen Notendateien (max. 30 MiB pro Datei, 100 Stücke / 250 MiB gesamt). Speicherung in der bestehenden SQLite-Datenbank, private Downloads ausschließlich über den authentifizierten HTTPS-Endpunkt. Ein SHA-256-Inhaltsbezug erkennt Duplikate und prüft Downloads. Notizen, Tempo, Favoriten und benannte Passagen werden auf ausdrückliches Sichern übertragen; bei Versionskonflikten wird nicht überschrieben. Beim Laden einer Serverfassung werden lokale Änderungen nur nach Bestätigung ersetzt. Audioaufnahmen bleiben lokal im Browser.

Die tägliche SQLite-Sicherung umfasst auch die privaten Songs; bei vielen großen Dateien auf ausreichend Speicher für die 30 Sicherungen achten. Schlüssel, Datenbank, Songdateien und Audio niemals in GitHub ablegen.


## Update auf API-Version 4 (Guitar Studio 2.3)

```bash
cd ~/guitar-studio
git pull --ff-only
install -m 600 server/app.py ~/guitar-studio-api/app.py
systemctl --user restart guitar-studio-api.service
sleep 2
curl -fsS http://127.0.0.1:8894/health
```

Erwartet: {"ok":true,"version":4}. Keine Schemaänderung und keine neuen Abhängigkeiten. Die Musikrichtung wird in den bestehenden Song-Metadaten gespeichert; vorhandene Stücke sind „Nicht zugeordnet“. Ältere Clients dürfen die Musikrichtung beim Aktualisieren auslassen; der Server erhält dann die bestehende Zuordnung. Datenbank, Schlüssel und Proxy bleiben unverändert.
