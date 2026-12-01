# Baut ein Spiel: python3 src/build.py ink "Conrad Ink"  -> web/ink.html (danach Stimmen: src/stimmen.py web/ink.html)
import sys
name, title = sys.argv[1], sys.argv[2]
kopf = open('src/basis_kopf.html').read().replace('<title>Hubert Jump</title>', '<title>' + title + '</title>')
teile = [open('src/basis.js').read(), open('src/conrad_figuren.js').read(), open('src/' + name + '_game.js').read()]
open('web/' + name + '.html', 'w').write(kopf + '<script>const VOX = {};</script>\n<script>\n' + '\n'.join(teile) + '\n</script>\n</body>\n</html>\n')
