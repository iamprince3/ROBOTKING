import pytest
from fastapi.testclient import TestClient
from robotking.api.app import app
from robotking.experiments.study import FIX,DEFAULT,run,study,STRATEGIES
from robotking.navigation.planner import audit
from robotking.energy.model import ledger
client=TestClient(app)
lanes,cross,swap,blocked=FIX['cases']


@pytest.mark.parametrize('strategy',STRATEGIES)
def test_reference(strategy):
    a=run(lanes,strategy,DEFAULT)
    assert a['success'] and a['metrics']['energy_J']==540 and a['metrics']['completion']==6
    assert run(blocked,strategy,DEFAULT)['status']=='disconnected'
    assert run(lanes,strategy,dict(DEFAULT,horizon=5))['status']=='horizon'
    b=run(lanes,strategy,dict(DEFAULT,soc=10))
    assert b['status']=='battery'
    for r in b['robots']:
        assert all(0<=t['soc']<=10 for t in r['ticks'])


def test_conflicts():
    assert run(cross,'A0',DEFAULT)['events']==[[3,1,3,'vertex',(3,2)]]
    assert run(swap,'A0',DEFAULT)['events']==[[3,1,2,'swap',(3,2),(4,2)]]
    with pytest.raises(RuntimeError):
        audit(lanes,[[(0,0),(6,0)]],64)
    with pytest.raises(RuntimeError):
        audit(lanes,[[(0,0),(0,1),(1,1),(6,0)]],64)
    narrow=dict(id='n',rows=['..','##','..'],jobs=[[0,0,'E',1,0],[1,0,'W',0,0],[0,2,'E',1,2]])
    assert run(narrow,'A1',DEFAULT)['status']=='reservation'


def test_energy():
    d=ledger([(0,0),(1,0),(1,0),(1,1),(1,0)],'E',DEFAULT['energy'],1,100)
    assert d['energy_J']==30+12+38+46 and d['wait']==1
    assert d['ticks'][-1]['soc']==pytest.approx(96.5)


def test_study():
    s=study(17,104,DEFAULT)
    assert s['trace_hash']==study(17,104,DEFAULT)['trace_hash']
    assert s['trace_hash']!=study(18,104,DEFAULT)['trace_hash']
    assert s['paired']['energy_J']['higher']>0
    for r in s['runs']:
        if r['strategy']!='A0':
            assert not r['events']
        for robot in r['robots']:
            assert sum(t['power_W'] for t in robot['ticks'])==robot['energy_J']
            for t in robot['ticks']:
                assert r['case']['rows'][t['y']][t['x']]=='.'
    other=study(17,104,dict(DEFAULT,energy=dict(DEFAULT['energy'],quarter_turn_J=0)))
    coords=lambda r:[[(t['x'],t['y']) for t in bot['ticks']] for bot in r['robots']]
    assert any(coords(r)!=coords(o) for r,o in zip(s['runs'][2::3],other['runs'][2::3]))


def test_api():
    for name,data in [('arm',{'q':[1]}),('arm',{'q':[4,0,0]}),('study',dict(count=151,seed=1,settings=DEFAULT)),
                      ('plan',dict(case=dict(lanes,rows=['##','##']),strategy='A1',settings=DEFAULT))]:
        assert client.post('/api/'+name,json=data).status_code==422
    payload=dict(case=swap,strategy='A2',settings=DEFAULT)
    response=client.post('/api/plan',json=payload).json()
    assert response['metrics']==run(swap,'A2',DEFAULT)['metrics']
    assert response['metrics']['energy_J']==sum(bot['ticks'][-1]['used_J'] for bot in response['robots'])
    assert client.post('/api/study',json=dict(count=4,seed=17,settings=DEFAULT)).status_code==200
