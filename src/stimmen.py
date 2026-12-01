# Deutsche Stimme (d) einbauen, nur Conrads Sätze behalten, Lache tiefer und dreckiger machen
import re, json, base64, subprocess, sys
import os; p = os.path.abspath(sys.argv[1])
subprocess.run(['python3', '/home/claude/voice/gen_vox.py', p], check=True, capture_output=True, cwd='/home/claude/voice')
s = open(p).read(); m = re.search(r'const VOX = (\{.*?\});</script>', s, re.S); v = json.loads(m.group(1)); v = {'d': v['d']}
k = 'Hähähähähä!'
if k in v['d']:
    open('/tmp/l.in', 'wb').write(base64.b64decode(v['d'][k]))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/l.in', '-af', 'asetrate=22050*0.82,aresample=22050,atempo=0.9,acrusher=bits=10:mix=0.25,volume=1.3', '-c:a', 'libmp3lame', '-b:a', '48k', '/tmp/l.mp3'], check=True)
    v['d'][k] = base64.b64encode(open('/tmp/l.mp3', 'rb').read()).decode()
s = s[:m.start(1)] + json.dumps(v, ensure_ascii=False) + s[m.end(1):]; open(p, 'w').write(s); print(p, len(s) // 1024, 'KB', list(v['d']))
