import numpy as np,json,sys,subprocess
from faster_whisper import WhisperModel
pcm=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
a=np.frombuffer(pcm,np.float32)
m=WhisperModel(sys.argv[3] if len(sys.argv)>3 else 'base.en',compute_type='int8',cpu_threads=2)
s,_=m.transcribe(a,language='en',word_timestamps=True,condition_on_previous_text=False,initial_prompt='Tool Truck Pros')
w=[[x.word.strip(),round(x.start,2),round(x.end,2)] for g in s for x in g.words]
json.dump(w,open(sys.argv[2],'w'));print(len(a)/16000);print(' '.join(f'{b}@{c}' for b,c,_ in w))
