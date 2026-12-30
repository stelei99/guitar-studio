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
    def test_history_union(self):
        for id in ["one","two"]:
            self.send(self.op(id,"history:"+id,dict(id="free",date="2026-12-30",minutes=20,rating="solid")))
        self.assertEqual(len(self.send()["records"]),2)

if __name__=="__main__": unittest.main()
