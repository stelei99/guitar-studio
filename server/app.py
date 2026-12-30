"""Private single-profile sync API: course progress and explicitly uploaded scores, no audio."""
import base64
import hashlib
import hmac
import json
import os
import re
import sqlite3
from pathlib import Path
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response

TOKEN = os.environ.get("GS_TOKEN", "")
DB = Path(os.environ.get("GS_DB", str(Path.home() / "guitar-studio-api/data/studio.sqlite3")))
ORIGIN = os.environ.get("GS_ORIGIN", "https://stelei99.github.io")
MAX_BODY = 512_000
MAX_RECORDS = 30_000
MAX_SKILL_RECORDS = 15_000
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=[ORIGIN], allow_methods=["POST", "GET", "DELETE"], allow_headers=["Authorization", "Content-Type"], allow_credentials=False)
KEY_RE = re.compile(r"^(?:done:[a-z][0-9]{1,2}|visited:[a-z][0-9]{1,2}|history:[A-Za-z0-9_.:-]{1,180}|skill:[A-Za-z0-9_.:-]{1,180}|pref:(?:studyPrefs|path)|lastLesson)$")
ID_RE = re.compile(r"^[A-Za-z0-9_.:-]{1,180}$")
LESSON_RE = re.compile(r"^[a-z][0-9]{1,2}$")

