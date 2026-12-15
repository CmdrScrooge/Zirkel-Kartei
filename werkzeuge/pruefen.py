"""Prüft alle Übungskarten gegen das Schema und gegen den Materialkatalog.
Aufruf: python3 werkzeuge/pruefen.py  (im Ordner zirkel-kartei)"""
import json, sys
from pathlib import Path
from jsonschema import Draft202012Validator

root = Path(__file__).resolve().parent.parent
load = lambda p: json.loads(p.read_text(encoding="utf-8"))
fehler = 0

mat_schema = load(root / "schema/material.schema.json")
katalog = load(root / "daten/material.json")
for e in Draft202012Validator(mat_schema).iter_errors(katalog):
    print(f"material.json: {e.message}"); fehler += 1
mat_ids = {m["id"] for m in katalog["material"]}
ort_ids = {o["id"] for o in katalog.get("orte", [])}
for m in katalog["material"]:
    if m.get("ort") and m["ort"] not in ort_ids:
        print(f"material.json: Ort '{m['ort']}' von '{m['id']}' unbekannt"); fehler += 1

schema = load(root / "schema/uebung.schema.json")
val = Draft202012Validator(schema)
ids = set()
for datei in sorted((root / "daten/uebungen").glob("*.json")):
    k = load(datei); name = datei.name
    for e in val.iter_errors(k):
        print(f"{name}: {'/'.join(map(str, e.path))}: {e.message}"); fehler += 1
    if k.get("id") in ids:
        print(f"{name}: id '{k['id']}' doppelt"); fehler += 1
    ids.add(k.get("id"))
    benutzt = [m["material"] for m in k.get("material", [])]
    for s in k.get("aufbau", {}).get("schritte", []):
        benutzt += [o["material"] for o in s.get("objekte", []) if o.get("typ") == "material"]
    for v in k.get("durchfuehrung", {}).get("varianten", []):
        benutzt += v.get("zusatzMaterial", [])
    for m in benutzt:
        if m not in mat_ids:
            print(f"{name}: Material '{m}' fehlt im Katalog"); fehler += 1
    print(f"{name}: {'ok' if fehler == 0 else 'geprüft'}")

print(f"\n{len(ids)} Karten, {fehler} Fehler")
sys.exit(1 if fehler else 0)
