/* Automatisch erzeugt von werkzeuge/bauen.py. Nicht von Hand ändern. */
window.KARTEI_DATEN = {
 "material": {
  "formatVersion": 1,
  "orte": [
   {
    "id": "geraeteraum-1",
    "name": "Geräteraum 1",
    "beschreibung": "Platzhalter, bitte an eure Halle anpassen"
   },
   {
    "id": "kleingeraeteschrank",
    "name": "Kleingeräteschrank",
    "beschreibung": "Platzhalter"
   }
  ],
  "material": [
   {
    "id": "turnmatte",
    "name": "Turnmatte",
    "ort": "geraeteraum-1",
    "bestand": 12,
    "masse": {
     "breite": 2.0,
     "tiefe": 1.0
    },
    "symbol": "matte"
   },
   {
    "id": "langbank",
    "name": "Langbank",
    "ort": "geraeteraum-1",
    "bestand": 6,
    "masse": {
     "breite": 3.5,
     "tiefe": 0.3
    },
    "symbol": "bank"
   },
   {
    "id": "huetchen",
    "name": "Hütchen",
    "ort": "kleingeraeteschrank",
    "bestand": 30,
    "masse": {
     "breite": 0.2,
     "tiefe": 0.2
    },
    "symbol": "huetchen"
   },
   {
    "id": "gymnastikstab",
    "name": "Gymnastikstab",
    "ort": "kleingeraeteschrank",
    "bestand": 20,
    "masse": {
     "breite": 1.0,
     "tiefe": 0.05
    },
    "symbol": "stab"
   },
   {
    "id": "medizinball-2kg",
    "name": "Medizinball 2 kg",
    "ort": "kleingeraeteschrank",
    "bestand": 8,
    "masse": {
     "breite": 0.25,
     "tiefe": 0.25
    },
    "symbol": "ball"
   }
  ]
 },
 "uebungen": [
  {
   "id": "bankueberquerung-einbeinig",
   "formatVersion": 1,
   "titel": "Einbeinige Bankläufe",
   "kurzbeschreibung": "Auf der umgedrehten Langbank balancieren, am Ende auf einem Bein stehen bleiben.",
   "sportart": "fitness",
   "kategorien": [
    "koordination",
    "gleichgewicht"
   ],
   "koerperbereiche": [
    "beine",
    "rumpf"
   ],
   "niveaus": [
    "anfaenger",
    "fortgeschrittene",
    "geuebte"
   ],
   "tags": [
    "balance"
   ],
   "material": [
    {
     "material": "langbank",
     "anzahl": 1,
     "hinweis": "umgedreht, schmale Seite nach oben"
    },
    {
     "material": "turnmatte",
     "anzahl": 2,
     "hinweis": "Absicherung an den Seiten"
    }
   ],
   "aufbau": {
    "flaeche": {
     "breite": 5,
     "tiefe": 3
    },
    "schritte": [
     {
      "text": "Langbank in die Mitte stellen und umdrehen, sodass der schmale Balken oben liegt.",
      "objekte": [
       {
        "typ": "material",
        "material": "langbank",
        "x": 2.5,
        "y": 1.5,
        "drehung": 0,
        "text": "umgedreht"
       }
      ]
     },
     {
      "text": "Je eine Turnmatte längs vor und hinter die Bank legen.",
      "objekte": [
       {
        "typ": "material",
        "material": "turnmatte",
        "x": 2.5,
        "y": 0.75,
        "drehung": 0
       },
       {
        "typ": "material",
        "material": "turnmatte",
        "x": 2.5,
        "y": 2.25,
        "drehung": 0
       }
      ]
     },
     {
      "text": "Laufrichtung: Start links, Ziel rechts, zurück neben der Bank.",
      "objekte": [
       {
        "typ": "pfeil",
        "x": 0.9,
        "y": 1.5,
        "nach": {
         "x": 4.1,
         "y": 1.5
        }
       },
       {
        "typ": "pfeil",
        "x": 4.3,
        "y": 2.8,
        "nach": {
         "x": 0.7,
         "y": 2.8
        }
       }
      ]
     }
    ]
   },
   "durchfuehrung": {
    "ausgangsposition": "Am linken Ende der Bank aufsteigen, Arme seitlich ausgestreckt.",
    "ablauf": [
     "Langsam über den Balken bis zum Ende gehen.",
     "Am Ende 5 Sekunden auf einem Bein stehen.",
     "Absteigen und neben der Bank zurück zum Start gehen."
    ],
    "hinweise": [
     "Blick nach vorne auf das Ende der Bank, nicht auf die Füße.",
     "Rumpf anspannen."
    ],
    "typischeFehler": [
     "Zu schnelles Gehen.",
     "Blick nach unten."
    ],
    "sicherheit": [
     "Nur eine Person gleichzeitig auf der Bank.",
     "Bei Gleichgewichtsverlust seitlich auf die Matte abspringen."
    ],
    "belastung": {
     "modus": "zeit",
     "empfehlung": "So viele saubere Durchgänge wie möglich.",
     "seitenwechsel": true
    },
    "varianten": [
     {
      "niveau": "anfaenger",
      "titel": "Bank normal herum",
      "beschreibung": "Auf der breiten Sitzfläche gehen."
     },
     {
      "niveau": "profis",
      "titel": "Mit geschlossenen Augen",
      "beschreibung": "Einbeinstand am Ende mit geschlossenen Augen."
     }
    ],
    "animation": {
     "datei": null,
     "clip": null
    },
    "kameraAuswertung": {
     "moeglich": true,
     "kriterien": [
      "Dauer des Einbeinstands",
      "Schwankung des Oberkörpers"
     ]
    }
   },
   "hintergrund": {
    "text": "Gleichgewicht entsteht aus dem Zusammenspiel von Augen, Innenohr und den Sinnesrezeptoren in Muskeln und Gelenken. Wer auf einer schmalen Fläche balanciert, trainiert genau dieses Zusammenspiel und beugt so Verletzungen wie dem Umknicken vor.",
    "muskeln": [
     "Fußmuskulatur",
     "Wadenmuskulatur",
     "Rumpfmuskulatur"
    ],
    "quellen": []
   },
   "meta": {
    "autor": "Beispiel (Claude)",
    "erstellt": "2026-12-15",
    "status": "entwurf"
   }
  },
  {
   "id": "kniebeuge-mit-stab",
   "formatVersion": 1,
   "titel": "Kniebeuge mit Gymnastikstab",
   "kurzbeschreibung": "Tiefe Kniebeuge mit Stab über Kopf als Haltungskontrolle.",
   "sportart": "fitness",
   "kategorien": [
    "kraft",
    "beweglichkeit"
   ],
   "koerperbereiche": [
    "beine",
    "huefte-gesaess",
    "rumpf"
   ],
   "niveaus": [
    "anfaenger",
    "fortgeschrittene"
   ],
   "tags": [
    "eigengewicht",
    "grunduebung"
   ],
   "material": [
    {
     "material": "gymnastikstab",
     "anzahl": 2,
     "hinweis": "einer pro Person, zwei Personen pro Station"
    },
    {
     "material": "huetchen",
     "anzahl": 2
    }
   ],
   "aufbau": {
    "flaeche": {
     "breite": 3,
     "tiefe": 2
    },
    "schritte": [
     {
      "text": "Zwei Hütchen im Abstand von 2 m nebeneinander aufstellen. Sie markieren die zwei Übungsplätze.",
      "objekte": [
       {
        "typ": "material",
        "material": "huetchen",
        "x": 0.5,
        "y": 1.0
       },
       {
        "typ": "material",
        "material": "huetchen",
        "x": 2.5,
        "y": 1.0
       }
      ]
     },
     {
      "text": "Je einen Gymnastikstab hinter jedes Hütchen auf den Boden legen.",
      "objekte": [
       {
        "typ": "material",
        "material": "gymnastikstab",
        "x": 0.5,
        "y": 1.4,
        "drehung": 0
       },
       {
        "typ": "material",
        "material": "gymnastikstab",
        "x": 2.5,
        "y": 1.4,
        "drehung": 0
       }
      ]
     },
     {
      "text": "Übende stellen sich hinter die Hütchen, Blick zum Hütchen.",
      "objekte": [
       {
        "typ": "person",
        "x": 0.5,
        "y": 1.8,
        "text": "A"
       },
       {
        "typ": "person",
        "x": 2.5,
        "y": 1.8,
        "text": "B"
       }
      ]
     }
    ],
    "abbau": "Stäbe zurück in den Kleingeräteschrank, Hütchen stapeln."
   },
   "durchfuehrung": {
    "ausgangsposition": "Hüftbreiter Stand, Fußspitzen leicht nach außen, Stab mit gestreckten Armen über dem Kopf.",
    "ablauf": [
     "Gesäß nach hinten unten absenken, als ob du dich auf einen Stuhl setzt.",
     "So tief gehen, wie der Rücken gerade bleibt (Ziel: Oberschenkel waagerecht).",
     "Kurz halten, dann kraftvoll über die ganze Fußsohle nach oben drücken."
    ],
    "atmung": "Beim Absenken einatmen, beim Hochdrücken ausatmen.",
    "hinweise": [
     "Knie zeigen in Richtung Fußspitzen.",
     "Fersen bleiben am Boden.",
     "Der Stab bleibt über dem Kopf und kippt nicht nach vorne."
    ],
    "typischeFehler": [
     "Knie fallen nach innen.",
     "Fersen heben ab.",
     "Oberkörper kippt weit nach vorn, Stab wandert vor den Kopf."
    ],
    "sicherheit": [
     "Bei Knieschmerzen nur bis zur halben Tiefe gehen."
    ],
    "belastung": {
     "modus": "zeit",
     "empfehlung": "Ruhiges Tempo, 2 Sekunden runter, 1 Sekunde hoch.",
     "seitenwechsel": false
    },
    "varianten": [
     {
      "niveau": "anfaenger",
      "titel": "Ohne Stab",
      "beschreibung": "Arme nach vorne gestreckt, das erleichtert das Gleichgewicht."
     },
     {
      "niveau": "geuebte",
      "titel": "Mit Medizinball",
      "beschreibung": "Medizinball vor der Brust halten statt Stab über Kopf.",
      "zusatzMaterial": [
       "medizinball-2kg"
      ]
     }
    ],
    "animation": {
     "datei": null,
     "clip": null
    },
    "kameraAuswertung": {
     "moeglich": true,
     "kriterien": [
      "Wiederholungen zählen",
      "Tiefe: Hüfte auf Kniehöhe",
      "Knie nicht nach innen"
     ]
    }
   },
   "hintergrund": {
    "text": "Die Kniebeuge ist eine der wichtigsten Grundübungen. Sie kräftigt die gesamte Beinmuskulatur und trainiert gleichzeitig die Beweglichkeit in Hüfte und Sprunggelenk. Der Stab über dem Kopf macht sichtbar, ob der Oberkörper aufrecht bleibt.",
    "muskeln": [
     "Quadrizeps",
     "Großer Gesäßmuskel",
     "Rückenstrecker"
    ],
    "quellen": []
   },
   "meta": {
    "autor": "Beispiel (Claude)",
    "erstellt": "2026-12-15",
    "status": "entwurf"
   }
  }
 ]
};
