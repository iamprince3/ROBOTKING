"""Phase 01 independent arithmetic checks only. Run with Python without -O."""
from itertools import product
from math import sin, cos, pi, acos, atan2, dist, radians
from pathlib import Path
import hashlib
import json

assert __debug__
root = Path(__file__).resolve().parents[2]
L, M, h = 1.22, 1.04, .58


def position(a, b, c):
    r = L*cos(b) + M*cos(b+c)
    return r*cos(a), r*sin(a), h+L*sin(b)+M*sin(b+c)


assert dist(position(0, 0, 0), (2.26, 0, .58)) < 1e-12
assert dist(position(pi/2, pi/2, -pi/2), (0, 1.04, 1.8)) < 1e-12
assert abs(L-M) > .17 and L+M < 2.27
worst = residual = count = 0
for q in product((-1, 0, 1), (0, .6, 1.9), (-1.2, 0, 1.1)):
    a, b, c = q
    x, y, z = position(*q)
    r, v = x*cos(a)+y*sin(a), z-h
    jac = [(-y, x, 0), (-v*cos(a), -v*sin(a), r),
           (-M*sin(b+c)*cos(a), -M*sin(b+c)*sin(a), M*cos(b+c))]
    for j in range(3):
        step = [1e-6*(i == j) for i in range(3)]
        plus, minus = [position(*(t+s*d for t, d in zip(q, step))) for s in (1, -1)]
        worst = max(worst, dist(jac[j], [(u-w)/2e-6 for u, w in zip(plus, minus)]))
    D = (r*r+v*v-L*L-M*M)/(2*L*M)
    assert abs(D) <= 1+1e-9
    for sign in (1, -1):
        bend = sign*acos(max(-1, min(1, D)))
        lift = atan2(v, r)-atan2(M*sin(bend), L+M*cos(bend))
        residual = max(residual, dist(position(a, lift, bend), (x, y, z)))
    count += 1
assert worst < 1e-8 and residual < 1e-8
print(count, 'algebra samples, max Jacobian error', worst, 'max planar IK residual m', residual)
for p in (0, .25, .5, .75, 1):
    q = (-.38+.69*p, pi/2+.68-.42*p, -2.22+.57*p)
    assert all(radians(lo) <= t <= radians(hi) for t, (lo, hi) in
               zip(q, [(-170, 170), (-30, 135), (-145, 145)]))
    assert h+L*sin(q[1]) >= 0 and position(*q)[2] >= 0
assert max(30*(i/100)**2*(1-i/100)**2 for i in range(101)) == 1.875
print('Five scripted poses in bounds above deck, quintic peak verified')
path = root/'scenarios/warehouse-v1.json'
data = json.loads(path.read_bytes())
print('Scenario SHA256', hashlib.sha256(path.read_bytes()).hexdigest())
e = data['energy']
assert [e['idle_W']*data['tick_s']+m*e['move_J']+k*e['quarter_turn_J']
        for m, k in [(0, 0), (1, 0), (1, 1), (1, 2)]] == [12, 30, 38, 46]
for case in data['cases']:
    rows, jobs = case['rows'], case['jobs']
    assert len(set(map(len, rows))) == 1 and set(''.join(rows)) <= set('.#')
    assert len(jobs) == len({tuple(j[:2]) for j in jobs}) == len({tuple(j[3:]) for j in jobs}) == 3
    direct = []
    for x, y, heading, u, v in jobs:
        assert heading in ['N', 'E', 'S', 'W']
        for i, j in [(x, y), (u, v)]:
            assert 0 <= i < len(rows[0]) and 0 <= j < len(rows) and rows[j][i] == '.'
        n = abs(u-x)+abs(v-y)
        assert n and (x == u or y == v)
        direct.append([(x+(u-x)*min(t,n)//n, y+(v-y)*min(t,n)//n) for t in range(65)])
    if case['id'] == 'blocked':
        assert all(row[3] == '#' for row in rows) and jobs[0][0] < 3 < jobs[0][3]
    else:
        assert all(rows[y][x] == '.' for route in direct for x, y in route)
    a, b, c = direct
    if case['id'] == 'lanes':
        assert sum(sum(i != j for i, j in zip(r, r[1:])) for r in direct)*30 == 540
    if case['id'] == 'cross':
        assert a[3] == c[3] == b[2] == (3, 2)
    if case['id'] == 'swap':
        assert a[3:5] == b[3:5][::-1] == [(3, 2), (4, 2)]
    print(case['id'], 'fixture check passed')
print('All checks passed. No strategy runs.')
