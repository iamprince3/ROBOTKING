DIRECTIONS=((0,-1),(1,0),(0,1),(-1,0))


def charge(heading,action,cost):
    if action==4:
        return heading,cost['idle_W']
    delta=abs(heading-action)
    return action,cost['idle_W']+cost['move_J']+min(delta,4-delta)*cost['quarter_turn_J']


def ledger(path,initial,cost,capacity,percent):
    available=capacity*36*percent
    h='NESW'.index(initial)
    used=turns=moves=0
    ticks=[]
    for i,(x,y) in enumerate(path):
        power=0
        if i:
            u,v=path[i-1]
            action=4 if (x,y)==(u,v) else DIRECTIONS.index((x-u,y-v))
            if action!=4:
                turns+=min((action-h)%4,(h-action)%4)
                moves+=1
                h=action
            cumulative=i*cost['idle_W']+moves*cost['move_J']+turns*cost['quarter_turn_J']
            power=cumulative-used
            used=cumulative
        ticks.append(dict(t=i,x=x,y=y,heading=h,power_W=power,used_J=used,
                          soc=max(0,percent-used/(36*capacity)),empty=used>available+1e-8))
    return dict(ticks=ticks,energy_J=used,Wh=used/3600,distance=moves,wait=len(path)-1-moves,
                turns=turns,base_J=(len(path)-1)*cost['idle_W'],drive_J=moves*cost['move_J'],
                turn_J=turns*cost['quarter_turn_J'],deficit_J=max(0,used-available),arrival=len(path)-1)
