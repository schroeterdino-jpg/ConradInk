set -e
cd /home/claude/hubertco && python3 src/build.py konrad "Conrad Ink"
cd /home/claude/voice && python3 gen_vox.py /home/claude/hubertco/web/konrad.html >/dev/null
python3 - <<'PY'
import re,json,base64,subprocess
p='/home/claude/hubertco/web/konrad.html';s=open(p).read()
m=re.search(r'const VOX = (\{.*?\});</script>',s,re.S);v=json.loads(m.group(1));v={'d':v['d']}
open('/tmp/l.in','wb').write(base64.b64decode(v['d']['Hähähähähä!']))
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/l.in','-af','asetrate=22050*0.82,aresample=22050,atempo=0.9,acrusher=bits=10:mix=0.25,volume=1.3','-c:a','libmp3lame','-b:a','48k','/tmp/l.mp3'],check=True)
v['d']['Hähähähähä!']=base64.b64encode(open('/tmp/l.mp3','rb').read()).decode()
s=s[:m.start(1)]+json.dumps(v,ensure_ascii=False)+s[m.end(1):];open(p,'w').write(s);print(len(s)//1024,'KB')
PY
