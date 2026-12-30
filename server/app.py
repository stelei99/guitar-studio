"""Private, single-profile Guitar Studio sync API. No uploaded scores or audio."""
import hmac
import json
import os
import re
import sqlite3
from pathlib import Path
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

TOKEN = os.environ.get("GS_TOKEN", "")
DB = Path(os.environ.get("GS_DB", str(Path.home() / "guitar-studio-api/data/studio.sqlite3")))
ORIGIN = os.environ.get("GS_ORIGIN", "https://stelei99.github.io")
MAX_BODY = 512_000
MAX_RECORDS = 30_000
MAX_SKILL_RECORDS = 15_000
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=[ORIGIN], allow_methods=["POST", "GET"], allow_headers=["Authorization", "Content-Type"], allow_credentials=False)
KEY_RE = re.compile(r"^(?:done:[a-z][0-9]{2}|visited:[a-z][0-9]{2}|history:[A-Za-z0-9_.:-]{1,180}|skill:[A-Za-z0-9_.:-]{1,180}|pref:(?:studyPrefs|path)|lastLesson)$")
ID_RE = re.compile(r"^[A-Za-z0-9_.:-]{1,180}$")
LESSON_RE = re.compile(r"^[a-z][0-9]{2}$")

def connect():
    DB.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    conn = sqlite3.connect(DB, timeout=15)
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("CREATE TABLE IF NOT EXISTS records (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
    conn.execute("CREATE TABLE IF NOT EXISTS applied (id TEXT PRIMARY KEY)")
    return conn

def validate_value(key, value):
    if key.startswith(("done:", "visited:")):
        return type(value) is bool
    if key == "lastLesson":
        return isinstance(value, str) and bool(LESSON_RE.fullmatch(value))
    if key == "pref:path":
        return isinstance(value, str) and value in ("beginner", "advanced")
    if key == "pref:studyPrefs":
        return (isinstance(value, dict) and set(value) <= {"focus","level","minutes","days"}
                and value.get("focus") in ("classic","finger","blues","electric","mixed")
                and value.get("level") in ("beginner","advanced")
                and type(value.get("minutes")) is int and value["minutes"] in (10,15,20,30,45,60)
                and type(value.get("days")) is int and 2 <= value["days"] <= 7)
    if key.startswith("history:"):
        return (isinstance(value, dict) and set(value) == {"id","date","minutes","rating"}
                and isinstance(value["id"], str) and (value["id"] == "free" or bool(LESSON_RE.fullmatch(value["id"])))
                and isinstance(value["date"], str) and bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}",value["date"]))
                and type(value["minutes"]) is int and 1 <= value["minutes"] <= 180
                and value["rating"] in ("hard","repeat","solid"))
    if key.startswith("skill:"):
        if not isinstance(value, dict) or set(value) != {"mode","pc","s","f","correct","total","bpm","at"}:
            return False
        def optional_int(v, lo, hi):
            return v is None or (type(v) is int and lo <= v <= hi)
        return (value["mode"] in ("find","name","stringFind","octave","interval","allNotes","chordQuiz","scaleQuiz","rhythm","pitch")
                and optional_int(value["pc"],0,11) and optional_int(value["s"],1,6)
                and optional_int(value["f"],0,24) and optional_int(value["bpm"],40,140)
                and type(value["correct"]) is int and type(value["total"]) is int
                and 0 <= value["correct"] <= value["total"] <= 10000 and value["total"] >= 1
                and isinstance(value["at"],str) and bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z",value["at"])))
    return False

def validate_ops(payload):
    if not isinstance(payload, dict) or set(payload) != {"ops"} or not isinstance(payload["ops"], list) or len(payload["ops"]) > 200:
        raise HTTPException(400, "Invalid sync batch")
    for op in payload["ops"]:
        if (not isinstance(op, dict) or set(op) != {"id","key","value","seed"}
            or not isinstance(op["id"], str) or not ID_RE.fullmatch(op["id"])
            or not isinstance(op["key"], str) or not KEY_RE.fullmatch(op["key"])
            or type(op["seed"]) is not bool or not validate_value(op["key"],op["value"])):
            raise HTTPException(400, "Invalid record")
    return payload["ops"]

def sync(ops):
    conn = connect()
    try:
        conn.execute("BEGIN IMMEDIATE")
        for op in ops:
            if conn.execute("INSERT OR IGNORE INTO applied(id) VALUES (?)",(op["id"],)).rowcount == 0:
                continue
            value = json.dumps(op["value"], ensure_ascii=False, separators=(",",":"))
            if op["seed"] or op["key"].startswith(("history:","skill:")):
                conn.execute("INSERT OR IGNORE INTO records(key,value) VALUES (?,?)",(op["key"],value))
            else:
                conn.execute("INSERT INTO records(key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",(op["key"],value))
        if any(op["key"].startswith("skill:") for op in ops) and conn.execute("SELECT COUNT(*) FROM records WHERE key LIKE 'skill:%'").fetchone()[0] > MAX_SKILL_RECORDS:
            raise HTTPException(413,"Training record limit")
        if conn.execute("SELECT COUNT(*) FROM records").fetchone()[0] > MAX_RECORDS:
            raise HTTPException(413,"Record limit")
        records = {k:json.loads(v) for k,v in conn.execute("SELECT key,value FROM records ORDER BY key")}
        conn.commit()
        return {"records": records, "ack": [op["id"] for op in ops], "features": ["skills-v1"]}
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

@app.get("/health")
def health():
    return {"ok": bool(len(TOKEN) >= 32), "version": 2}

@app.post("/v1/sync")
async def sync_endpoint(request: Request):
    if len(TOKEN) < 32:
        raise HTTPException(503,"Server not configured")
    if not hmac.compare_digest(request.headers.get("authorization",""),"Bearer "+TOKEN):
        raise HTTPException(401,"Unauthorized")
    raw = bytearray()
    async for chunk in request.stream():
        raw.extend(chunk)
        if len(raw) > MAX_BODY:
            raise HTTPException(413,"Request too large")
    try:
        payload = json.loads(raw)
    except (ValueError, UnicodeError):
        raise HTTPException(400,"Invalid JSON")
    from starlette.concurrency import run_in_threadpool
    result = await run_in_threadpool(sync, validate_ops(payload))
    return JSONResponse(result, headers={"Cache-Control":"no-store"})
