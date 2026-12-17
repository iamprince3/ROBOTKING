from typing import Literal,Annotated
from fastapi import FastAPI,HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel,Field,ConfigDict
from robotking.kinematics.arm import fk,ik,pid,trajectory,workspace
from robotking.experiments.study import ROOT,FIX,study,run,DEFAULT

app=FastAPI(title='ROBOTKING local scientific API')
V=tuple[float,float,float]
Cell=Annotated[int,Field(ge=0,le=11)]
class Model(BaseModel):
    model_config=ConfigDict(extra='forbid',allow_inf_nan=False)
class Arm(Model):
    q:V
    target:V|None=None
    end:V|None=None
    duration:float=Field(default=5,gt=0,le=30)
class Control(Model):
    reference:float=Field(ge=-10,le=10)
    kp:float=Field(ge=0,le=150)
    ki:float=Field(ge=0,le=60)
    kd:float=Field(ge=0,le=30)
class Case(Model):
    id:str=Field(pattern=r'^[a-zA-Z0-9_-]{1,48}$')
    rows:list[Annotated[str,Field(max_length=12)]]=Field(min_length=2,max_length=10)
    jobs:list[tuple[Cell,Cell,Literal['N','E','S','W'],Cell,Cell]]=Field(min_length=3,max_length=3)
class Costs(Model):
    idle_W:int=Field(ge=1,le=200)
    move_J:int=Field(ge=1,le=300)
    quarter_turn_J:int=Field(ge=0,le=200)
class Settings(Model):
    horizon:int=Field(ge=1,le=100)
    energy:Costs
    capacity_Wh:float=Field(ge=.001,le=100)
    soc:float=Field(ge=0,le=100)
class Plan(Model):
    case:Case
    strategy:Literal['A0','A1','A2']
    settings:Settings
class Study(Model):
    count:int=Field(ge=4,le=150)
    seed:int=Field(ge=0,le=2147483647)
    settings:Settings


def checked(fn,*args):
    try:
        return fn(*args)
    except ValueError as e:
        raise HTTPException(422,str(e)) from e


@app.get('/api/config')
def config():
    return dict(cases=FIX['cases'],settings=DEFAULT)


@app.get('/api/workspace')
def cloud():
    return workspace()


@app.post('/api/arm')
def solve(a:Arm):
    if a.target is not None and a.end is not None:
        raise HTTPException(422,'Choose IK or trajectory')
    if a.target is not None:
        return checked(ik,a.target,a.q)
    if a.end is not None:
        return checked(trajectory,a.q,a.end,a.duration)
    return checked(fk,a.q)


@app.post('/api/control')
def control(c:Control):
    return checked(pid,c.reference,c.kp,c.ki,c.kd)


@app.post('/api/plan')
def plan(p:Plan):
    return checked(run,p.case.model_dump(mode='json'),p.strategy,p.settings.model_dump())


@app.post('/api/study')
def experiment(s:Study):
    return checked(study,s.seed,s.count,s.settings.model_dump())


app.mount('/',StaticFiles(directory=ROOT/'frontend/dist',html=True,check_dir=False))
