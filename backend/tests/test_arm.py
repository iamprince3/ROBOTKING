import numpy as np
import pytest
from robotking.kinematics.arm import fk,ik,LOW,HIGH,SPEED,trajectory,pid,workspace


def test_reference():
    assert fk([0,0,0])['singular']
    np.testing.assert_allclose(fk([0,0,0])['p'],[2.26,0,.58])
    np.testing.assert_allclose(fk(np.radians([90,90,-90]))['p'],[0,1.04,1.8],atol=1e-10)
    assert ik([0,0,2.84])['yaw_free']
    assert len(ik([1.5,0,1.8])['solutions'])>=2
    assert workspace()['voxels']>1000


def test_roundtrip():
    n=0
    for q in np.random.default_rng(17).uniform(LOW,HIGH,(500,3)):
        try:
            m=fk(q)
        except ValueError:
            continue
        sol=ik(m['p'],q)['solutions'][0]
        np.testing.assert_allclose(sol['q'],q,atol=1e-8,rtol=0)
        R=np.array(m['frames'][-1])[:3,:3]
        np.testing.assert_allclose(R.T@R,np.eye(3),atol=1e-12)
        for j,d in enumerate(np.eye(3)*1e-6):
            diff=(np.array(fk(q+d)['p'])-fk(q-d)['p'])/2e-6
            np.testing.assert_allclose(diff,np.array(m['J'])[:,j],atol=1e-8,rtol=0)
        n+=1
    print('Valid random configurations',n)
    assert n>300


@pytest.mark.parametrize('fn,arg',[(fk,[4,0,0]),(fk,[0,-.5,0]),(fk,[0,np.nan,0]),
                                   (ik,[4,0,0]),(ik,[0,0,.58]),(ik,[0,0,-.1])])
def test_invalid(fn,arg):
    with pytest.raises(ValueError):
        fn(arg)


def test_profile():
    args=([0,0,0],[1,.9,-1],4)
    f=trajectory(*args)['frames']
    assert f==trajectory(*args)['frames']
    assert f[0]['q']==args[0] and f[-1]['q']==args[1]
    assert np.allclose(f[0]['dq'],0) and np.allclose(f[-1]['ddq'],0)
    assert (np.max(np.abs([s['dq'] for s in f]),axis=0)<=SPEED).all()
    np.testing.assert_allclose(np.gradient([s['p'] for s in f],.01,axis=0)[1:-1],
                               [s['velocity'] for s in f][1:-1],atol=.0001)
    with pytest.raises(ValueError):
        trajectory(*args[:2],.2)


def test_control():
    assert pid(1,0,0,0)['final_error']==1
    assert pid(1,4,0,3)['steady_error']==pytest.approx(.2,abs=.0001)
    assert pid(1,15,6,4)['settling_s'] is not None
