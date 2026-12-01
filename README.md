# Conrad Ink

Spiele-App mit Conrad, dem Tätowierer (Android-APK und iPhone-Seite):
- Conrad Ink: Jump & Run mit Tattoo-Spiel (web/ink.html)
- Nadel-Flug: Fliegen mit der Tattoo-Maschine als Düse (web/flug.html)

web/index.html ist das Startmenü, android/ die App-Hülle. Jeder Push auf main baut eine neue APK (Releases).
Bauen: `python3 src/build.py ink "Conrad Ink"` bzw. `python3 src/build.py flug "Nadel-Flug"`, danach `python3 src/stimmen.py web/<name>.html`.
