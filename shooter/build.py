# Baut web/shooter.html in ConradInk (three.js gebündelt, ohne Module)
import subprocess, sys
subprocess.run(['npx', 'esbuild', 'src/game.js', '--bundle', '--minify', '--format=iife', '--target=es2020', '--outfile=/tmp/game.js', '--log-level=error'], check=True, cwd='/home/claude/shooter')
js = open('/tmp/game.js').read().replace('</script', '<\\/script')
LINES = ["Ich steche euch alle weg.", "Kann das sein, dass du irgendwie dumm bist oder so?", "Hähähähähä!", "Ich mag es, den Angstschweiß zu spüren.", "Nachladen!", "Kaffee!"]
import json
html = '''<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Kiez-Krieg</title>
<style>
*{-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
html,body{margin:0;height:100%;overflow:hidden;background:#0e0a24;touch-action:none}
#gl,#hud{position:fixed;left:0;top:0;width:100%;height:100%;display:block}
#turn{position:fixed;inset:0;display:none;align-items:center;justify-content:center;color:#fff;font:20px system-ui,Arial;text-align:center;background:#0e0a24;z-index:5}
@media (orientation:portrait){#turn{display:flex}}
</style>
</head>
<body>
<canvas id="hud"></canvas>
<div id="turn">📱↻<br>Handy bitte quer halten</div>
<script>const VOX = {};</script>
<script>const LINES = /*d*/ ''' + json.dumps(LINES, ensure_ascii=False) + ''';</script>
<script>
''' + js + '''
</script>
</body>
</html>
'''
open('/home/claude/conradink/web/shooter.html', 'w').write(html); print(len(html) // 1024, 'KB')
