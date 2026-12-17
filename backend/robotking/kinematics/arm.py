"""SI units, right handed Z up. Wrist position only."""
from math import atan2, acos, cos, sin, hypot, pi, ceil
from functools import cache
import numpy as np

L, M, H = 1.22, 1.04, .58
LOW = np.radians([-170,-30,-145])
HIGH = np.radians([170,135,145])
SPEED = np.radians([60,45,75])


def vector(x):
    v = np.asarray(x, dtype=float)
    if v.shape != (3,) or not np.isfinite(v).all():
        raise ValueError('Three finite coordinates required')
    return v


def fk(q):
    q = vector(q)
    if (q < LOW-1e-10).any() or (q > HIGH+1e-10).any():
        raise ValueError('joint_limit')
    a,b,c = q = np.clip(q,LOW,HIGH)
    x,y = cos(a),sin(a)
    r = L*cos(b)+M*cos(b+c)
    v = L*sin(b)+M*sin(b+c)
    elbow = [L*cos(b)*x,L*cos(b)*y,H+L*sin(b)]
    p = [r*x,r*y,H+v]
    if min(elbow[2],p[2]) < -1e-9:
        raise ValueError('below_deck')

    def frame(angle, origin):
        u,w = cos(angle),sin(angle)
        i,j,k = origin
        return [[x*u,-y,-x*w,i],[y*u,x,-y*w,j],[w,0,u,k],[0,0,0,1]]

    J = [[-r*y,-v*x,-M*sin(b+c)*x],[r*x,-v*y,-M*sin(b+c)*y],[0,r,M*cos(b+c)]]
    return dict(q=q.tolist(),p=p,J=J,singular=bool(abs(r)<1e-6 or abs(sin(c))<1e-6),
                frames=[frame(0,[0,0,0]),frame(b,[0,0,H]),frame(b+c,elbow),frame(b+c,p)])


def ik(target, seed=(0,0,0)):
    x,y,z = vector(target)
    seed = np.array(fk(seed)['q'])
    rho,v = hypot(x,y),z-H
    D = (rho*rho+v*v-L*L-M*M)/(2*L*M)
    if not .18-1e-9 <= hypot(rho,v) <= 2.26+1e-9 or abs(D)>1+1e-9:
        raise ValueError('outside_shell')
    candidates = []
    reason = 'joint_limit'
    for sign in (1,-1):
        a = seed[0] if rho<1e-12 else atan2(y,x)+(pi if sign<0 else 0)
        for c in (acos(np.clip(D,-1,1)),-acos(np.clip(D,-1,1))):
            b = atan2(v,sign*rho)-atan2(M*sin(c),L+M*cos(c))
            q = (np.array([a,b,c])+pi)%(2*pi)-pi
            try:
                out = fk(q)
            except ValueError as exc:
                if str(exc)=='below_deck':
                    reason = 'below_deck'
                continue
            err = float(np.linalg.norm(np.array(out['p'])-target))
            if err>1e-8:
                reason='numerical_failure'
                continue
            if not any(np.linalg.norm(q-o['q'])<1e-8 for o in candidates):
                candidates.append(dict(**out,residual_m=err))
    if not candidates:
        raise ValueError(reason)
    candidates.sort(key=lambda o:(float(np.linalg.norm(seed-o['q'])),o['q']))
    return dict(solutions=candidates,chosen=0,yaw_free=rho<1e-12)


@cache
def workspace():
    a,b,c = np.radians(np.mgrid[-170:171:5,-30:136:5,-145:146:5].reshape(3,-1))
    r = L*np.cos(b)+M*np.cos(b+c)
    h = H+L*np.sin(b)
    z = h+M*np.sin(b+c)
    xyz = np.stack([r*np.cos(a),r*np.sin(a),z],axis=1)[(h>=-1e-9)&(z>=-1e-9)]
    _,idx = np.unique(np.floor(xyz/.05),axis=0,return_index=True)
    return dict(voxels=len(idx),sampled=len(xyz),points=xyz[idx[::8]].round(5).tolist())


def trajectory(start,end,duration):
    q = np.array(fk(start)['q'])
    delta = np.array(fk(end)['q'])-q
    minimum = 1.875*max(abs(delta)/SPEED)
    if not .01<=duration<=30 or duration+1e-10<minimum:
        raise ValueError(f'Duration must be at least {ceil(minimum*100)/100:.2f} s')
    frames=[]
    for u in np.linspace(0,1,ceil(duration*100)+1):
        pose=fk(q+u**3*(10-15*u+6*u*u)*delta)
        dq=30*u*u*(1-u)**2*delta/duration
        ddq=60*u*(1-u)*(1-2*u)*delta/duration**2
        frames.append(dict(t=u*duration,q=pose['q'],p=pose['p'],dq=dq.tolist(),
                           ddq=ddq.tolist(),velocity=(pose['J']@dq).tolist()))
    return dict(frames=frames,duration=duration)


def pid(reference,kp,ki,kd):
    # Unit inertia, viscous friction 2, spring 1. Derivative on measured velocity.
    x = v = integral = 0.
    dt=.005
    frames=[]
    for step in range(2001):
        err=reference-x
        frames.append(dict(t=step*dt,x=x,error=err,v=v))
        u=kp*err+ki*integral-kd*v
        integral+=err*dt
        v+=dt*(u-2*v-x)
        x+=dt*v
        if not np.isfinite(x) or abs(x)>1e5:
            raise ValueError('Unbounded response')
    band=max(.02*abs(reference),1e-5)
    last=max((i for i,f in enumerate(frames) if abs(f['error'])>band),default=-1)
    tail=[f['error'] for f in frames[-201:]]
    return dict(frames=frames[::4],gains=[kp,ki,kd],
                overshoot_pct=max(0,max(f['x']/reference-1 for f in frames)*100) if reference else None,
                settling_s=(last+1)*dt if last<1800 else None,
                steady_error=float(np.mean(tail)) if np.ptp(tail)<band else None,final_error=tail[-1])
