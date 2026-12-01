import json, os
here = os.path.dirname(os.path.abspath(__file__))
LINES = ['Hähähähähä!', 'Kann das sein, dass du irgendwie dumm bist oder so?']
js = open(os.path.join(here, 'math.js')).read() + '\n' + open(os.path.join(here, 'game.js')).read()
html = '''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>Buch des Pharao</title>
<style>
*{-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
html,body{margin:0;height:100%;overflow:hidden;background:#120802;touch-action:none}
#c{position:fixed;left:0;top:0;display:block}
#turn{position:fixed;inset:0;display:none;align-items:center;justify-content:center;color:#ffd35a;font:20px system-ui,Arial;text-align:center;background:#120802;z-index:5}
@media (orientation:portrait){#turn{display:flex}}
</style></head><body>
<canvas id="c"></canvas>
<div id="turn">📱↻<br>Handy bitte quer halten</div>
<script>const VOX = {};</script>
<script>const VLINES = /*d*/ ''' + json.dumps(LINES, ensure_ascii=False) + ''';</script>
<script>
''' + js + '''
</script>
</body></html>
'''
open(os.path.join(here, '..', 'web', 'buch.html'), 'w').write(html); print(len(html) // 1024, 'KB')
