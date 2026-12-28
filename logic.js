/* Essensplan – reine Logik (ohne DOM), damit sie separat testbar ist. */
(function (root) {
  'use strict';

  // ---------- Datum ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fromKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function mondayOf(d) { var wd = (d.getDay() + 6) % 7; return addDays(startOfDay(d), -wd); }
  function diffDays(a, b) { return Math.round((startOfDay(b) - startOfDay(a)) / 86400000); }

  // ---------- Feiertage (bundesweit + Heiligabend/Silvester) ----------
  function easterSunday(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  var holidayCache = {};
  function holidaysOfYear(y) {
    if (holidayCache[y]) return holidayCache[y];
    var e = easterSunday(y), map = {};
    function set(d, n) { map[toKey(d)] = n; }
    set(new Date(y, 0, 1), 'Neujahr');
    set(addDays(e, -2), 'Karfreitag');
    set(e, 'Ostersonntag');
    set(addDays(e, 1), 'Ostermontag');
    set(new Date(y, 4, 1), 'Tag der Arbeit');
    set(addDays(e, 39), 'Christi Himmelfahrt');
    set(addDays(e, 49), 'Pfingstsonntag');
    set(addDays(e, 50), 'Pfingstmontag');
    set(new Date(y, 9, 3), 'Tag der Dt. Einheit');
    set(new Date(y, 11, 24), 'Heiligabend');
    set(new Date(y, 11, 25), '1. Weihnachtstag');
    set(new Date(y, 11, 26), '2. Weihnachtstag');
    set(new Date(y, 11, 31), 'Silvester');
    holidayCache[y] = map;
    return map;
  }
  function holidayName(key) { return holidaysOfYear(+key.slice(0, 4))[key] || ''; }

  // ---------- Ähnlichkeit von Gerichtnamen ----------
  var STOP = { mit: 1, und: 1, an: 1, in: 1, im: 1, der: 1, die: 1, das: 1, den: 1, dem: 1, vom: 1, von: 1,
    nach: 1, art: 1, auf: 1, aus: 1, zu: 1, zum: 1, zur: 1, ein: 1, eine: 1, a: 1, la: 1, al: 1, oder: 1, dazu: 1 };

  function normalize(s) {
    return String(s || '').toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/sosse|sauce/g, 'sosse')
      .replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function stem(t) {
    if (t.length > 5 && /(en|er|es)$/.test(t)) return t.slice(0, -2);
    if (t.length > 4 && /[ens]$/.test(t)) return t.slice(0, -1);
    return t;
  }
  function tokens(s) {
    return normalize(s).split(' ').filter(function (t) { return t && !STOP[t]; }).map(stem);
  }
  function lev(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }
  function ratio(a, b) { var m = Math.max(a.length, b.length); return m ? 1 - lev(a, b) / m : 1; }
  function tokenMatch(a, b) {
    if (a === b) return 1;
    if (ratio(a, b) >= 0.8) return 0.9;
    // Komposita: "kartoffel" in "kartoffelsuppe"
    if (a.length >= 4 && b.length >= 4 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) return 0.6;
    return 0;
  }
  /** 0..1 – wie ähnlich sind zwei Gerichtnamen? */
  function similarity(x, y) {
    var A = tokens(x), B = tokens(y);
    if (!A.length || !B.length) return 0;
    var jx = A.join(''), jy = B.join('');
    if (jx === jy) return 1;
    var whole = ratio(jx, jy);
    var sum = 0, used = {};
    A.forEach(function (a) {
      var best = 0, bi = -1;
      B.forEach(function (b, i) { if (used[i]) return; var s = tokenMatch(a, b); if (s > best) { best = s; bi = i; } });
      if (bi >= 0 && best > 0) { used[bi] = 1; sum += best; }
    });
    var overlap = sum / Math.max(A.length, B.length);
    var contain = sum / Math.min(A.length, B.length); // eins ist Teil des anderen
    return Math.max(whole, overlap, contain * 0.8);
  }
  function isSameName(x, y) { return tokens(x).join(' ') === tokens(y).join(' ') && tokens(x).length > 0 || normalize(x) === normalize(y); }
  /** Liefert ähnliche Gerichte absteigend sortiert. */
  function findSimilar(name, meals, threshold) {
    threshold = threshold == null ? 0.62 : threshold;
    return meals.map(function (m) { return { meal: m, score: similarity(name, m.name) }; })
      .filter(function (r) { return r.score >= threshold; })
      .sort(function (a, b) { return b.score - a.score; });
  }

  // ---------- Planung ----------
  var NO_REPEAT_DAYS = 14; // kein Gericht innerhalb von 14 Tagen doppelt

  /** Tage (Keys), an denen mealId innerhalb ±13 Tagen um dayKey geplant ist (ohne dayKey selbst) */
  function conflicts(plan, mealId, dayKey) {
    var d = fromKey(dayKey), out = [];
    for (var i = -(NO_REPEAT_DAYS - 1); i <= NO_REPEAT_DAYS - 1; i++) {
      if (i === 0) continue;
      var k = toKey(addDays(d, i));
      if (plan[k] && plan[k].mealId === mealId) out.push(k);
    }
    return out;
  }
  function lastEatenBefore(plan, mealId, dayKey) {
    var best = null;
    Object.keys(plan).forEach(function (k) {
      if (k < dayKey && plan[k] && plan[k].mealId === mealId && (!best || k > best)) best = k;
    });
    return best;
  }
  // ---------- Suppen-Samstage ----------
  function isSoupName(name) { var n = normalize(name); return /suppe|eintopf/.test(n) || /^erasco\b/.test(n); }
  function inSeason(key, from, to) {
    var m = +key.slice(5, 7);
    return from <= to ? (m >= from && m <= to) : (m >= from || m <= to);
  }
  /** 'soup' = nur Suppen, 'nosoup' = keine Suppen, null = egal. settings: {soupSat, soupFrom, soupTo} */
  function soupRule(key, settings) {
    if (!settings || !settings.soupSat || !inSeason(key, settings.soupFrom, settings.soupTo)) return null;
    return fromKey(key).getDay() === 6 ? 'soup' : 'nosoup';
  }

  // ---------- Gemüse-Tage (z. B. Di/Do: Wirsing, Rosenkohl, Kürbis, Süßkartoffeln) ----------
  var VEG_DEFAULT = ['Wirsing', 'Rosenkohl', 'Kürbis', 'Süßkartoffeln'];
  function wordStem(w) { var n = normalize(w).replace(/ /g, ''); return n.length > 4 ? n.replace(/(en|n|e)$/, '') : n; }
  /** Enthält Name oder Info eines der Gemüse-Wörter? Suppen zählen nicht (für sie gilt die Suppen-Regel). */
  function isVegMeal(meal, words) {
    if (!meal || meal.soup || !words || !words.length) return false;
    var text = normalize(meal.name + ' ' + (meal.info || '')), flat = text.replace(/ /g, '');
    return words.some(function (w) { var st = wordStem(w); return st.length >= 3 && (text.indexOf(st) >= 0 || flat.indexOf(st) >= 0); });
  }
  /** 'veg' = Gemüse-Tag (Gemüse-Gerichte bevorzugt), 'noveg' = keine Gemüse-Gerichte, null = Regel aus */
  function vegRule(key, settings) {
    if (!settings || !settings.vegOn) return null;
    return settings.vegDays.indexOf(fromKey(key).getDay()) >= 0 ? 'veg' : 'noveg';
  }

  /**
   * Füllt die Zieltage automatisch. Verändert eine KOPIE von plan und gibt {plan, filled, empty} zurück.
   * rnd: Zufallsfunktion (für Tests ersetzbar)
   */
  function autoFill(plan, meals, targetKeys, rnd, settings) {
    rnd = rnd || Math.random;
    var p = JSON.parse(JSON.stringify(plan));
    targetKeys.forEach(function (k) { delete p[k]; });
    var pool = meals.filter(function (m) { return !m.noAuto; });
    var filled = 0, empty = [], fallback = [];
    targetKeys.slice().sort().forEach(function (k) {
      var all = pool.filter(function (m) { return conflicts(p, m.id, k).length === 0; });
      var rule = soupRule(k, settings), cands = all;
      if (rule) {
        cands = all.filter(function (m) { return rule === 'soup' ? !!m.soup : !m.soup; });
        if (!cands.length) { cands = all; if (all.length) fallback.push(k); }
      }
      // Gemüse-Gerichte nur an Gemüse-Tagen; dort dürfen auch normale Gerichte kommen
      var vr = vegRule(k, settings), words = settings && settings.vegWords;
      if (vr === 'noveg') {
        var nv = cands.filter(function (m) { return !isVegMeal(m, words); });
        if (nv.length) cands = nv;
      }
      if (!cands.length) { empty.push(k); return; }
      // Gewichtung: lange nicht gegessen bzw. nie gegessen -> wahrscheinlicher
      var weights = cands.map(function (m) {
        var last = lastEatenBefore(p, m.id, k);
        var days = last ? diffDays(fromKey(last), fromKey(k)) : 60;
        return Math.min(days, 60) + 5;
      });
      // Am Gemüse-Tag: Gemüse- und normale Gerichte bekommen je ca. 50 % Chance
      if (vr === 'veg') {
        var wv = 0, wn = 0;
        cands.forEach(function (m, i) { if (isVegMeal(m, words)) wv += weights[i]; else wn += weights[i]; });
        if (wv > 0 && wn > 0) cands.forEach(function (m, i) { if (isVegMeal(m, words)) weights[i] *= wn / wv; });
      }
      var total = weights.reduce(function (a, b) { return a + b; }, 0), r = rnd() * total, idx = 0;
      while (idx < weights.length - 1 && r >= weights[idx]) { r -= weights[idx]; idx++; }
      p[k] = { mealId: cands[idx].id };
      filled++;
    });
    return { plan: p, filled: filled, empty: empty, fallback: fallback };
  }

  /**
   * Einschieben mit Nachrücken: Gericht von keys[from] wird an Lücke gap (0..keys.length) gesetzt,
   * die Tage dazwischen rücken um einen Tag nach. Leere Tage rücken mit. Notizen bleiben am Datum.
   */
  function insertMove(plan, keys, from, gap) {
    var arr = keys.map(function (k) { return plan[k] || null; });
    var item = arr.splice(from, 1)[0];
    var target = gap > from ? gap - 1 : gap;
    arr.splice(target, 0, item);
    var p = Object.assign({}, plan);
    keys.forEach(function (k, i) { if (arr[i]) p[k] = arr[i]; else delete p[k]; });
    return { plan: p, target: target };
  }

  function swapDays(plan, a, b) {
    var p = Object.assign({}, plan), ea = p[a], eb = p[b];
    if (eb) p[a] = eb; else delete p[a];
    if (ea) p[b] = ea; else delete p[b];
    return p;
  }

  // ---------- Planungszeitraum ----------
  var RANGE_MAX = 28;
  function isDateKey(k) { return typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k) && toKey(fromKey(k)) === k; }
  /** Gültiger eigener Zeitraum {from, days} oder null (= Standard: 2 Wochen ab Montag). */
  function cleanRange(r) {
    if (!r || typeof r !== 'object' || !isDateKey(r.from)) return null;
    var n = Math.floor(+r.days);
    return n >= 1 && n <= RANGE_MAX ? { from: r.from, days: n } : null;
  }
  /**
   * Startdatum + Länge des aktuellen Fensters. Ein eigener Zeitraum bleibt stehen, bis sein letzter Tag vorbei ist,
   * danach rückt er wochenweise weiter (gleicher Wochentag, gleiche Länge).
   */
  function currentRange(range, today) {
    if (!range) return { from: toKey(mondayOf(today)), days: 14 };
    var from = fromKey(range.from), over = diffDays(addDays(from, range.days - 1), today);
    if (over > 0) from = addDays(from, Math.ceil(over / 7) * 7);
    return { from: toKey(from), days: range.days };
  }

  // ---------- Sicherungs-Erinnerung ----------
  /** Ist eine Sicherung fällig? every = Tage (0 = aus). Basis: letzte Sicherung, sonst Zeitpunkt der Einrichtung. */
  function backupDue(settings, lastBackup, now) {
    if (!settings || !settings.backupEvery) return false;
    if (settings.snoozeUntil && now < settings.snoozeUntil) return false;
    var base = lastBackup || settings.remindBase || now;
    return now - base >= settings.backupEvery * 86400000;
  }

  // ---------- Teilen: Änderungen seit dem letzten Teilen ----------
  /** rows: [{key, m (Gericht), n (Notiz)}] -> ergänzt changed/prev. Nur Tage, die schon einmal geteilt wurden, können „geändert“ sein. */
  function shareDiff(lastShared, rows) {
    return rows.map(function (r) {
      var last = lastShared && lastShared[r.key];
      var changedMeal = !!last && last.m !== r.m, changedNote = !!last && last.n !== r.n;
      return { key: r.key, m: r.m, n: r.n, changed: changedMeal || changedNote, changedMeal: changedMeal, changedNote: changedNote, prev: last ? last.m : '' };
    });
  }

  // ---------- Datenvalidierung (Import) ----------
  function sanitizeState(raw) {
    if (!raw || typeof raw !== 'object') throw new Error('Keine gültige Sicherungsdatei.');
    var keyRe = /^\d{4}-\d{2}-\d{2}$/, out = { version: 1, meals: [], plan: {}, notes: {}, seedVersion: +raw.seedVersion || 1 }, ids = {};
    (Array.isArray(raw.meals) ? raw.meals : []).forEach(function (m) {
      if (!m || typeof m.name !== 'string' || typeof m.id !== 'string') return;
      var name = m.name.trim().slice(0, 80); if (!name || ids[m.id]) return;
      ids[m.id] = 1;
      out.meals.push({ id: m.id.slice(0, 40), name: name, soup: typeof m.soup === 'boolean' ? m.soup : isSoupName(name), info: typeof m.info === 'string' ? m.info.trim().slice(0, 200) : '',
        noAuto: !!m.noAuto, seed: !!m.seed, createdAt: +m.createdAt || Date.now() });
    });
    var plan = raw.plan && typeof raw.plan === 'object' ? raw.plan : {};
    Object.keys(plan).forEach(function (k) {
      if (keyRe.test(k) && plan[k] && ids[plan[k].mealId]) out.plan[k] = { mealId: plan[k].mealId };
    });
    var st = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    function month(v, d) { v = Math.floor(+v); return v >= 1 && v <= 12 ? v : d; }
    out.settings = { soupSat: st.soupSat !== false, soupFrom: month(st.soupFrom, 10), soupTo: month(st.soupTo, 4),
      backupEvery: [0, 7, 14, 30].indexOf(+st.backupEvery) >= 0 ? +st.backupEvery : 30,
      remindBase: +st.remindBase > 0 ? +st.remindBase : Date.now(),
      snoozeUntil: +st.snoozeUntil > 0 ? +st.snoozeUntil : 0,
      range: cleanRange(st.range),
      vegOn: st.vegOn !== false,
      vegDays: Array.isArray(st.vegDays) ? st.vegDays.map(Number).filter(function (d, i, a) { return d >= 0 && d <= 6 && d % 1 === 0 && a.indexOf(d) === i; }) : [2, 4],
      vegWords: Array.isArray(st.vegWords) ? st.vegWords.filter(function (w) { return typeof w === 'string' && w.trim(); })
        .map(function (w) { return w.trim().slice(0, 30); }).slice(0, 40) : VEG_DEFAULT.slice() };
    // Zuletzt geteilter Stand (für die Änderungs-Markierung beim WhatsApp-Teilen)
    out.lastShared = {}; out.lastSharedAt = +raw.lastSharedAt || 0;
    var ls = raw.lastShared && typeof raw.lastShared === 'object' ? raw.lastShared : {};
    Object.keys(ls).forEach(function (k) {
      if (keyRe.test(k) && ls[k] && typeof ls[k] === 'object')
        out.lastShared[k] = { m: String(ls[k].m || '').slice(0, 80), n: String(ls[k].n || '').slice(0, 2000) };
    });
    var notes = raw.notes && typeof raw.notes === 'object' ? raw.notes : {};
    Object.keys(notes).forEach(function (k) {
      if (keyRe.test(k) && typeof notes[k] === 'string' && notes[k].trim()) out.notes[k] = notes[k].slice(0, 2000);
    });
    return out;
  }

  root.EP = {
    toKey: toKey, fromKey: fromKey, addDays: addDays, mondayOf: mondayOf, diffDays: diffDays, startOfDay: startOfDay,
    holidayName: holidayName, easterSunday: easterSunday,
    normalize: normalize, tokens: tokens, similarity: similarity, findSimilar: findSimilar, isSameName: isSameName,
    conflicts: conflicts, lastEatenBefore: lastEatenBefore, autoFill: autoFill, swapDays: swapDays, insertMove: insertMove,
    isSoupName: isSoupName, backupDue: backupDue, isVegMeal: isVegMeal, vegRule: vegRule, VEG_DEFAULT: VEG_DEFAULT, shareDiff: shareDiff, inSeason: inSeason, soupRule: soupRule,
    RANGE_MAX: RANGE_MAX, isDateKey: isDateKey, currentRange: currentRange,
    sanitizeState: sanitizeState, NO_REPEAT_DAYS: NO_REPEAT_DAYS
  };
})(typeof window !== 'undefined' ? window : globalThis);
