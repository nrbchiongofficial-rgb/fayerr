# Clean cut: frame-exact single pass, plus words re-timed onto the edited clock.
import json,subprocess,sys
S=sys.argv[1]; F=30
segs=[(0.72,3.74),(4.10,4.86),(4.98,7.64),(8.02,10.16),(10.40,12.80),(13.14,14.30),(14.47,17.04),(17.27,18.10),(18.60,20.10),(20.29,21.94),(22.13,25.04),(25.46,26.80),(26.80,29.47)]
fr=[(round(a*F),round(b*F)) for a,b in segs]
words=json.load(open(S+"/aligned.json")); t=0; out=[]; lines=[]
v=[];au=[]
for i,(a,b) in enumerate(fr):
  lines.append(dict(line=i,start=round(t/F,4),end=round((t+b-a)/F,4),src=[a/F,b/F]))
  for w in words:
    if w["line"]==i: out.append(dict(w=w["w"],line=i,s=round(w["s"]-a/F+t/F,3),e=round(w["e"]-a/F+t/F,3)))
  d=(b-a)/F
  v.append(f"[0:v]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}]")
  au.append(f"[0:a]atrim=start_sample={a*1600}:end_sample={b*1600},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={d-0.025:.4f}:d=0.025[a{i}]")
  t+=b-a
n=len(fr)
g=";".join(v+au)+";"+"".join(f"[v{i}][a{i}]" for i in range(n))+f"concat=n={n}:v=1:a=1[v][a];[v]crop=643:1143:0:137,scale=1080:1920:flags=lanczos,setsar=1,eq=gamma=0.95,format=yuv420p[vo];[a]highpass=f=75,afftdn=nr=8:nf=-46,acompressor=threshold=-24dB:ratio=2.5:attack=8:release=120:makeup=1,loudnorm=I=-15:TP=-2:LRA=7,aresample=48000[ao]"
json.dump(dict(total=t/F,lines=lines,words=out),open("data/timeline.json","w"),indent=1)
subprocess.run(["ffmpeg","-v","error","-y","-i",S+"/cfr.mov","-filter_complex",g,"-map","[vo]","-c:v","libx264","-crf","14","-preset","fast","-g","15","-r","30","assets/cut.mp4","-map","[ao]","-c:a","pcm_s16le","assets/voice.wav"],check=True)
print(t/F)
