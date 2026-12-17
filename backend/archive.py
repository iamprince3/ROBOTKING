from robotking.experiments.study import *
import csv,platform,datetime,sys
folder=ROOT/'evidence/phase03_04/experiments'
folder.mkdir(exist_ok=True,parents=True)
result=study(17,104,DEFAULT)
assert result['trace_hash']==study(17,104,DEFAULT)['trace_hash']
(folder/'study.json').write_text(json.dumps(result,separators=(',',':')))
manifest=dict(utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),python=sys.version,os=platform.platform(),
              cpu=platform.processor(),numpy=np.__version__,power_mode='unrecorded',settings=DEFAULT,
              hashes={str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest()
                      for p in [ROOT/'scenarios/warehouse-v1.json',ROOT/'backend/requirements.txt',Path(__file__).resolve(),*sorted((ROOT/'backend/robotking').rglob('*.py'))]})
(folder/'manifest.json').write_text(json.dumps(manifest,indent=2))
records={}
for repeat in range(22):
    for case in FIX['cases']:
        i=repeat%3
        for name in STRATEGIES[i:]+STRATEGIES[:i]:
            r=run(case,name,DEFAULT)
            ms=r.pop('runtime_ms')
            tag=case['id']+'-'+name
            if repeat==0:
                records[tag]=(r,[])
            else:
                assert r==records[tag][0]
                records[tag][1].append(ms)
for tag,(r,times) in records.items():
    sub=folder/tag
    sub.mkdir(exist_ok=True)
    for name,obj in [('manifest',dict(schema=1,case=r['case'],strategy=r['strategy'],hash=digest(r),timing_ms=stats(times))),
                     ('paths',r['robots']),('events',r['events']),('metrics',dict(status=r['status'],metrics=r['metrics']))]:
        (sub/(name+'.json')).write_text(json.dumps(obj,indent=2))
    (sub/'timings.csv').write_text('round,ms\n'+''.join(f'{i+1},{t}\n' for i,t in enumerate(times)))
with (folder/'results.csv').open('w',newline='') as f:
    w=csv.writer(f)
    keys=list(result['runs'][0]['metrics'])
    w.writerow(['id','strategy','status','planning_failure','runtime_ms',*keys])
    for r in result['runs']:
        w.writerow([r['case']['id'],r['strategy'],r['status'],r['planning_failure'],r['runtime_ms'],*[(r['metrics'] or {}).get(k) for k in keys]])
(folder/'summary.json').write_text(json.dumps({k:v for k,v in result.items() if k!='runs'},indent=2))
print(result['trace_hash'])
