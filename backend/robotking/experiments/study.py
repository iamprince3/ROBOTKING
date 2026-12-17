from pathlib import Path
import json,random,hashlib
from collections import Counter
import numpy as np
from robotking.navigation.planner import run,free

ROOT=Path(__file__).resolve().parents[3]
FIX=json.loads((ROOT/'scenarios/warehouse-v1.json').read_text())
DEFAULT=dict(horizon=64,energy=FIX['energy'],capacity_Wh=.2,soc=100.0)
STRATEGIES=['A0','A1','A2']


def digest(value):
    return hashlib.sha256(json.dumps(value,sort_keys=True,separators=(',',':')).encode()).hexdigest()


def instances(seed,n,settings):
    rng=random.Random(seed)
    cases=FIX['cases']
    for i in range(n):
        if i<4:
            yield cases[i],settings
            continue
        kind=(i-4)%6
        rows=[cases[0]['rows'],cases[1]['rows'],cases[2]['rows'],
              ['...#...','...#...','.......','...#...','...#...'],
              ['........','..#..#..','........','..#..#..','........'],cases[1]['rows']][kind]
        label=['lanes','cross','aisle','bottleneck','congestion','limited'][kind]
        cells=sorted(free(rows))
        if kind in (1,3,4):
            starts=rng.sample([c for c in cells if c[0]<2],2)+rng.sample([c for c in cells if c[0]>=5],1)
            ends=rng.sample([c for c in cells if c[0]>=5 and c not in starts],2)+rng.sample([c for c in cells if c[0]<2 and c not in starts],1)
        else:
            six=rng.sample(cells,6)
            starts,ends=six[:3],six[3:]
        jobs=[[*s,rng.choice('NESW'),*e] for s,e in zip(starts,ends)]
        config=dict(settings,soc=settings['soc']*rng.choice([.2,.3,.4])) if kind==5 else settings
        yield dict(id=f'{label}-{i:03d}',rows=rows,jobs=jobs),config


def stats(values):
    if not values:
        return None
    lo,q1,mid,q3,hi=np.percentile(values,[0,25,50,75,100])
    return dict(n=len(values),min=lo,median=mid,max=hi,iqr=q3-q1,mean=np.mean(values))


def study(seed,n,settings):
    settings=dict(settings,soc=float(settings['soc']),capacity_Wh=float(settings['capacity_Wh']))
    rows=[]
    for case,config in instances(seed,n,settings):
        for s in STRATEGIES:
            rows.append(run(case,s,config))
    summary={}
    fields=['energy_J','distance','wait','completion','tasks','vertex','swap']
    for s in STRATEGIES:
        group=[r for r in rows if r['strategy']==s]
        ok=[r for r in group if r['success']]
        summary[s]=dict(success=len(ok),attempted=n,rate=100*len(ok)/n,
                        status=dict(Counter(r['status'] for r in group)),timeouts=0,
                        failures=sum(r['planning_failure'] for r in group),
                        runtime_ms=stats([r['runtime_ms'] for r in group]))
        for key in fields:
            pool=group if key in ('tasks','vertex','swap') else ok
            summary[s][key]=stats([r['metrics'][key] for r in pool if r['metrics']])
    pairs=[(a,b) for a,b in zip(rows[1::3],rows[2::3]) if a['success'] and b['success']]
    diff={}
    for key in fields[:4]:
        values=[b['metrics'][key]-a['metrics'][key] for a,b in pairs]
        diff[key]=dict(stats=stats(values),lower=sum(x<0 for x in values),equal=values.count(0),higher=sum(x>0 for x in values))
    return dict(schema=1,seed=seed,count=n,summary=summary,paired=diff,runs=rows,
                trace_hash=digest([{k:v for k,v in r.items() if k!='runtime_ms'} for r in rows]))
