# Baut web/kart.html in ConradInk (three.js gebündelt, ohne Module)
import subprocess, json, os
here = os.path.dirname(os.path.abspath(__file__))
subprocess.run(['npx', 'esbuild', 'src/game.js', '--bundle', '--minify', '--format=iife', '--target=es2020', '--outfile=/tmp/kart.js', '--log-level=error'], check=True, cwd=here)
js = open('/tmp/kart.js').read().replace('</script', '<\\/script')
LG = {
 "start": ["Ich steche euch alle weg.", "Na, wer will noch ein Tattoo?"],
 "hit": ["Hähähähähä!", "Kann das sein, dass du irgendwie dumm bist oder so?", "Das gibt 'ne Narbe.", "Der Nächste bitte!"],
 "hurt": ["Au! Das kostet extra.", "Ey! Meine Tinte!", "Das war knapp."],
 "pass": ["Ich mag es, den Angstschweiß zu spüren.", "Bei mir gibt's keinen Rabatt.", "Tschüss, Freundchen!"],
 "last": ["Letzte Runde, Freundchen."],
 "kaffee": ["Kaffee!", "Ah, das tut gut."],
 "fall": ["Wo ist die Straße hin?", "Ich hasse Wasser."],
 "star": ["Jetzt wird's bunt!"],
 "win": ["Ich steche euch alle weg.", "Hähähähähä!"],
 "lose": ["Ich hab heute schlechte Laune."]}
LINES = sorted({t for v in LG.values() for t in v})
html = '''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Kiez-Kart</title>
<style>
*{-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
html,body{margin:0;height:100%;overflow:hidden;background:#0e0a24;touch-action:none}
#wrap{position:fixed;inset:0}
#gl,#hud{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
#turn{position:fixed;inset:0;display:none;align-items:center;justify-content:center;color:#fff;font:20px system-ui,Arial;text-align:center;background:#0e0a24;z-index:5}
@media (orientation:portrait){#turn{display:flex}}
</style>
</head>
<body>
<div id="wrap"><canvas id="gl"></canvas><canvas id="hud"></canvas></div>
<div id="turn">📱↻<br>Handy bitte quer halten</div>
<script>const VOX = {};</script>
<script>const LINES = /*d*/ ''' + json.dumps(LINES, ensure_ascii=False) + '''; const LG = ''' + json.dumps(LG, ensure_ascii=False) + ''';</script>
<script>
''' + js + '''
</script>
</body>
</html>
'''
open(os.path.join(here, '..', 'web', 'kart.html'), 'w').write(html); print(len(html) // 1024, 'KB')
