/* Zirkel-Kartei: Karte anzeigen, umdrehen, Aufbau animieren, Timer. */
(function () {
  "use strict";

  var DATEN = window.KARTEI_DATEN || { material: { orte: [], material: [] }, uebungen: [] };
  var NIVEAUS = [["anfaenger", "Anfänger"], ["fortgeschrittene", "Fortgeschrittene"], ["geuebte", "Geübte"], ["profis", "Profis"], ["elite", "Elite"]];
  var NIVEAU_NAME = Object.fromEntries(NIVEAUS);
  var KATEGORIE_NAME = { kraft: "Kraft", koordination: "Koordination", ausdauer: "Ausdauer", schnelligkeit: "Schnelligkeit",
    beweglichkeit: "Beweglichkeit", gleichgewicht: "Gleichgewicht", spielfaehigkeit: "Spielfähigkeit" };
  var KOERPER_NAME = { beine: "Beine", "huefte-gesaess": "Hüfte/Gesäß", rumpf: "Rumpf", ruecken: "Rücken", brust: "Brust",
    schultern: "Schultern", arme: "Arme", ganzkoerper: "Ganzkörper" };

  var materialById = {}, ortById = {};
  (DATEN.material.material || []).forEach(function (m) { materialById[m.id] = m; });
  (DATEN.material.orte || []).forEach(function (o) { ortById[o.id] = o; });
  var karten = DATEN.uebungen.slice().sort(function (a, b) { return a.titel.localeCompare(b.titel, "de"); });

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function liste(arr, klasse) { return arr && arr.length ? '<ul class="' + (klasse || "") + '">' + arr.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : ""; }
  function block(titel, inhalt) { return inhalt ? '<div class="block"><h2>' + esc(titel) + "</h2>" + inhalt + "</div>" : ""; }

  /* ---------- Kartenwahl ---------- */
  var aktuelle = null;
  var wahl = $("kartenwahl");
  wahl.innerHTML = karten.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.titel) + "</option>"; }).join("");
  wahl.addEventListener("change", function () { zeigeKarte(wahl.value); });
  $("karte-zurueck").addEventListener("click", function () { blaettern(-1); });
  $("karte-vor").addEventListener("click", function () { blaettern(1); });
  function blaettern(d) {
    var i = karten.indexOf(aktuelle);
    zeigeKarte(karten[(i + d + karten.length) % karten.length].id);
  }
  window.addEventListener("hashchange", function () { var id = idAusHash(); if (id && (!aktuelle || id !== aktuelle.id)) zeigeKarte(id); });
  function idAusHash() { var m = /^#(?:karte=)?([a-z0-9-]+)$/.exec(location.hash); return m && m[1]; }

  function zeigeKarte(id) {
    var k = karten.filter(function (x) { return x.id === id; })[0] || karten[0];
    if (!k) { $("vorderseite").innerHTML = '<div class="leer">Keine Übungen gefunden. Bitte werkzeuge/bauen.py ausführen.</div>'; return; }
    aktuelle = k;
    wahl.value = k.id;
    if (location.hash !== "#" + k.id) { try { history.replaceState(null, "", "#" + k.id); } catch (e) {} }
    $("karte").classList.remove("gedreht");
    $("vorderseite").innerHTML = vorderseite(k);
    $("rueckseite").innerHTML = rueckseite(k);
    $("vorderseite").scrollTop = 0; $("rueckseite").scrollTop = 0;
    document.querySelectorAll("[data-umdrehen]").forEach(function (b) { b.addEventListener("click", umdrehen); });
    $("infoknopf").addEventListener("click", zeigeInfo);
    $("gross-titel").textContent = k.titel;
    aufbauStarten(k);
  }
  function umdrehen() {
    var karte = $("karte");
    karte.classList.toggle("gedreht");
    if (!karte.classList.contains("gedreht")) aufbauStarten(aktuelle);
  }

  /* ---------- Vorderseite ---------- */
  function vorderseite(k) {
    var a = k.aufbau;
    var mat = (k.material || []).map(function (e) {
      var m = materialById[e.material] || { name: e.material };
      var ort = m.ort && ortById[m.ort];
      return '<li><span class="anzahl">' + e.anzahl + "×</span><span><strong>" + esc(m.name) + "</strong>" +
        (e.hinweis ? '<span class="hinweis">' + esc(e.hinweis) + "</span>" : "") +
        (ort ? '<span class="ort">📍 ' + esc(ort.name) + "</span>" : "") + "</span></li>";
    }).join("");
    var schritte = a.schritte.map(function (s, i) { return '<li data-schritt="' + (i + 1) + '">' + esc(s.text) + "</li>"; }).join("");
    return '<div class="seite-kopf"><div class="titelblock"><div class="seitenart">Aufbau</div><h1>' + esc(k.titel) + "</h1>" +
      (k.kurzbeschreibung ? '<p class="kurz">' + esc(k.kurzbeschreibung) + "</p>" : "") + "</div></div>" +
      '<div class="seite-inhalt"><div>' +
        '<div class="plan" id="plan">' + planSvg(k) + "</div>" +
        '<div class="plansteuerung">' +
          '<button class="knopf leise rund" id="schritt-zurueck" aria-label="Schritt zurück">‹</button>' +
          '<span class="schrittzahl" id="schrittzahl"></span>' +
          '<button class="knopf leise rund" id="schritt-vor" aria-label="Schritt vor">›</button>' +
          '<button class="knopf leise" id="schritt-abspielen">▶ Abspielen</button>' +
        "</div>" +
        '<p class="klein" style="text-align:center">Fläche ' + zahl(a.flaeche.breite) + " m × " + zahl(a.flaeche.tiefe) + " m · Raster 1 m</p>" +
      "</div><div>" +
        block("Aufbauschritte", '<ol class="schritte" id="schrittliste">' + schritte + "</ol>") +
        block("Material pro Station", '<ul class="material">' + mat + "</ul>") +
        block("Abbau", a.abbau ? "<p>" + esc(a.abbau) + "</p>" : "") +
      "</div></div>" +
      '<div class="seite-fuss"><button class="knopf" data-umdrehen>Durchführung ↻</button></div>';
  }
  function zahl(x) { return String(x).replace(".", ","); }

  /* Draufsicht als SVG. Koordinaten in Metern, Ursprung oben links, x/y = Mitte des Objekts. */
  function planSvg(k) {
    var b = k.aufbau.flaeche.breite, t = k.aufbau.flaeche.tiefe, r = 0.35;
    var g = [];
    for (var x = 1; x < b; x++) g.push('<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + t + '"/>');
    for (var y = 1; y < t; y++) g.push('<line x1="0" y1="' + y + '" x2="' + b + '" y2="' + y + '"/>');
    var objekte = [], beschriftungen = [];
    k.aufbau.schritte.forEach(function (s, i) {
      (s.objekte || []).forEach(function (o) {
        objekte.push(objektSvg(o, i + 1));
        // Beschriftungen von Material/Markierungen in eigener oberster Ebene, damit nichts sie verdeckt
        if (o.text && (o.typ === "material" || o.typ === "markierung")) {
          var m = materialById[o.material] || {}, d = o.typ === "material" ? ((m.masse && m.masse.tiefe) || 0.5) : 0.4;
          beschriftungen.push('<g class="obj" data-s="' + (i + 1) + '"><g transform="translate(' + o.x + " " + o.y + ')">' + beschriftung(o.text, 0, d / 2 + 0.17) + "</g></g>");
        }
      });
    });
    return '<svg viewBox="' + (-r) + " " + (-r) + " " + (b + 2 * r) + " " + (t + 2 * r) + '" role="img" aria-label="Aufbauplan von oben">' +
      '<defs><marker id="spitze" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">' +
      '<path d="M0 0 L10 5 L0 10 z" fill="#e0702b"/></marker></defs>' +
      '<rect x="0" y="0" width="' + b + '" height="' + t + '" fill="#fff" stroke="#b9c3cf" stroke-width="0.03" rx="0.05"/>' +
      '<g stroke="#e3e8ee" stroke-width="0.015">' + g.join("") + "</g>" +
      objekte.join("") + beschriftungen.join("") + "</svg>";
  }

  function objektSvg(o, schritt) {
    var inner = "", dreh = o.drehung || 0;
    if (o.typ === "material") {
      var m = materialById[o.material] || {};
      var w = (m.masse && m.masse.breite) || 0.5, d = (m.masse && m.masse.tiefe) || 0.5;
      inner = symbol(m.symbol, w, d);
    } else if (o.typ === "person") {
      inner = '<circle r="0.22" fill="#1f3a5f"/><circle r="0.22" fill="none" stroke="#fff" stroke-width="0.03"/>' +
        (o.text ? '<text y="0.075" text-anchor="middle" font-size="0.22" font-weight="700" fill="#fff">' + esc(o.text) + "</text>" : "");
    } else if (o.typ === "markierung") {
      inner = '<path d="M-0.15 -0.15 L0.15 0.15 M0.15 -0.15 L-0.15 0.15" stroke="#c2412d" stroke-width="0.06" stroke-linecap="round"/>';
    } else if (o.typ === "pfeil") {
      var mx = (o.x + o.nach.x) / 2, my = (o.y + o.nach.y) / 2;
      return '<g class="obj pfeil" data-s="' + schritt + '"><line x1="' + o.x + '" y1="' + o.y + '" x2="' + o.nach.x + '" y2="' + o.nach.y +
        '" pathLength="1" stroke="#e0702b" stroke-width="0.06" stroke-linecap="round" marker-end="url(#spitze)"/>' +
        (o.text ? '<g transform="translate(' + mx + " " + my + ')">' + beschriftung(o.text, 0, -0.12) + "</g>" : "") + "</g>";
    } else if (o.typ === "text") {
      return '<g class="obj" data-s="' + schritt + '"><g transform="translate(' + o.x + " " + o.y + ')">' + beschriftung(o.text, 0, 0) + "</g></g>";
    }
    return '<g class="obj" data-s="' + schritt + '"><g transform="translate(' + o.x + " " + o.y + ")" + '"><g transform="rotate(' + dreh + ')">' + inner + "</g></g></g>";
  }
  function beschriftung(text, x, y) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="0.17" fill="#1d232b" stroke="#fff" stroke-width="0.05" paint-order="stroke">' + esc(text) + "</text>";
  }
  function symbol(art, w, d) {
    var rect = function (fill, stroke, rx) {
      return '<rect x="' + (-w / 2) + '" y="' + (-d / 2) + '" width="' + w + '" height="' + d + '" rx="' + (rx || 0.04) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="0.03"/>';
    };
    switch (art) {
      case "matte": return rect("#9cc1ea", "#3f6fa8", 0.08) + '<line x1="' + (-w / 2 + 0.1) + '" y1="0" x2="' + (w / 2 - 0.1) + '" y2="0" stroke="#3f6fa8" stroke-width="0.015" stroke-dasharray="0.08 0.06"/>';
      case "bank": return rect("#d9a66b", "#8a5a2b") + '<line x1="' + (-w / 2 + 0.05) + '" y1="0" x2="' + (w / 2 - 0.05) + '" y2="0" stroke="#8a5a2b" stroke-width="0.03"/>';
      case "huetchen": return '<circle r="0.13" fill="#f08a24" stroke="#a6520c" stroke-width="0.03"/><circle r="0.045" fill="#fff"/>';
      case "stab": return '<rect x="' + (-w / 2) + '" y="-0.03" width="' + w + '" height="0.06" rx="0.03" fill="#e6c02e" stroke="#8b7210" stroke-width="0.015"/>';
      case "ball": return '<circle r="' + Math.max(w, 0.2) / 2 + '" fill="#b5523b" stroke="#6e2d1f" stroke-width="0.025"/>';
      case "kasten": return rect("#e8d2a8", "#8a5a2b") + '<rect x="' + (-w / 2 + 0.08) + '" y="' + (-d / 2 + 0.08) + '" width="' + (w - 0.16) + '" height="' + (d - 0.16) + '" fill="none" stroke="#8a5a2b" stroke-width="0.02"/>';
      default: return rect("#cfd6de", "#6b7682");
    }
  }

  /* ---------- Aufbau-Animation ---------- */
  var schritt = 0, anzahlSchritte = 0, abspielTimer = null;
  function aufbauStarten(k) {
    anzahlSchritte = k.aufbau.schritte.length;
    $("schritt-zurueck").onclick = function () { stoppeAbspielen(); zeigeSchritt(Math.max(1, schritt - 1), false); };
    $("schritt-vor").onclick = function () { stoppeAbspielen(); zeigeSchritt(Math.min(anzahlSchritte, schritt + 1), true); };
    $("schritt-abspielen").onclick = function () { abspielen(); };
    document.querySelectorAll("#schrittliste li").forEach(function (li) {
      li.onclick = function () { stoppeAbspielen(); zeigeSchritt(+li.dataset.schritt, true); };
    });
    abspielen();
  }
  function abspielen() {
    stoppeAbspielen();
    zeigeSchritt(1, true);
    $("schritt-abspielen").textContent = "■ Stopp";
    $("schritt-abspielen").onclick = function () { stoppeAbspielen(); };
    if (anzahlSchritte <= 1) { stoppeAbspielen(); return; }
    abspielTimer = setInterval(function () {
      zeigeSchritt(schritt + 1, true);
      if (schritt >= anzahlSchritte) stoppeAbspielen();
    }, 2600);
  }
  function stoppeAbspielen() {
    if (abspielTimer) clearInterval(abspielTimer);
    abspielTimer = null;
    var b = $("schritt-abspielen");
    if (b) { b.textContent = "▶ Abspielen"; b.onclick = function () { abspielen(); }; }
  }
  function zeigeSchritt(n, animieren) {
    schritt = n;
    document.querySelectorAll("#plan .obj").forEach(function (g) {
      var s = +g.dataset.s;
      g.classList.remove("neu", "pfeil-neu");
      g.classList.toggle("verborgen", s > n);
      if (s === n && animieren) {
        void g.getBoundingClientRect(); // Animation neu starten
        g.classList.add(g.classList.contains("pfeil") ? "pfeil-neu" : "neu");
      }
    });
    document.querySelectorAll("#schrittliste li").forEach(function (li) {
      var s = +li.dataset.schritt;
      li.classList.toggle("aktiv", s === n);
      li.classList.toggle("spaeter", s > n);
    });
    $("schrittzahl").textContent = "Schritt " + n + " von " + anzahlSchritte;
    $("schritt-zurueck").disabled = n <= 1;
    $("schritt-vor").disabled = n >= anzahlSchritte;
  }

  /* ---------- Rückseite ---------- */
  function rueckseite(k) {
    var d = k.durchfuehrung;
    var niv = '<div class="niveaus" aria-label="Geeignet für">' + NIVEAUS.map(function (n) {
      return '<span class="niveau' + (k.niveaus.indexOf(n[0]) >= 0 ? " an" : "") + '">' + n[1] + "</span>";
    }).join("") + "</div>";
    var chips = '<div class="chips">' + k.kategorien.map(function (c) { return '<span class="chip">' + esc(KATEGORIE_NAME[c] || c) + "</span>"; }).join("") +
      (k.koerperbereiche || []).map(function (c) { return '<span class="chip koerper">' + esc(KOERPER_NAME[c] || c) + "</span>"; }).join("") + "</div>";
    var bel = d.belastung || {};
    var belText = [bel.modus === "wiederholungen" ? "Nach Wiederholungen." : bel.modus === "zeit" ? "Nach Zeit (Timer)." : "",
      bel.empfehlung || "", bel.seitenwechsel ? "Zur Hälfte der Zeit Seite wechseln." : ""].filter(Boolean).join(" ");
    var varianten = (d.varianten || []).map(function (v) {
      var zusatz = (v.zusatzMaterial || []).map(function (id) { return (materialById[id] || { name: id }).name; });
      return '<div class="variante"><span class="niveau an">' + esc(NIVEAU_NAME[v.niveau] || v.niveau) + "</span><strong>" + esc(v.titel) + "</strong><br>" + esc(v.beschreibung) +
        (zusatz.length ? '<br><span class="klein">Zusätzlich: ' + esc(zusatz.join(", ")) + "</span>" : "") + "</div>";
    }).join("");
    var ani = d.animation && d.animation.datei
      ? '<div class="ani-platzhalter">3D-Animation: ' + esc(d.animation.datei) + " (Anzeige folgt in Schritt 4)</div>"
      : '<div class="ani-platzhalter"><div class="gross-symbol">🏃</div>3D-Animation der Bewegung folgt in einer späteren Version.</div>';

    return '<div class="seite-kopf"><div class="titelblock"><div class="seitenart">Durchführung</div><h1>' + esc(k.titel) + "</h1>" + niv + "</div>" +
      '<button class="infoknopf" id="infoknopf" aria-label="Hintergrundwissen">i</button></div>' +
      '<div class="seite-inhalt"><div>' +
        '<div class="block">' + chips + "</div>" +
        '<div class="block">' + ani + "</div>" +
        block("Ausgangsposition", d.ausgangsposition ? "<p>" + esc(d.ausgangsposition) + "</p>" : "") +
        block("Ablauf", '<ol>' + d.ablauf.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>") +
        block("Atmung", d.atmung ? "<p>" + esc(d.atmung) + "</p>" : "") +
      "</div><div>" +
        block("Darauf achten", liste(d.hinweise, "hinweisliste")) +
        block("Typische Fehler", liste(d.typischeFehler, "fehler")) +
        block("Sicherheit", liste(d.sicherheit, "sicher")) +
        block("Belastung", belText ? "<p>" + esc(belText) + "</p>" : "") +
        block("Varianten", varianten) +
      "</div></div>" +
      '<div class="seite-fuss"><button class="knopf" data-umdrehen>Aufbau ↻</button></div>';
  }

  function zeigeInfo() {
    var h = aktuelle.hintergrund || {};
    $("info-inhalt").innerHTML = "<h2>Hintergrund: " + esc(aktuelle.titel) + "</h2>" +
      (h.text ? "<p>" + esc(h.text) + "</p>" : '<p class="klein">Noch kein Hintergrundtext hinterlegt.</p>') +
      block("Beanspruchte Muskeln", liste(h.muskeln)) +
      block("Quellen", liste(h.quellen));
    $("infodialog").showModal();
  }

  /* ---------- Timer ---------- */
  var T = window.ZirkelTimer;
  var STANDARD = { vorlauf: 5, belastung: 40, wechsel: 20, runden: 8, ton: true };
  var plan = Object.assign({}, STANDARD, lade("zk-timerplan"));
  var lauf = Object.assign(T.neuerLauf(), lade("zk-timerlauf"));
  var uhrVersatz = 0; // Später: Abstand zur Uhr des Lehrer-iPads (zentraler Countdown)
  var letzterZustand = null, letzteSekunde = null, wakeLock = null;

  function lade(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function speichere() { try { localStorage.setItem("zk-timerplan", JSON.stringify(plan)); localStorage.setItem("zk-timerlauf", JSON.stringify(lauf)); } catch (e) {} }
  function jetzt() { return Date.now() + uhrVersatz; }

  $("timer-start").addEventListener("click", function () {
    tonEntsperren();
    var z = T.zustand(plan, lauf, jetzt());
    if (z.phase === "fertig") lauf = T.neuerLauf();
    lauf = z.laeuft ? T.pausiere(lauf, jetzt()) : T.starte(lauf, jetzt());
    speichere(); wachHalten(); tick();
  });
  $("timer-reset").addEventListener("click", function () { lauf = T.neuerLauf(); speichere(); wachHalten(); tick(); });
  $("timer-zeit").addEventListener("click", function () { $("gross").hidden = false; tick(); });
  $("gross").addEventListener("click", function () { $("gross").hidden = true; });

  var PHASE_NAME = { bereit: "Bereit", vorlauf: "Gleich geht's los", belastung: "Belastung", wechsel: "Wechseln!", fertig: "Geschafft!" };
  function tick() {
    var z = T.zustand(plan, lauf, jetzt());
    var zeit = z.phase === "bereit" ? T.formatiere(plan.belastung) : T.formatiere(z.rest);
    var runde = z.runde ? "Runde " + z.runde + (plan.runden ? " von " + plan.runden : "") : (plan.runden ? plan.runden + " Runden" : "ohne Ende");
    var phaseText = PHASE_NAME[z.phase] + (z.pausiert ? " (Pause)" : "");
    var halbzeit = aktuelle && z.phase === "belastung" && aktuelle.durchfuehrung.belastung && aktuelle.durchfuehrung.belastung.seitenwechsel &&
      z.fortschritt >= 0.5 && z.fortschritt < 0.62;
    ["timer", "gross"].forEach(function (id) { $(id).dataset.phase = z.phase; });
    $("timer-phase").textContent = phaseText;
    $("timer-runde").textContent = halbzeit ? "Seite wechseln!" : runde;
    $("timer-zeit").textContent = zeit;
    $("timer-fortschritt").style.width = (z.fortschritt * 100).toFixed(1) + "%";
    $("timer-start").textContent = z.laeuft ? "Pause" : z.pausiert ? "Weiter" : "Start";
    $("gross-phase").textContent = phaseText;
    $("gross-zeit").textContent = zeit;
    $("gross-runde").textContent = runde;
    $("gross-hinweis").textContent = halbzeit ? "Seite wechseln!" : (z.phase === "wechsel" ? "Zur nächsten Station" : "");
    signale(z);
    letzterZustand = z;
  }
  function signale(z) {
    if (!z.laeuft && z.phase !== "fertig") { letzteSekunde = null; return; }
    var alt = letzterZustand;
    if (alt && (alt.phase !== z.phase || alt.runde !== z.runde) && alt.phase !== "bereit") {
      if (z.phase === "belastung") ton(880, 0.6); else if (z.phase === "wechsel") ton(520, 0.6); else if (z.phase === "fertig") { ton(660, 0.25); setTimeout(function () { ton(880, 0.5); }, 280); }
      ["timer", "gross"].forEach(function (id) { var el = $(id); el.classList.remove("blinken"); void el.offsetWidth; el.classList.add("blinken"); });
      if (z.phase === "fertig") wachHalten();
    }
    var sek = Math.ceil(z.rest);
    if (z.laeuft && sek <= 3 && sek >= 1 && sek !== letzteSekunde && z.phase !== "fertig") ton(660, 0.12);
    if (z.phase === "belastung" && aktuelle && aktuelle.durchfuehrung.belastung && aktuelle.durchfuehrung.belastung.seitenwechsel &&
        alt && alt.phase === "belastung" && alt.fortschritt < 0.5 && z.fortschritt >= 0.5) ton(740, 0.3);
    letzteSekunde = sek;
  }

  /* Töne: iOS erlaubt Audio erst nach einer Berührung, daher beim Start entsperren. */
  var audio = null;
  function tonEntsperren() {
    if (!plan.ton) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
    } catch (e) { audio = null; }
  }
  function ton(freq, dauer) {
    if (!plan.ton || !audio) return;
    var o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime;
    o.type = "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
    o.connect(g); g.connect(audio.destination); o.start(t0); o.stop(t0 + dauer + 0.05);
  }
  /* Bildschirm wach halten, solange der Timer läuft (Safari ab iPadOS 16.4). */
  function wachHalten() {
    var laeuft = T.zustand(plan, lauf, jetzt()).laeuft;
    if (laeuft && !wakeLock && navigator.wakeLock) {
      navigator.wakeLock.request("screen").then(function (w) { wakeLock = w; w.addEventListener("release", function () { wakeLock = null; }); }).catch(function () {});
    } else if (!laeuft && wakeLock) { wakeLock.release(); wakeLock = null; }
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") { wachHalten(); tick(); } });

  /* Einstellungen */
  var VORLAGEN = [[30, 15], [40, 20], [45, 15], [60, 30], [20, 10]];
  $("vorlagen").innerHTML = VORLAGEN.map(function (v) { return '<button type="button" class="knopf leise" data-b="' + v[0] + '" data-w="' + v[1] + '">' + v[0] + " / " + v[1] + "</button>"; }).join("");
  $("vorlagen").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    $("e-belastung").value = b.dataset.b; $("e-wechsel").value = b.dataset.w;
  });
  $("timer-einstellen").addEventListener("click", function () {
    $("e-belastung").value = plan.belastung; $("e-wechsel").value = plan.wechsel; $("e-runden").value = plan.runden;
    $("e-vorlauf").value = plan.vorlauf; $("e-ton").checked = plan.ton;
    $("einstellungen").showModal();
  });
  $("einstellungen").addEventListener("close", function () {
    if ($("einstellungen").returnValue !== "ok") return;
    var n = function (id, min, max, std) { var v = parseInt($(id).value, 10); return isNaN(v) ? std : Math.min(max, Math.max(min, v)); };
    plan = { belastung: n("e-belastung", 5, 600, 40), wechsel: n("e-wechsel", 0, 300, 20), runden: n("e-runden", 0, 50, 8),
      vorlauf: n("e-vorlauf", 0, 30, 5), ton: $("e-ton").checked };
    lauf = T.neuerLauf(); // geänderte Zeiten gelten ab neuem Start
    speichere(); wachHalten(); tick();
  });

  /* ---------- Start ---------- */
  zeigeKarte(idAusHash() || (karten[0] && karten[0].id));
  tick();
  setInterval(tick, 200);

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !window.KARTEI_EINZELDATEI) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
