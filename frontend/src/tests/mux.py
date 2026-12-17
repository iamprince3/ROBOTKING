"""Encode the captured browser video and original application mixer on the same wall clock."""
import imageio_ffmpeg,subprocess,json
from pathlib import Path
root=Path(__file__).resolve().parents[3]/'evidence/phase03_04'
video=root/'recordings'
timing=json.loads((video/'timing.json').read_text())
def ff(*args):
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y',*args],check=True)
out=video/'ROBOTKING.mp4'
ff('-i',video/'source.webm','-i',root/'audio/walkthrough.webm','-map','0:v','-map','1:a',
   '-af',f"adelay={timing['offset_ms']}:all=1,apad",'-shortest','-c:v','libx264','-preset','fast',
   '-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',out)
for name,p,length in [('doors',0,8),('anatomy',.27,9.5),('warehouse',.57,10)]:
    start=(timing['opening']-timing['start'])/1000+63*p
    ff('-ss',str(start),'-i',out,'-t',str(length),'-c:v','libx264','-preset','fast','-crf','20','-c:a','aac',video/(name+'.mp4'))
ff('-i',out,'-f','null','-')
