/* Zirkel-Timer: reine Rechenlogik, ohne Oberfläche.
 *
 * Der Zustand wird NIE hochgezählt, sondern immer aus der absoluten Startzeit
 * berechnet: zustand(plan, lauf, jetzt). Dadurch zeigen später alle iPads, die
 * denselben Plan und dieselbe Startzeit bekommen (Zirkel-Code, Schritt 3),
 * automatisch dieselbe Phase an. Ein Gerät, das kurz schläft oder neu lädt,
 * ist sofort wieder synchron.
 *
 * plan = { vorlauf: s, belastung: s, wechsel: s, runden: n (0 = endlos) }
 * lauf = { startZeit: ms seit 1970 | null, pausiertSeit: ms | null }
 * jetzt = Date.now() + uhrVersatz (Versatz zur Lehrer-Uhr, lokal 0)
 */
(function (global) {
  "use strict";

  function neuerLauf() { return { startZeit: null, pausiertSeit: null }; }

  function starte(lauf, jetzt) {
    if (lauf.startZeit === null) return { startZeit: jetzt, pausiertSeit: null };
    if (lauf.pausiertSeit !== null) return setzeFort(lauf, jetzt);
    return lauf;
  }
  function pausiere(lauf, jetzt) {
    if (lauf.startZeit === null || lauf.pausiertSeit !== null) return lauf;
    return { startZeit: lauf.startZeit, pausiertSeit: jetzt };
  }
  function setzeFort(lauf, jetzt) {
    if (lauf.pausiertSeit === null) return lauf;
    return { startZeit: lauf.startZeit + (jetzt - lauf.pausiertSeit), pausiertSeit: null };
  }

  function gesamtDauer(plan) {
    if (!plan.runden) return Infinity;
    return plan.vorlauf + plan.runden * plan.belastung + (plan.runden - 1) * plan.wechsel;
  }

  /** Liefert {phase, runde, rest, dauer, fortschritt, laeuft, pausiert}.
   *  phase: 'bereit' | 'vorlauf' | 'belastung' | 'wechsel' | 'fertig' */
  function zustand(plan, lauf, jetzt) {
    var basis = { runde: 0, runden: plan.runden, laeuft: false, pausiert: false };
    if (lauf.startZeit === null) {
      return Object.assign(basis, { phase: "bereit", rest: plan.belastung, dauer: plan.belastung, fortschritt: 0 });
    }
    var bezug = lauf.pausiertSeit !== null ? lauf.pausiertSeit : jetzt;
    var t = (bezug - lauf.startZeit) / 1000; // vergangene Sekunden
    basis.laeuft = lauf.pausiertSeit === null;
    basis.pausiert = lauf.pausiertSeit !== null;

    if (t < 0) { // Start liegt in der Zukunft (zentraler Start): als Vorlauf anzeigen
      return Object.assign(basis, { phase: "vorlauf", rest: -t + plan.vorlauf, dauer: plan.vorlauf, fortschritt: 0 });
    }
    if (t < plan.vorlauf) {
      return Object.assign(basis, { phase: "vorlauf", rest: plan.vorlauf - t, dauer: plan.vorlauf, fortschritt: t / plan.vorlauf });
    }
    t -= plan.vorlauf;
    var zyklus = plan.belastung + plan.wechsel;
    var runde = Math.floor(t / zyklus);
    var imZyklus = t - runde * zyklus;
    if (plan.runden && (runde >= plan.runden || (runde === plan.runden - 1 && imZyklus >= plan.belastung))) {
      return Object.assign(basis, { phase: "fertig", runde: plan.runden, rest: 0, dauer: 0, fortschritt: 1, laeuft: false });
    }
    basis.runde = runde + 1;
    if (imZyklus < plan.belastung) {
      return Object.assign(basis, { phase: "belastung", rest: plan.belastung - imZyklus, dauer: plan.belastung, fortschritt: imZyklus / plan.belastung });
    }
    var w = imZyklus - plan.belastung;
    return Object.assign(basis, { phase: "wechsel", rest: plan.wechsel - w, dauer: plan.wechsel, fortschritt: w / plan.wechsel });
  }

  function formatiere(sekunden) {
    var s = Math.max(0, Math.ceil(sekunden - 1e-6));
    var m = Math.floor(s / 60);
    return m + ":" + String(s % 60).padStart(2, "0");
  }

  var ZirkelTimer = { neuerLauf: neuerLauf, starte: starte, pausiere: pausiere, setzeFort: setzeFort,
    zustand: zustand, gesamtDauer: gesamtDauer, formatiere: formatiere };
  if (typeof module !== "undefined" && module.exports) module.exports = ZirkelTimer;
  global.ZirkelTimer = ZirkelTimer;
})(typeof window !== "undefined" ? window : globalThis);
