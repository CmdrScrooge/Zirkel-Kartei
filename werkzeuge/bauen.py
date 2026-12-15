"""Baut die Web-App aus den JSON-Daten.
Aufruf: python3 werkzeuge/bauen.py   (im Ordner zirkel-kartei, nach jeder Änderung an daten/ oder app/)

Erzeugt:
- app/daten.js            alle Übungen + Materialkatalog für die App
- app/sw.js               Offline-Speicher (Versionsnummer ändert sich automatisch)
- dist/zirkel-kartei.html eine einzelne Datei mit allem drin (zum Verschicken oder Veröffentlichen)
"""
import hashlib, json, re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
app = root / "app"
load = lambda p: json.loads(p.read_text(encoding="utf-8"))

material = load(root / "daten/material.json")
uebungen = [load(p) for p in sorted((root / "daten/uebungen").glob("*.json"))]
daten = {"material": material, "uebungen": uebungen}
daten_js = ("/* Automatisch erzeugt von werkzeuge/bauen.py. Nicht von Hand ändern. */\n"
            "window.KARTEI_DATEN = " + json.dumps(daten, ensure_ascii=False, indent=1) + ";\n")
(app / "daten.js").write_text(daten_js, encoding="utf-8")

dateien = ["./", "index.html", "style.css", "timer.js", "app.js", "daten.js", "manifest.webmanifest",
           "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"]
h = hashlib.sha256()
for d in dateien[1:]:
    h.update((app / d).read_bytes())
version = h.hexdigest()[:10]
sw = f"""/* Automatisch erzeugt von werkzeuge/bauen.py. Offline-Speicher der Zirkel-Kartei. */
const CACHE = "zirkel-kartei-{version}";
const DATEIEN = {json.dumps(dateien)};
self.addEventListener("install", e => {{
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
}});
self.addEventListener("activate", e => {{
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
}});
// Erst aus dem Netz (damit neue Versionen ankommen), bei fehlendem WLAN aus dem Speicher.
self.addEventListener("fetch", e => {{
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {{
    if (r.ok && new URL(e.request.url).origin === location.origin) {{
      const kopie = r.clone(); caches.open(CACHE).then(c => c.put(e.request, kopie));
    }}
    return r;
  }}).catch(() => caches.match(e.request, {{ ignoreSearch: true }})));
}});
"""
(app / "sw.js").write_text(sw, encoding="utf-8")

# Einzeldatei: CSS und Skripte direkt einbetten, Manifest/Icons/Service Worker weglassen.
html = (app / "index.html").read_text(encoding="utf-8")
html = re.sub(r'\s*<link rel="(manifest|apple-touch-icon|icon)"[^>]*>', "", html)
css = (app / "style.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="style.css">', "<style>\n" + css + "</style>")
def skript(name):
    return "<script>\n" + (app / name).read_text(encoding="utf-8").replace("</script", "<\\/script") + "</script>"
html = html.replace('<script src="daten.js"></script>', "<script>window.KARTEI_EINZELDATEI = true;</script>\n" + skript("daten.js"))
html = html.replace('<script src="timer.js"></script>', skript("timer.js"))
html = html.replace('<script src="app.js"></script>', skript("app.js"))
(root / "dist").mkdir(exist_ok=True)
(root / "dist/zirkel-kartei.html").write_text(html, encoding="utf-8")

print(f"{len(uebungen)} Übungen, Version {version}")
print("app/daten.js, app/sw.js und dist/zirkel-kartei.html geschrieben.")
