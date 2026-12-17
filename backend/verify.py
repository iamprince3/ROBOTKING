"""Post-run cross-checks and loopback API timings. Start the built app first."""
import csv,hashlib,json,time
from pathlib import Path
import numpy as np
import httpx
from robotking.experiments.study import ROOT,DEFAULT,FIX,digest

e=ROOT/'evidence/phase03_04'
a=json.loads((e/'experiments/study.json').read_text())
exported=json.loads((e/'browser/export.json').read_text())
b=exported['study']
assert a['trace_hash']==b['trace_hash']
with (e/'experiments/results.csv').open() as f:
    table=list(csv.DictReader(f))
assert len(table)==len(a['runs'])==312
for x,y,row in zip(a['runs'],b['runs'],table):
    assert row['status']==x['status']
    for k,v in (x['metrics'] or {}).items():
        assert float(row[k])==v
    x.pop('runtime_ms')
    y.pop('runtime_ms')
    assert x==y
    for robot in x['robots']:
        assert robot['distance']+robot['wait']==robot['arrival']
        assert sum(t['power_W'] for t in robot['ticks'])==robot['energy_J']
        assert all(0<=t['soc']<=100 for t in robot['ticks'])
assert digest(a['runs'])==a['trace_hash']
hashes=(e/'baseline/hashes.txt').read_text(encoding='utf-8-sig').splitlines()
for line in hashes:
    h,path=line.split(' ',1)
    assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==h.lower(),path
print('Archived evidence intact',len(hashes),'files. 312 deterministic records and CSV rows verified.')
bench={}
with httpx.Client(base_url='http://127.0.0.1:8765/api/',trust_env=False,timeout=45) as client:
    for endpoint,data in [('arm',dict(q=[0,.5,-1])),('trajectory',dict(q=[0,.5,-1],end=[1,1,-.5],duration=5)),
                          ('control',dict(reference=1,kp=15,ki=6,kd=4)),
                          ('plan',dict(case=FIX['cases'][1],strategy='A2',settings=DEFAULT)),
                          ('study',dict(count=104,settings=DEFAULT,seed=17))]:
        timings=[]
        for _ in range(11):
            start=time.perf_counter_ns()
            res=client.post('arm' if endpoint=='trajectory' else endpoint,json=data)
            timings.append((time.perf_counter_ns()-start)/1e6)
            res.raise_for_status()
        bench[endpoint]={'median_ms':float(np.median(timings[1:])),'p95_ms':float(np.percentile(timings[1:],95)),'samples_ms':timings[1:],'bytes':len(res.content)}
        print(endpoint,bench[endpoint]['median_ms'])
(e/'benchmarks/api.json').write_text(json.dumps(bench,indent=2))
