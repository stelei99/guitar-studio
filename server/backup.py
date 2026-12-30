from datetime import date
from pathlib import Path
import sqlite3
import os

os.umask(0o077)
data = Path.home() / "guitar-studio-api/data"
db = data / "studio.sqlite3"
if db.exists():
    backups = data / "backups"
    backups.mkdir(mode=0o700, exist_ok=True)
    target = backups / (date.today().isoformat() + ".sqlite3")
    tmp = target.with_suffix(".tmp")
    with sqlite3.connect(db) as source, sqlite3.connect(tmp) as destination:
        source.backup(destination)
    tmp.replace(target)
    for old in sorted(backups.glob("*.sqlite3"))[:-30]:
        old.unlink()
