set -e
cp /home/claude/hubertco/web/konrad.html /home/claude/conradink/web/index.html
cd /home/claude/conradink
sed -i -e 's/<html lang="pl">/<html lang="de">/' -e 's#Obróć telefon poziomo#Handy bitte quer halten#' -e 's/u.lang = "pl-PL"; const v = plVoice;/u.lang = who === "d" ? "de-DE" : "pl-PL"; const v = who === "d" ? deVoice : plVoice;/' web/index.html
grep -c 'lang="de"' web/index.html; grep -c 'de-DE' web/index.html
