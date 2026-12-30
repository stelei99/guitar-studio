import os
import tempfile
import unittest
from pathlib import Path
from fastapi.testclient import TestClient
import app as module

class SyncTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        module.DB = Path(self.temp.name) / "data.sqlite3"
        module.TOKEN = "test-token-" + "x"*40
        self.client = TestClient(module.app)
        self.headers = {"Authorization": "Bearer " + module.TOKEN}
    def tearDown(self):
        self.temp.cleanup()
    def send(self, *ops):
        res = self.client.post("/v1/sync",json={"ops":ops},headers=self.headers)
        self.assertEqual(res.status_code,200,res.text)
        return res.json()
    def op(self, id, key, value, seed=False):
        return dict(id=id,key=key,value=value,seed=seed)
    def test_merge_and_retry(self):
        a = self.op("a","done:g01",True)
        b = self.op("b","done:g02",True)
        h = self.op("h","history:unique1",dict(id="g01",date="2026-12-30",minutes=10,rating="solid"))
        self.send(a,h)
        self.assertEqual(self.send(b)["records"]["done:g01"],True)
        self.send(self.op("c","done:g01",False))
        self.assertFalse(self.send(a)["records"]["done:g01"])
        self.assertFalse(self.send(self.op("d","done:g01",True,True))["records"]["done:g01"])
        self.assertEqual(len([k for k in self.send(h)["records"] if k.startswith("history:")]),1)
        self.assertEqual(self.send()["records"]["done:g02"],True)
    def test_validation_auth_cors(self):
        self.assertEqual(self.client.post("/v1/sync",json={"ops":[]}).status_code,401)
        self.assertEqual(self.client.post("/v1/sync",headers=self.headers,json={"ops":[self.op("x","secret:token","oops")]}).status_code,400)
        cors=self.client.options("/v1/sync",headers={"Origin":"https://stelei99.github.io","Access-Control-Request-Method":"POST","Access-Control-Request-Headers":"authorization,content-type"})
        self.assertEqual(cors.headers.get("access-control-allow-origin"),"https://stelei99.github.io")
        other=self.client.options("/v1/sync",headers={"Origin":"https://evil.example","Access-Control-Request-Method":"POST"})
        self.assertNotIn("access-control-allow-origin",other.headers)
    def test_skill_records(self):
        skill = dict(mode="octave",pc=4,s=1,f=0,correct=1,total=1,bpm=None,at="2026-12-30T12:00:00.000Z")
        op = self.op("skill.one","skill:one",skill,True)
        result = self.send(op)
        self.assertIn("skills-v1",result["features"])
        self.assertEqual(self.send(op)["records"]["skill:one"],skill)
        bad = dict(skill,correct=2,total=1)
        self.assertEqual(self.client.post("/v1/sync",headers=self.headers,json={"ops":[self.op("wrong","skill:bad",bad)]}).status_code,400)
        self.assertEqual(self.send()["records"]["skill:one"],skill)
    def test_private_song_library(self):
        import base64, hashlib
        data=b"<score-partwise version='4.0'></score-partwise>"
        meta=dict(name="Original.musicxml",title="Original study",artist="",bars=4,passages=[dict(name="A",a=0,b=1,speed=75,track="0",loop=True)],speed=80,notes="Private note",favorite=True)
        self.assertEqual(self.client.get("/v1/songs").status_code,401)
        payload=dict(metadata=meta,bytes=base64.b64encode(data).decode())
        r=self.client.post("/v1/songs",json=payload,headers=self.headers)
        self.assertEqual(r.status_code,200,r.text);song=r.json()["song"];sid=hashlib.sha256(data).hexdigest()
        self.assertEqual(song["id"],sid);self.assertEqual(song["revision"],1)
        self.assertEqual(self.client.get("/v1/songs/"+sid,headers=self.headers).content,data)
        duplicate=self.client.post("/v1/songs",json=payload,headers=self.headers).json()
        self.assertTrue(duplicate["existing"])
        update=dict(metadata=dict(meta,speed=90),revision=1)
        r=self.client.post("/v1/songs/"+sid+"/meta",json=update,headers=self.headers)
        self.assertEqual(r.status_code,200,r.text);self.assertEqual(r.json()["song"]["revision"],2)
        self.assertEqual(self.client.post("/v1/songs/"+sid+"/meta",json=update,headers=self.headers).status_code,409)
        self.assertEqual(self.client.get("/v1/songs",headers=self.headers).json()["songs"][0]["metadata"]["speed"],90)
        self.assertEqual(self.client.delete("/v1/songs/"+sid+"?revision=1",headers=self.headers).status_code,409)
        self.assertEqual(self.client.delete("/v1/songs/"+sid+"?revision=2",headers=self.headers).status_code,200)
        self.assertEqual(self.client.get("/v1/songs",headers=self.headers).json()["songs"],[])
        payload["metadata"]["name"]="../bad.gp5"
        self.assertEqual(self.client.post("/v1/songs",json=payload,headers=self.headers).status_code,400)

    def test_song_genres(self):
        import base64
        meta=dict(name="Study.musicxml",title="Original",artist="",bars=4,passages=[],speed=80,notes="",favorite=False)
        payload=dict(metadata=meta,bytes=base64.b64encode(b"original-test-fixture").decode())
        r=self.client.post("/v1/songs",json=payload,headers=self.headers)
        self.assertEqual(r.status_code,200,r.text)
        song=r.json()["song"]
        self.assertEqual(song["metadata"]["genre"],"unassigned")
        sid=song["id"]
        url="/v1/songs/"+sid+"/meta"
        r=self.client.post(url,json=dict(metadata=dict(meta,genre="blues"),revision=1),headers=self.headers)
        self.assertEqual(r.status_code,200,r.text)
        self.assertEqual(r.json()["song"]["metadata"]["genre"],"blues")
        r=self.client.post(url,json=dict(metadata=dict(meta,speed=90),revision=2),headers=self.headers)
        self.assertEqual(r.status_code,200,r.text)
        self.assertEqual(r.json()["song"]["metadata"]["genre"],"blues")
        for genre in ("unknown",[],None):
            self.assertEqual(self.client.post(url,json=dict(metadata=dict(meta,genre=genre),revision=3),headers=self.headers).status_code,400)
        self.assertEqual(self.client.post(url,json=dict(metadata=dict(meta,genre="rock"),revision=2),headers=self.headers).status_code,409)
        result=self.client.get("/v1/songs",headers=self.headers).json()
        self.assertIn("genres-v1",result["features"])
        self.assertEqual(result["songs"][0]["metadata"]["genre"],"blues")
        self.assertEqual(result["songs"][0]["metadata"]["speed"],90)

    def test_legacy_and_ear(self):
        r=self.send(self.op("old","done:b1",True))
        self.assertTrue(r["records"]["done:b1"]);self.assertIn("legacy-ids",r["features"])
        skill=dict(mode="earMelody",pc=None,s=None,f=None,correct=1,total=1,bpm=None,at="2026-12-30T12:00:00.000Z")
        self.assertEqual(self.send(self.op("ear","skill:ear",skill))["records"]["skill:ear"],skill)
    def test_history_union(self):
        for id in ["one","two"]:
            self.send(self.op(id,"history:"+id,dict(id="free",date="2026-12-30",minutes=20,rating="solid")))
        self.assertEqual(len(self.send()["records"]),2)

if __name__=="__main__": unittest.main()
