#!/usr/bin/env bash
set -euo pipefail
umask 077
src="$(cd "$(dirname "$0")" && pwd)"
dest="$HOME/guitar-studio-api"
mkdir -p "$dest/data" "$HOME/.config/systemd/user"
chmod 700 "$dest" "$dest/data"
cp "$src/app.py" "$src/requirements.txt" "$src/backup.py" "$dest/"
if [[ ! -f "$dest/.env" ]]; then
  python3 -c 'import secrets; print("GS_TOKEN="+secrets.token_urlsafe(48))' > "$dest/.env"
fi
chmod 600 "$dest/.env"
python3 -m venv "$dest/.venv"
"$dest/.venv/bin/pip" install -r "$dest/requirements.txt"
cat > "$HOME/.config/systemd/user/guitar-studio-api.service" <<'UNIT'
[Unit]
Description=Private Guitar Studio synchronization
After=network.target
[Service]
Type=simple
WorkingDirectory=%h/guitar-studio-api
EnvironmentFile=%h/guitar-studio-api/.env
Environment=GS_ORIGIN=https://stelei99.github.io
Environment=GS_DB=%h/guitar-studio-api/data/studio.sqlite3
ExecStart=%h/guitar-studio-api/.venv/bin/uvicorn app:app --host 127.0.0.1 --port 8894 --no-access-log
Restart=on-failure
UMask=0077
NoNewPrivileges=true
[Install]
WantedBy=default.target
UNIT
cat > "$HOME/.config/systemd/user/guitar-studio-backup.service" <<'UNIT'
[Unit]
Description=Guitar Studio SQLite backup
[Service]
Type=oneshot
ExecStart=%h/guitar-studio-api/.venv/bin/python %h/guitar-studio-api/backup.py
UMask=0077
UNIT
cat > "$HOME/.config/systemd/user/guitar-studio-backup.timer" <<'UNIT'
[Unit]
Description=Daily Guitar Studio backup
[Timer]
OnCalendar=daily
Persistent=true
[Install]
WantedBy=timers.target
UNIT
systemctl --user daemon-reload
systemctl --user enable guitar-studio-api.service
systemctl --user restart guitar-studio-api.service
systemctl --user enable --now guitar-studio-backup.timer
echo "API: http://127.0.0.1:8894/health (nur lokal; HTTPS-Reverse-Proxy erforderlich)"
echo "Zugangsschlüssel lokal anzeigen: sed -n 's/^GS_TOKEN=//p' ~/guitar-studio-api/.env"
echo "Keinen Schlüssel ins GitHub-Repository oder in den Chat kopieren."
