# Zirkel-Kartei: Datenformat (Schritt 1)

## Ordner
- `schema/uebung.schema.json`: Aufbau einer Übungskarte (JSON Schema).
- `schema/material.schema.json`: Aufbau des Materialkatalogs.
- `daten/material.json`: Alle Geräte mit Lagerort und Bestand. Orte sind Platzhalter.
- `daten/uebungen/*.json`: Eine Datei pro Übung.
- `werkzeuge/pruefen.py`: Prüft alle Karten (`python3 werkzeuge/pruefen.py`, braucht `jsonschema`).
- `VORLAGE-uebung.md`: Ausfüllvorlage für neue Übungen in Stichworten.

## Wichtige Entscheidungen
- **Sportart-offen:** `sportart` ist ein freies Feld, Kategorien sind erweiterbar. Für Basketball usw. kommen nur neue Werte hinzu.
- **Material getrennt vom Ort:** Karten verweisen auf Material-ids. Der Lagerort steht einmal im Katalog. Zieht ein Gerät um, ändert man nur eine Zeile. Der Bestand erlaubt später die Warnung „Für diesen Zirkel fehlen 2 Matten“.
- **Aufbau als Schritte mit Koordinaten:** Jeder Schritt bringt Objekte (Material, Person, Markierung, Pfeil) mit Position in Metern auf die Stationsfläche. Daraus zeichnet die App die animierte Draufsicht, ohne dass jemand Grafiken malen muss.
- **Niveaus:** Die Grundform hat eine Liste geeigneter Niveaus, Varianten decken die übrigen ab. Das ermöglicht später den Filter „passt für Anfänger“.
- **Platzhalter für später:** `animation` (3D-Datei) und `kameraAuswertung` (Kriterien) sind schon vorgesehen, aber leer bzw. optional.
- **Belastungszeit** steht nicht auf der Karte, sondern wird im Zirkel festgelegt, damit alle Stationen synchron wechseln.

# Web-App (Schritt 2)

## Ordner
- `app/`: die Web-App (PWA). `index.html`, `style.css`, `app.js` (Karte, Aufbau-Zeichnung), `timer.js` (Timer-Logik), `manifest.webmanifest`, `icons/`.
- `app/daten.js` und `app/sw.js` werden erzeugt, nicht von Hand ändern.
- `werkzeuge/bauen.py`: nach jeder Änderung an `daten/` oder `app/` ausführen (`python3 werkzeuge/bauen.py`).
- `dist/zirkel-kartei.html`: alles in einer Datei (ohne Offline-Speicher), zum schnellen Ansehen oder Verschicken.

## Neue Übung hinzufügen
1. JSON-Datei in `daten/uebungen/` anlegen.
2. `python3 werkzeuge/pruefen.py` (prüft Format und Material).
3. `python3 werkzeuge/bauen.py` (übernimmt sie in die App).

## Lokal testen
Im Ordner `app` einen kleinen Webserver starten: `python -m http.server 8000`, dann im Browser `http://localhost:8000`.
Vom iPad im selben WLAN: `http://<IP-des-PCs>:8000`. Der Offline-Speicher funktioniert nur über `https://` oder `localhost`.

## Timer und späterer Zirkel-Code
Der Timer rechnet jede Anzeige aus der absoluten Startzeit (`timer.js`, Funktion `zustand(plan, lauf, jetzt)`).
In Schritt 3 schickt das Lehrer-iPad nur `plan` und `lauf.startZeit`; alle Geräte zeigen dann dieselbe Phase.
Der Uhrenabgleich kommt über `uhrVersatz` in `app.js` dazu.

## Karte direkt öffnen
`index.html#kniebeuge-mit-stab` öffnet eine bestimmte Karte (für spätere QR-Codes an den Stationen).
