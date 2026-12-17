import heapq
from itertools import count, combinations
from time import perf_counter_ns
from robotking.energy.model import DIRECTIONS,charge,ledger

ACTIONS=DIRECTIONS+((0,0),)


def free(rows):
    return {(x,y) for y,row in enumerate(rows) for x,c in enumerate(row) if c=='.'}


def validate(case):
    rows,jobs=case['rows'],case['jobs']
    cells=free(rows)
    if not 2<=len(rows)<=10 or not 2<=len(rows[0])<=12 or any(len(row)!=len(rows[0]) or set(row)-set('#.') for row in rows):
        raise ValueError('Invalid grid')
    if len(jobs)!=3 or len({tuple(j[:2]) for j in jobs})!=3 or len({tuple(j[3:]) for j in jobs})!=3:
        raise ValueError('Three unique starts and three unique goals required')
    for x,y,h,u,v in jobs:
        if (x,y) not in cells or (u,v) not in cells or h not in ('N','E','S','W'):
            raise ValueError('Invalid job or occupied endpoint')
    return cells


def search(cells,job,strategy,H,cost,budget,vertices,edges):
    x,y,h,u,v=job
    timed=strategy!='A0'
    energy=strategy=='A2'
    serial=count()
    best,parent={},{}
    queue=[]

    def push(a,b,t,head,g,previous):
        key=(a,b,t if timed else 0,head if energy else 0)
        if best.get(key,float('inf'))<=g:
            return
        bound=(abs(a-u)+abs(b-v))*((cost['idle_W']+cost['move_J']) if energy else 1)
        if energy and g+bound>budget+1e-8:
            return
        best[key],parent[key]=g,previous
        heapq.heappush(queue,(g+bound,bound,next(serial),key,g,t))
    push(x,y,0,'NESW'.index(h),0,None)
    while queue:
        _,_,_,key,g,t=heapq.heappop(queue)
        if g!=best[key]:
            continue
        x,y,_,head=key
        if (x,y)==(u,v):
            if any((x,y,k) in vertices for k in range(t,H+1)):
                continue
            route=[]
            while key is not None:
                route.append(key[:2])
                key=parent[key]
            return route[::-1]
        if t==H:
            continue
        for i,(dx,dy) in enumerate(ACTIONS if timed else DIRECTIONS):
            a,b=x+dx,y+dy
            if (a,b) not in cells or (a,b,t+1) in vertices or (a,b,x,y,t) in edges:
                continue
            heading,step=charge(head,i,cost) if energy else (0,1)
            push(a,b,t+1,heading,g+step,key)
    return None


def audit(case,paths,H):
    cells=validate(case)
    events=[]
    padded=[]
    for path,j in zip(paths,case['jobs']):
        if not path or path[0]!=tuple(j[:2]) or path[-1]!=tuple(j[3:]) or len(path)>H+1 or path[-1] in path[:-1]:
            raise RuntimeError('Endpoint or time invariant')
        for i,(x,y) in enumerate(path):
            if (x,y) not in cells or (i and abs(x-path[i-1][0])+abs(y-path[i-1][1])>1):
                raise RuntimeError('Invalid step')
        padded.append(path+[path[-1]]*(H+1-len(path)))
    for t in range(H+1):
        for i,j in combinations(range(len(paths)),2):
            a,b=padded[i],padded[j]
            if a[t]==b[t]:
                events.append([t,i+1,j+1,'vertex',a[t]])
            elif t<H and a[t]==b[t+1] and b[t]==a[t+1]:
                events.append([t,i+1,j+1,'swap',a[t],b[t]])
    return events


def run(case,strategy,settings):
    cells=validate(case)
    H,cost=settings['horizon'],settings['energy']
    capacity,percent=settings['capacity_Wh'],settings['soc']
    budget=capacity*36*percent
    paths=[]
    vertices,edges=set(),set()
    start=perf_counter_ns()
    for job in case['jobs']:
        path=search(cells,job,strategy,H,cost,budget,vertices,edges)
        if not path:
            break
        paths.append(path)
        if strategy!='A0':
            for t in range(H+1):
                x,y=path[min(t,len(path)-1)]
                vertices.add((x,y,t))
                if t+1<len(path):
                    edges.add((x,y,*path[t+1],t))
    elapsed=(perf_counter_ns()-start)/1e6
    events=audit(case,paths,H)
    ledgers=[ledger(path,j[2],cost,capacity,percent) for path,j in zip(paths,case['jobs'])]
    result=dict(case=case,strategy=strategy,settings=settings,robots=ledgers,events=events,
                runtime_ms=elapsed,success=False,planning_failure=len(paths)<3)
    if len(paths)<3:
        reason='reservation'
        if not search(cells,job,'A0',len(cells),cost,budget,set(),set()):
            reason='disconnected'
        elif not search(cells,job,'A0',H,cost,budget,set(),set()):
            reason='horizon'
        elif strategy=='A2' and search(cells,job,'A2',H,cost,float('inf'),vertices,edges):
            reason='battery'
        return dict(**result,status=reason,failed_robot=len(paths)+1,metrics=None)
    failed={i+1 for i,r in enumerate(ledgers) if r['deficit_J']>1e-8}
    result['status']='battery' if failed else 'conflict' if events else 'success'
    failed.update(n for e in events for n in e[1:3])
    result['success']=not failed
    result['metrics']={k:sum(r[k] for r in ledgers) for k in ('distance','wait','energy_J','arrival')}
    result['metrics'].update(completion=max(r['arrival'] for r in ledgers),tasks=3-len(failed),
                             vertex=sum(e[3]=='vertex' for e in events),swap=sum(e[3]=='swap' for e in events))
    return result