def connect():
    DB.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    conn = sqlite3.connect(DB, timeout=15)
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("CREATE TABLE IF NOT EXISTS records (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
    conn.execute("CREATE TABLE IF NOT EXISTS applied (id TEXT PRIMARY KEY)")
    conn.execute("CREATE TABLE IF NOT EXISTS songs (id TEXT PRIMARY KEY, metadata TEXT NOT NULL, data BLOB NOT NULL, revision INTEGER NOT NULL)")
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
        return (value["mode"] in ("find","name","stringFind","octave","interval","allNotes","chordQuiz","scaleQuiz","rhythm","pitch","earInterval","earChord","earScale","earMelody","earNote")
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
        return {"records": records, "ack": [op["id"] for op in ops], "features": ["skills-v1","legacy-ids","songs-v1","ear-v1","genres-v1"]}
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

@app.get("/health")
def health():
    return {"ok": bool(len(TOKEN) >= 32), "version": 4}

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

# Private score library. Original bytes are never parsed or executed by the server.
MAX_SONG = 30 * 1024 * 1024
MAX_SONG_TOTAL = 250 * 1024 * 1024
SONG_ID = re.compile(r"^[0-9a-f]{64}$")
SONG_EXT = re.compile(r"\.(gp[3-8]?|gpx|musicxml|xml|mxl|mscx|mscz)$",re.I)

def authorize(request):
    if len(TOKEN) < 32:
        raise HTTPException(503,"Server not configured")
    if not hmac.compare_digest(request.headers.get("authorization",""),"Bearer "+TOKEN):
        raise HTTPException(401,"Unauthorized")

async def read_json(request, limit):
    body = bytearray()
    async for chunk in request.stream():
        if len(body)+len(chunk)>limit:
            raise HTTPException(413,"Request too large")
        body.extend(chunk)
    try:
        return json.loads(body)
    except (ValueError,UnicodeError):
        raise HTTPException(400,"Invalid JSON")

def song_id(value):
    if not SONG_ID.fullmatch(value):
        raise HTTPException(400,"Invalid song ID")
    return value

SONG_GENRES = {"unassigned","blues","classicRock","rock","hardRock","metal","classical","fingerstyle","pop","jazz","folk","country","latin","film","other"}

def song_meta(meta):
    required={"name","title","artist","bars","passages","speed","notes","favorite"}
    if not isinstance(meta,dict) or set(meta) not in (required,required|{"genre"}):
        raise HTTPException(400,"Invalid metadata")
    if "genre" in meta and (not isinstance(meta["genre"],str) or meta["genre"] not in SONG_GENRES):
        raise HTTPException(400,"Invalid genre")
    for field,maxlen in (("name",250),("title",250),("artist",250),("notes",4000)):
        if not isinstance(meta[field],str) or len(meta[field])>maxlen:
            raise HTTPException(400,"Invalid metadata text")
    if not SONG_EXT.search(meta["name"]) or any(c in meta["name"] for c in "/\\\0"):
        raise HTTPException(400,"Unsupported file name")
    if type(meta["bars"]) is not int or not 1<=meta["bars"]<=10000 or type(meta["speed"]) is not int or not 25<=meta["speed"]<=150 or type(meta["favorite"]) is not bool:
        raise HTTPException(400,"Invalid song settings")
    ps=meta["passages"]
    if not isinstance(ps,list) or len(ps)>100:
        raise HTTPException(400,"Invalid passages")
    for p in ps:
        if (not isinstance(p,dict) or set(p)!={"name","a","b","speed","track","loop"}
            or not isinstance(p["name"],str) or len(p["name"])>150
            or type(p["a"]) is not int or type(p["b"]) is not int or not 0<=p["a"]<=p["b"]<meta["bars"]
            or type(p["speed"]) is not int or not 25<=p["speed"]<=150
            or not isinstance(p["track"],str) or not re.fullmatch(r"all|[0-9]{1,4}",p["track"])
            or type(p["loop"]) is not bool):
            raise HTTPException(400,"Invalid passage")
    return meta

def song_info(row):
    metadata=json.loads(row[1])
    metadata.setdefault("genre","unassigned")
    return {"id":row[0],"metadata":metadata,"size":row[2],"revision":row[3]}

@app.get("/v1/songs")
def song_list(request: Request):
    authorize(request)
    with connect() as db:
        data=[song_info(row) for row in db.execute("SELECT id,metadata,length(data),revision FROM songs ORDER BY id")]
    return JSONResponse({"songs":data,"features":["genres-v1"]},headers={"Cache-Control":"no-store"})

@app.post("/v1/songs")
async def song_upload(request: Request):
    authorize(request)
    payload=await read_json(request,MAX_SONG*4//3+200_000)
    if not isinstance(payload,dict) or set(payload)!={"metadata","bytes"} or not isinstance(payload["bytes"],str):
        raise HTTPException(400,"Invalid upload")
    meta=song_meta(payload["metadata"])
    meta.setdefault("genre","unassigned")
    try:
        data=base64.b64decode(payload["bytes"],validate=True)
    except (ValueError,TypeError):
        raise HTTPException(400,"Invalid file bytes")
    if not 0<len(data)<=MAX_SONG:
        raise HTTPException(413,"File too large or empty")
    digest=hashlib.sha256(data).hexdigest()
    with connect() as db:
        db.execute("BEGIN IMMEDIATE")
        row=db.execute("SELECT id,metadata,length(data),revision FROM songs WHERE id=?",(digest,)).fetchone()
        if row:
            # Never silently replace existing metadata or create duplicate files.
            return JSONResponse({"song":song_info(row),"existing":True},headers={"Cache-Control":"no-store"})
        count,total=db.execute("SELECT COUNT(*),COALESCE(SUM(length(data)),0) FROM songs").fetchone()
        if count>=100 or total+len(data)>MAX_SONG_TOTAL:
            raise HTTPException(413,"Private library capacity reached")
        db.execute("INSERT INTO songs VALUES (?,?,?,1)",(digest,json.dumps(meta,ensure_ascii=False),data))
    return JSONResponse({"song":{"id":digest,"metadata":meta,"size":len(data),"revision":1},"existing":False},headers={"Cache-Control":"no-store"})

@app.get("/v1/songs/{id}")
def song_download(id: str,request:Request):
    authorize(request);song_id(id)
    with connect() as db:
        row=db.execute("SELECT data FROM songs WHERE id=?",(id,)).fetchone()
    if not row:
        raise HTTPException(404,"Song not found")
    return Response(row[0],media_type="application/octet-stream",headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"})

@app.post("/v1/songs/{id}/meta")
async def song_update(id: str,request:Request):
    authorize(request);song_id(id)
    payload=await read_json(request,256_000)
    if not isinstance(payload,dict) or set(payload)!={"metadata","revision"} or type(payload["revision"]) is not int:
        raise HTTPException(400,"Invalid update")
    meta=song_meta(payload["metadata"])
    with connect() as db:
        db.execute("BEGIN IMMEDIATE")
        if "genre" not in meta:
            previous=db.execute("SELECT metadata FROM songs WHERE id=? AND revision=?",(id,payload["revision"])).fetchone()
            if not previous:
                raise HTTPException(409,"Song changed on another device; reload before saving")
            meta["genre"]=json.loads(previous[0]).get("genre","unassigned")
        cur=db.execute("UPDATE songs SET metadata=?,revision=revision+1 WHERE id=? AND revision=?",(json.dumps(meta,ensure_ascii=False),id,payload["revision"]))
        if cur.rowcount!=1:
            raise HTTPException(409,"Song changed on another device; reload before saving")
        row=db.execute("SELECT id,metadata,length(data),revision FROM songs WHERE id=?",(id,)).fetchone()
    return JSONResponse({"song":song_info(row)},headers={"Cache-Control":"no-store"})

@app.delete("/v1/songs/{id}")
def song_delete(id: str,revision: int,request: Request):
    authorize(request);song_id(id)
    with connect() as db:
        cur=db.execute("DELETE FROM songs WHERE id=? AND revision=?",(id,revision))
        if cur.rowcount!=1:
            raise HTTPException(409,"Song changed or no longer exists")
    return {"ok":True}
