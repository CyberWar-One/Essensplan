/* Essensplan – Oberfläche. Alle Nutzerdaten werden nur per textContent ins DOM geschrieben (kein innerHTML). */
(function () {
  'use strict';
  var EP = window.EP;
  var STORE_KEY = 'essensplan.v1';
  var WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  var WD_LONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  // Gerichte aus den handschriftlichen Essensplänen (Jan. 2024 – Jan. 2026). [Name, Info/Kochbuch, nichtAutomatisch]
  var SEED_VERSION = 3;
  // Umbenennungen für bereits installierte Versionen (alter Name -> neuer Name)
  var RENAMES = { 'Mediterranes Gemüse mit Feta': 'Mediterranes Gemüse mit Feta und veganen Cevapcici' };
  var MEALS_START = [
    ['Dr. Oetker Pizza', 'auch: „Die Ofenfrische“'], ['Philadelphia-Pizza', ''],
    ['Blumenkohl mit Hackfleischsoße', 'Cholesterin Trennkost S. 60 (blau)'],
    ['Tortellini mit Brokkoli', 'Kl. Cholesterinbuch S. 20'],
    ['Lachs mit Kartoffeln und Spinat', 'Hardy Walle S. 84 · 750 g Spinat'],
    ['Lachs mit Kartoffeln und Rosenkohl', 'auch mariniert / TK-Rosenkohl'],
    ['Lachs mit Kartoffeln und Kohlrabi', 'Lachs gebraten'],
    ['Lachs mit Ofenkürbis', ''],
    ['Gebratener Lachs mit Karottengemüse und Kartöffelchen', 'One Pot'],
    ['Maggi Ofen-Lachs mit Kartoffelbrei', ''],
    ['Farfalle mit Räucherlachs', 'Philadelphia-Buch S. 102'],
    ['Schnelle Tomatensuppe mit Reis', 'Diabetes-Buch GU S. 50'],
    ['Tomatencremesuppe', 'GU Cholesterin-Buch'],
    ['Semmelknödel mit Pilzrahmsauce und Feldsalat', ''],
    ['Pellkartoffeln mit Matjes-Dip', 'Weight Watchers Blau S. 68'],
    ['Überbackene Aubergine', 'Diabetes-Buch S. 58'],
    ['Kartoffeln mit Grüner Soße', ''],
    ['Kartoffeln, Spinat und Ei', ''],
    ['Mediterranes Gemüse mit Feta und veganen Cevapcici', ''],
    ['Gemüse mit Feta und Gnocchi', 'mediterran oder Paprika/Zucchini/Karotten'],
    ['Mediterranes Gemüse mit Hackfleisch und Feta', 'Griechische Nudeln'],
    ['Hähnchenbrust mit Ananas', 'Diabetes-Buch S. 98'],
    ['Erasco Hühnersuppe', ''], ['Erasco Hühner-Reistopf', ''], ['Erasco Hühnertopf mit Wurzelbrot', ''],
    ['Butter-Erbsen mit gebratenen Gnocchi', ''], ['Butter-Erbsen mit Rostbratwürstchen', ''],
    ['Petersilien-Zucchini-Auflauf', 'GU Cholesterin S. 70'],
    ['Tomaten-Rührei mit Mozzarella und Brötchen', 'H. Walle S. 17'],
    ['Spanischer Gemüsereis', 'Cholesterin Trennkost S. 82'],
    ['Putengeschnetzeltes', 'H. Walle S. 38'],
    ['Butterbohnen mit Frikadellen', ''], ['Bifteki mit Butterbohnen', ''],
    ['Spiralnudeln mit Erbsen und Frischkäse', 'GU Cholesterin im Griff S. 64'],
    ['Ofenfisch (Iglo) mit Kartoffeln und Salat', 'Feldsalat'],
    ['Nudeln mit Pesto und Grana Padano', ''],
    ['Szegediner Gulasch mit Kartoffelbrei', ''],
    ['Ofenkürbis mit vegetarischen Gemüsebällchen', ''],
    ['Gebratene Maultaschen mit Mischgemüse', 'optional Thomy Sauce Hollandaise'],
    ['Brokkoli-Cremesuppe mit Baguette', ''],
    ['Gnocchi mit Rahmspinat und Grana Padano', ''],
    ['Linsensuppe', 'auch aus TK'],
    ['Braune Linsensuppe mit Lauch und Räuchertofu', 'mit Karotten, Kartoffeln, Zwiebel'],
    ['Grießbrei mit Dosenfrüchten', ''],
    ['Kartoffelsuppe mit Baguette', 'Kl. Cholesterin-Kochbuch S. 27'],
    ['Gefüllte Paprika', 'mit Reis oder Couscous · GU Cholesterin S. 68'],
    ['Linsen mit Hähnchen', 'H. Walle S. 44 · rote Linsen'],
    ['Nudeln mit geriebenem Käse und Apfelbrei', ''],
    ['Champignons mit Zwiebeln und Kartoffeln', 'mit Natur-Frischkäse · Salzkartoffeln oder Kartoffelbrei'],
    ['Gebratene Schupfnudeln mit Gurke oder Rosenkohl', ''],
    ['Kartoffeln mit Karottengemüse', ''], ['Erbsen mit Kartoffeln', ''],
    ['Reis mit Rosenkohl und Rostbratwurst', ''],
    ['Tortelloni mit Spinat', ''], ['TK-Tortelloni', ''], ['Tortelloni-Topf', 'Schneller Tortelloni-Topf'],
    ['Hackfleisch-Lauch-Suppe', 'Knorr'],
    ['Bami Goreng (Frosta)', ''], ['Nasi Goreng (Frosta)', ''],
    ['Vollkorn-Spaghetti mit Speck-Käse-Soße', 'Weight Watchers Blau S. 66'],
    ['Kartoffeln mit Mischgemüse und Sauce Hollandaise', ''],
    ['Erdnuss-Karotten-Suppe', 'Weight Watchers rot S. 13'],
    ['Spätzle-Chicken-Pfanne', 'Weight Watchers rot S. 41'],
    ['Brötchen mit Würstchen', ''], ['Ofenkäse mit Baguette', ''],
    ['Nudeln mit Tomaten-Thunfisch-Soße', 'mit Grana Padano'],
    ['Asiatische Nudeln (Fertiggericht)', ''],
    ['Lamm mit Bohnen und Kartoffeln', ''],
    ['Kartoffeln mit Quark', 'mit Leinsamenöl und Gewürzgurken'],
    ['Serbische Bohnensuppe mit Baguette', 'oder Ciabatta'],
    ['Grillen mit Baked Beans und Pizzabrot', 'Maigriller'],
    ['Gegrillte Putensteaks mit Pesto-Nudelsalat', ''],
    ['Rosenkohl mit Kartoffeln und Frikadellen', 'Heißluftfritteuse · Aldi-Frikadellen'],
    ['Hähnchencurry mit Kokosmilch', ''],
    ['Hähnchen-Cordon-bleu mit Reis und Soße', 'auch Heißluftfritteuse mit Butter-Erbsen'],
    ['One-Pot-Penne mit Parmesan', ''],
    ['Falafel mit Mischgemüse und Sauce Hollandaise', ''],
    ['Gebratene Falafel mit Rouladensoße und Spätzle', ''],
    ['Wasserbad-Gericht mit Reis', ''],
    ['Lasagne (Lidl) mit Salat', ''],
    ['Fischstäbchen mit Kartoffeln und Rahmspinat', ''],
    ['Wirsinggemüse mit Kräuterreis', ''],
    ['Zucchini-Suppe mit Baguette', ''],
    // Sonstiges – wird von „Automatisch füllen“ nie gewählt
    ['Essen gehen', '', true], ['Restessen', '', true], ['Etwas aus TK', '', true], ['Asia-Essen (Nidderau)', 'Asia-Nudeln', true]
  ];
  function defaultSettings() { return { soupSat: true, soupFrom: 10, soupTo: 4, backupEvery: 30, remindBase: Date.now(), snoozeUntil: 0,
    range: null, vegOn: true, vegDays: [2, 4], vegWords: EP.VEG_DEFAULT.slice() }; }
  function startMeals() {
    return MEALS_START.map(function (r) { return { id: uid(), name: r[0], info: r[1] || '', soup: EP.isSoupName(r[0]), noAuto: !!r[2], seed: false, createdAt: Date.now() }; });
  }
  /** Umstellung alter Installationen: alte Beispielgerichte (nur ungenutzte) raus, echte Gerichte rein. Nichts Genutztes wird gelöscht. */
  function migrateSeeds(s) {
    if (s.seedVersion >= SEED_VERSION) return s;
    s.meals.forEach(function (m) {
      Object.keys(RENAMES).forEach(function (oldName) {
        if (EP.normalize(m.name) === EP.normalize(oldName)) m.name = RENAMES[oldName];
      });
    });
    var used = {}; Object.keys(s.plan).forEach(function (k) { used[s.plan[k].mealId] = 1; });
    s.meals = s.meals.filter(function (m) { return !m.seed || used[m.id]; });
    startMeals().forEach(function (n) {
      if (!s.meals.some(function (m) { return EP.normalize(m.name) === EP.normalize(n.name); })) s.meals.push(n);
    });
    s.seedVersion = SEED_VERSION;
    return s;
  }

  // ---------- Zustand ----------
  var state = load();
  var dayOffset = 0;            // Blättern, in Tagen ab dem aktuellen Zeitraum
  var undoSnap = null, undoTimer = null;
  var showPast = false;

  function uid() {
    var a = new Uint8Array(8); crypto.getRandomValues(a);
    return 'm' + Array.prototype.map.call(a, function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) { var s = EP.sanitizeState(JSON.parse(raw)); s.lastBackup = JSON.parse(raw).lastBackup || null; return migrateSeeds(s); }
    } catch (e) { console.error(e); }
    return { version: 1, meals: startMeals(), plan: {}, notes: {}, lastBackup: null, seedVersion: SEED_VERSION, settings: defaultSettings(), lastShared: {}, lastSharedAt: 0 };
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch (e) { alertBox('Speichern fehlgeschlagen: Speicher voll? Bitte eine Sicherung anlegen.'); }
  }
  function snapshot() { return JSON.stringify(state); }
  function commit(msg, snap) {
    save(); renderAll();
    if (msg) snack(msg, snap);
  }
  function isVeg(m) { return state.settings.vegOn && EP.isVegMeal(m, state.settings.vegWords); }
  function mealLabel(m) { return (m.soup ? '🥣 ' : '') + (isVeg(m) ? '🥬 ' : '') + m.name; }
  function mealById(id) { for (var i = 0; i < state.meals.length; i++) if (state.meals[i].id === id) return state.meals[i]; return null; }
  function mealName(id) { var m = mealById(id); return m ? m.name : ''; }

  // ---------- Hilfen ----------
  function $(id) { return document.getElementById(id); }
  function el(tag, props, kids) {
    var e = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      if (k === 'text') e.textContent = props[k];
      else if (k === 'cls') e.className = props[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]);
      else e.setAttribute(k, props[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function todayKey() { return EP.toKey(new Date()); }
  function windowKeys() {
    var r = EP.currentRange(state.settings.range, new Date()), s = EP.addDays(EP.fromKey(r.from), dayOffset), out = [];
    for (var i = 0; i < r.days; i++) out.push(EP.toKey(EP.addDays(s, i)));
    return out;
  }
  function fmtShort(k) { var d = EP.fromKey(k); return WD[d.getDay()] + ' ' + d.getDate() + '.' + (d.getMonth() + 1) + '.'; }
  function fmtLong(k) { var d = EP.fromKey(k); return WD_LONG[d.getDay()] + ', ' + d.getDate() + '. ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function relDays(k) {
    var n = EP.diffDays(new Date(), EP.fromKey(k));
    if (n === 0) return 'heute'; if (n === 1) return 'morgen'; if (n === -1) return 'gestern';
    return n > 0 ? 'in ' + n + ' Tagen' : 'vor ' + (-n) + ' Tagen';
  }

  // ---------- Snackbar / Rückgängig ----------
  function snack(text, snap) {
    $('snackText').textContent = text;
    undoSnap = snap || null;
    $('snackBtn').style.display = snap ? '' : 'none';
    $('snackbar').classList.add('show');
    clearTimeout(undoTimer);
    undoTimer = setTimeout(function () { $('snackbar').classList.remove('show'); undoSnap = null; }, 6000);
  }
  $('snackBtn').addEventListener('click', function () {
    if (!undoSnap) return;
    var lb = state.lastBackup;
    state = EP.sanitizeState(JSON.parse(undoSnap)); state.lastBackup = lb;
    undoSnap = null; save(); renderAll(); $('snackbar').classList.remove('show');
  });

  // ---------- Bestätigungsdialog ----------
  function ask(text, buttons) {
    return new Promise(function (resolve) {
      var dlg = $('confirm'), box = $('confirmBtns');
      $('confirmText').textContent = text;
      box.textContent = '';
      buttons.forEach(function (b) {
        box.appendChild(el('button', { cls: 'btn ' + (b.cls || ''), text: b.label, onclick: function () { dlg.close(); resolve(b.value); } }));
      });
      dlg.onclose = function () { resolve(undefined); };
      dlg.oncancel = function () { resolve(undefined); };
      dlg.showModal();
    });
  }
  function alertBox(text) { return ask(text, [{ label: 'OK', value: true, cls: 'primary' }]); }

  // ---------- Plan-Raster ----------
  function renderGrid() {
    var keys = windowKeys(), g = $('grid'), tk = todayKey();
    g.textContent = '';
    // Links die erste, rechts die zweite Hälfte – jeweils von oben nach unten (Standard: Woche 1 | Woche 2)
    var custom = !!state.settings.range, last = keys.length - 1, rows = Math.ceil(keys.length / 2);
    function head(a, b) {
      return el('div', { cls: 'colhead', text: a > last ? '' : custom ? (a === b ? fmtShort(keys[a]) : fmtShort(keys[a]) + ' – ' + fmtShort(keys[b])) : weekLabel(keys[a]) });
    }
    g.appendChild(head(0, rows - 1)); g.appendChild(head(rows, last));
    for (var r = 0; r < rows; r++) {
      g.appendChild(cell(keys[r], tk));
      g.appendChild(r + rows <= last ? cell(keys[r + rows], tk) : el('div'));
    }
    var s = EP.fromKey(keys[0]), e = EP.fromKey(keys[last]);
    $('rangeBtn').textContent = custom ? '📆 ' + fmtShort(keys[0]) + ' – ' + fmtShort(keys[last]) + ' · ' + daysText(keys.length) : '📆 Zeitraum: 2 Wochen';
    $('rangeLabel').textContent = s.getDate() + '.' + (s.getMonth() + 1) + '. – ' + e.getDate() + '.' + (e.getMonth() + 1) + '.' + e.getFullYear() + ' 📅';
  }
  function daysText(n) { return n === 1 ? '1 Tag' : n + ' Tage'; }
  function weekLabel(a) {
    var cur = EP.toKey(EP.mondayOf(new Date())), lbl = a === cur ? 'Diese Woche' : (a === EP.toKey(EP.addDays(EP.fromKey(cur), 7)) ? 'Nächste Woche' : 'KW ' + isoWeek(EP.fromKey(a)));
    return lbl;
  }
  function isoWeek(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); var day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day); var y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - y) / 86400000 + 1) / 7);
  }
  function cell(k, tk) {
    var d = EP.fromKey(k), entry = state.plan[k], note = state.notes[k], hol = EP.holidayName(k);
    var cls = 'cell' + (d.getDay() === 0 || d.getDay() === 6 ? ' weekend' : '') + (k === tk ? ' today' : '') + (k < tk ? ' past' : '');
    var soupDay = EP.soupRule(k, state.settings) === 'soup', vegDay = EP.vegRule(k, state.settings) === 'veg';
    var changed = changedSinceShare(k);
    var name = entry ? mealName(entry.mealId) : '';
    var c = el('button', { cls: cls, 'data-key': k, 'aria-label': fmtLong(k) + ': ' + (name || 'nichts geplant') }, [
      el('div', { cls: 'd' }, [el('span', { cls: 'wd', text: WD[d.getDay()] + (soupDay ? ' 🥣' : '') + (vegDay ? ' 🥬' : '') }),
        el('span', { text: (changed ? '🔄 ' : '') + d.getDate() + '.' + (d.getMonth() + 1) + '.' })]),
      el('div', { cls: 'm' + (name ? '' : ' empty'), text: name || '–' }),
      hol ? el('div', { cls: 'hol', text: '★ ' + hol }) : null,
      note ? el('div', { cls: 'note', text: '📝 ' + note }) : null
    ]);
    return c;
  }

  // Klick auf Tag (nach Drag wird der Klick unterdrückt)
  var suppressClick = false;
  $('grid').addEventListener('click', function (ev) {
    var c = ev.target.closest('.cell'); if (!c || suppressClick) return;
    var k = c.getAttribute('data-key');
    openDay(k);
  });
  $('grid').addEventListener('contextmenu', function (ev) { if (ev.target.closest('.cell')) ev.preventDefault(); });

  // ---------- Drag & Drop: gedrückt halten, ziehen, roter Strich zeigt Einfügestelle ----------
  (function initDrag() {
    var HOLD_MS = 300;
    var src = null, keys = [], from = -1, ghost = null, line = null, timer = null, scrollTimer = null;
    var sx = 0, sy = 0, lastY = 0, dragging = false, mouse = false, gap = -1;
    function begin() {
      dragging = true;
      if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) { /* egal */ }
      src.classList.remove('pressing'); src.classList.add('dragsrc');
      ghost = el('div', { cls: 'ghost', text: mealName(state.plan[keys[from]].mealId) });
      line = el('div', { cls: 'dropline' });
      document.body.appendChild(ghost); document.body.appendChild(line);
      document.body.classList.add('dragging');
      scrollTimer = setInterval(autoScroll, 30);
      place(sx, sy);
    }
    function autoScroll() {
      var edge = 90, h = window.innerHeight;
      if (lastY < edge) window.scrollBy(0, -14);
      else if (lastY > h - edge - 70) window.scrollBy(0, 14);
    }
    function place(x, y) {
      lastY = y;
      // schwebendes Gericht deutlich über dem Finger und immer ganz im Bild, damit der Strich sichtbar bleibt
      var gw = ghost.offsetWidth, half = gw / 2 + 8;
      ghost.style.left = Math.min(Math.max(x, half), window.innerWidth - half) + 'px';
      ghost.style.top = Math.max(y - 56, ghost.offsetHeight + 8) + 'px';
      var t = document.elementFromPoint(x, y), c = t && t.closest ? t.closest('.cell') : null;
      if (!c) { if (!(t && t.closest && t.closest('#grid'))) hideLine(); return; } // im Spalt zwischen Kacheln: Strich bleibt
      var idx = keys.indexOf(c.getAttribute('data-key')), r = c.getBoundingClientRect();
      var g = y < r.top + r.height / 2 ? idx : idx + 1;
      var todayIdx = keys.indexOf(todayKey()); if (todayIdx < 0) todayIdx = keys[0] > todayKey() ? 0 : keys.length;
      if (g < todayIdx || g === from || g === from + 1) { hideLine(); return; }
      gap = g;
      // Strich oben an der Kachel (vor ihr) oder unten (nach ihr)
      var top = g === idx ? r.top - 5 : r.bottom + 1;
      line.style.left = r.left + 'px'; line.style.width = r.width + 'px'; line.style.top = top + 'px';
      line.classList.add('show');
    }
    function hideLine() { gap = -1; if (line) line.classList.remove('show'); }
    function reset() {
      clearTimeout(timer); timer = null; clearInterval(scrollTimer); scrollTimer = null;
      if (ghost) ghost.remove(); if (line) line.remove(); ghost = null; line = null;
      if (src) src.classList.remove('dragsrc', 'pressing');
      document.body.classList.remove('dragging');
      src = null; dragging = false; gap = -1; from = -1;
    }
    function start(x, y, target, isMouse) {
      var c = target.closest && target.closest('.cell'); if (!c) return;
      var k = c.getAttribute('data-key');
      if (!state.plan[k] || k < todayKey()) return; // nur gefüllte, nicht vergangene Tage
      keys = windowKeys(); from = keys.indexOf(k);
      src = c; sx = x; sy = y; mouse = isMouse;
      if (!isMouse) { c.classList.add('pressing'); timer = setTimeout(begin, HOLD_MS); }
    }
    function move(x, y, ev) {
      if (!src) return;
      if (!dragging) {
        var dist = Math.abs(x - sx) + Math.abs(y - sy);
        if (mouse && dist > 8) begin();
        else if (!mouse && dist > 10) { reset(); return; } // Finger bewegt sich vor Ablauf -> scrollen
        else return;
      }
      if (ev.cancelable) ev.preventDefault();
      place(x, y);
    }
    function end() {
      if (dragging) {
        suppressClick = true; setTimeout(function () { suppressClick = false; }, 350);
        var f = from, g = gap, ks = keys;
        reset();
        if (g >= 0) doInsert(ks, f, g);
        return;
      }
      reset();
    }
    var grid = $('grid');
    grid.addEventListener('touchstart', function (e) { if (e.touches.length === 1) start(e.touches[0].clientX, e.touches[0].clientY, e.target, false); else reset(); }, { passive: true });
    document.addEventListener('touchmove', function (e) { if (src) move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
    document.addEventListener('touchend', end);
    document.addEventListener('touchcancel', reset);
    grid.addEventListener('mousedown', function (e) { if (e.button === 0) start(e.clientX, e.clientY, e.target, true); });
    document.addEventListener('mousemove', function (e) { if (src) move(e.clientX, e.clientY, e); });
    document.addEventListener('mouseup', end);
  })();

  function doInsert(keys, from, gap) {
    var snap = snapshot(), name = mealName(state.plan[keys[from]].mealId);
    var res = EP.insertMove(state.plan, keys, from, gap);
    state.plan = res.plan;
    commit(name + ' → ' + fmtShort(keys[res.target]) + ', Rest rückt nach', snap);
  }

  // ---------- Tages-Dialog ----------
  function openDay(k) {
    var body = $('sheetBody'), entry = state.plan[k], hol = EP.holidayName(k);
    body.textContent = '';
    body.appendChild(el('h3', { text: fmtLong(k) }));
    if (hol) body.appendChild(el('div', { cls: 'badge', text: '★ ' + hol }));
    body.appendChild(el('div', { cls: 'bigmeal', text: entry ? mealName(entry.mealId) : 'Noch nichts geplant' }));
    var em = entry ? mealById(entry.mealId) : null;
    if (em && em.info) body.appendChild(el('div', { cls: 'mealinfo', text: '📖 ' + em.info }));
    if (entry) {
      var c = EP.conflicts(state.plan, entry.mealId, k);
      if (c.length) body.appendChild(el('p', { cls: 'muted', text: '⚠️ Auch geplant: ' + c.map(fmtShort).join(', ') }));
    }
    var g = el('div', { cls: 'grid2' }, [
      el('button', { cls: 'btn primary', text: '🍲 Gericht wählen', onclick: function () { openPicker(k); } }),
      el('button', { cls: 'btn', text: '🎲 Zufällig', onclick: function () { randomFor(k); } }),
      entry ? el('button', { cls: 'btn danger', text: '✕ Entfernen', onclick: function () {
        var snap = snapshot(); delete state.plan[k]; $('sheet').close(); commit('Entfernt', snap); } }) : null
    ]);
    body.appendChild(g);
    body.appendChild(el('label', { cls: 'lbl', for: 'dayNote', text: '📝 Notiz für diesen Tag' }));
    var ta = el('textarea', { id: 'dayNote', rows: '3', maxlength: '2000', placeholder: 'z. B. Gäste, Einkauf, Absprachen…' });
    ta.value = state.notes[k] || '';
    body.appendChild(ta);
    body.appendChild(el('div', { cls: 'grid2' }, [
      el('button', { cls: 'btn', text: 'Schließen', onclick: function () { $('sheet').close(); } }),
      el('button', { cls: 'btn primary', text: '💾 Notiz speichern', onclick: function () { setNote(k, ta.value); $('sheet').close(); } })
    ]));
    if (!$('sheet').open) $('sheet').showModal();
  }
  function setNote(k, text) {
    var t = String(text || '').trim().slice(0, 2000), snap = snapshot();
    if ((state.notes[k] || '') === t) return;
    if (t) state.notes[k] = t; else delete state.notes[k];
    commit(t ? 'Notiz gespeichert' : 'Notiz gelöscht', snap);
  }
  function randomFor(k) {
    var cur = state.plan[k], meals = state.meals.filter(function (m) { return !cur || m.id !== cur.mealId; });
    var res = EP.autoFill(state.plan, meals, [k], null, state.settings);
    if (!res.filled) { alertBox('Kein passendes Gericht gefunden – alle wären innerhalb von 2 Wochen doppelt. Bitte mehr Gerichte anlegen.'); return; }
    var snap = snapshot(); state.plan = res.plan; commit(fmtShort(k) + ': ' + mealName(res.plan[k].mealId), snap); openDay(k);
  }
  async function assign(k, mealId) {
    var c = EP.conflicts(state.plan, mealId, k);
    if (c.length) {
      var ok = await ask('„' + mealName(mealId) + '“ gibt es schon am ' + c.map(fmtShort).join(', ') + '.\nTrotzdem eintragen?',
        [{ label: 'Ja, trotzdem', value: true, cls: 'primary' }, { label: 'Abbrechen', value: false }]);
      if (!ok) return;
    }
    var snap = snapshot(); state.plan[k] = { mealId: mealId }; $('sheet').close();
    commit(fmtShort(k) + ': ' + mealName(mealId), snap);
  }

  // ---------- Gericht auswählen ----------
  function openPicker(k) {
    var body = $('sheetBody');
    body.textContent = '';
    body.appendChild(el('h3', { text: 'Gericht für ' + fmtShort(k) }));
    var inp = el('input', { type: 'search', placeholder: 'Suchen oder neu eingeben…', maxlength: '80', autocomplete: 'off', enterkeyhint: 'done' });
    var list = el('ul', { cls: 'list' }), scroll = el('div', { cls: 'scroll' }, [list]);
    var addBtn = el('button', { cls: 'btn primary' });
    body.appendChild(inp); body.appendChild(addBtn); body.appendChild(scroll);
    body.appendChild(el('button', { cls: 'btn', text: '← Zurück', onclick: function () { openDay(k); } }));
    var soupFirst = EP.soupRule(k, state.settings) === 'soup', vegFirst = EP.vegRule(k, state.settings) === 'veg';
    if (soupFirst) body.insertBefore(el('p', { cls: 'muted', text: '🥣 Suppen-Samstag – Suppen stehen oben' }), inp);
    if (vegFirst) body.insertBefore(el('p', { cls: 'muted', text: '🥬 Gemüse-Tag – Gemüse-Gerichte stehen oben' }), inp);
    function draw() {
      var q = inp.value.trim(), nq = EP.normalize(q);
      list.textContent = '';
      var items = state.meals.map(function (m) {
        var conf = EP.conflicts(state.plan, m.id, k), last = EP.lastEatenBefore(state.plan, m.id, k);
        return { m: m, conf: conf, last: last };
      }).filter(function (it) {
        return !nq || EP.normalize(it.m.name).indexOf(nq) >= 0 || EP.similarity(q, it.m.name) >= 0.6;
      }).sort(function (a, b) {
        if (!!a.conf.length !== !!b.conf.length) return a.conf.length ? 1 : -1;
        if (soupFirst && !!a.m.soup !== !!b.m.soup) return a.m.soup ? -1 : 1;
        if (vegFirst && isVeg(a.m) !== isVeg(b.m)) return isVeg(a.m) ? -1 : 1;
        return a.m.name.localeCompare(b.m.name, 'de');
      });
      items.forEach(function (it) {
        var sub = it.conf.length ? 'schon am ' + it.conf.map(fmtShort).join(', ') : (it.last ? 'zuletzt ' + relDays(it.last) : 'noch nie geplant');
        list.appendChild(el('li', { cls: 'pick', onclick: function () { assign(k, it.m.id); } }, [
          el('div', { cls: 'grow' }, [el('div', { cls: 'name', text: mealLabel(it.m) }),
            it.m.info ? el('div', { cls: 'sub', text: '📖 ' + it.m.info }) : null,
            el('div', { cls: 'sub' + (it.conf.length ? ' warn' : ''), text: sub })])
        ]));
      });
      if (!items.length) list.appendChild(el('li', {}, [el('div', { cls: 'sub', text: 'Nichts gefunden.' })]));
      var exact = q && state.meals.some(function (m) { return EP.normalize(m.name) === nq; });
      addBtn.style.display = q && !exact ? '' : 'none';
      addBtn.textContent = '＋ „' + q + '“ neu anlegen';
    }
    addBtn.onclick = async function () {
      var m = await addMealFlow(inp.value);
      if (m) assign(k, m.id);
    };
    inp.addEventListener('input', draw);
    draw();
  }

  // ---------- Gericht anlegen mit Ähnlichkeitsprüfung ----------
  /** Gibt das neue oder ein bestehendes (ausgewähltes) Gericht zurück, oder null. */
  async function addMealFlow(rawName, excludeId) {
    var name = String(rawName || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!name) return null;
    name = name.charAt(0).toUpperCase() + name.slice(1);
    var others = state.meals.filter(function (m) { return m.id !== excludeId; });
    var same = others.filter(function (m) { return EP.normalize(m.name) === EP.normalize(name) || EP.similarity(name, m.name) >= 0.97; });
    if (same.length) {
      var use = await ask('„' + same[0].name + '“ gibt es schon.', [
        { label: 'Vorhandenes verwenden', value: true, cls: 'primary' }, { label: 'Abbrechen', value: false }]);
      return use && !excludeId ? same[0] : null;
    }
    var sim = EP.findSimilar(name, others).slice(0, 3);
    if (sim.length) {
      var btns = sim.map(function (s, i) { return { label: '„' + s.meal.name + '“ verwenden', value: s.meal.id, cls: i === 0 ? 'primary' : '' }; });
      if (excludeId) btns = [];
      btns.push({ label: '＋ Trotzdem „' + name + '“ ' + (excludeId ? 'so nennen' : 'neu anlegen'), value: '__new', cls: excludeId ? 'primary' : '' });
      btns.push({ label: 'Abbrechen', value: null });
      var r = await ask('Ähnliche Gerichte gefunden:\n' + sim.map(function (s) { return '• ' + s.meal.name; }).join('\n') +
        '\n\nIst das dasselbe?', btns);
      if (!r) return null;
      if (r !== '__new') return mealById(r);
    }
    if (excludeId) return { name: name };
    var meal = { id: uid(), name: name, info: '', soup: EP.isSoupName(name), noAuto: false, seed: false, createdAt: Date.now() };
    state.meals.push(meal); save(); renderMeals();
    return meal;
  }

  // ---------- Gerichte-Ansicht ----------
  function renderMeals() {
    var q = $('mealSearch').value.trim(), nq = EP.normalize(q), list = $('mealList'), tk = todayKey();
    list.textContent = '';
    var items = state.meals.filter(function (m) { return !nq || EP.normalize(m.name + ' ' + (m.info || '')).indexOf(nq) >= 0 || EP.similarity(q, m.name) >= 0.6; })
      .sort(function (a, b) { return a.name.localeCompare(b.name, 'de'); });
    items.forEach(function (m) {
      var last = EP.lastEatenBefore(state.plan, m.id, EP.toKey(EP.addDays(new Date(), 1)));
      var next = Object.keys(state.plan).filter(function (k) { return k > tk && state.plan[k].mealId === m.id; }).sort()[0];
      var sub = [next ? 'geplant ' + fmtShort(next) : null, last ? 'zuletzt ' + relDays(last) : null, m.noAuto ? 'nicht bei Automatik' : null]
        .filter(Boolean).join(' · ') || 'noch nie geplant';
      list.appendChild(el('li', {}, [
        el('div', { cls: 'grow' }, [el('div', { cls: 'name', text: mealLabel(m) }),
          m.info ? el('div', { cls: 'sub', text: '📖 ' + m.info }) : null, el('div', { cls: 'sub', text: sub })]),
        el('button', { cls: 'ico', 'aria-label': 'Automatik an/aus', text: m.noAuto ? '🚫' : '🎲', onclick: function () {
          m.noAuto = !m.noAuto; save(); renderMeals(); snack(m.noAuto ? 'Wird nicht mehr automatisch gewählt' : 'Wird wieder automatisch gewählt'); } }),
        el('button', { cls: 'ico', 'aria-label': 'Bearbeiten', text: '✏️', onclick: function () { renameMeal(m); } }),
        el('button', { cls: 'ico', 'aria-label': 'Löschen', text: '🗑', onclick: function () { deleteMeal(m); } })
      ]));
    });
    $('mealCount').textContent = state.meals.length + ' Gerichte' + (q ? ' · ' + items.length + ' gefunden' : '') +
      ' · 🎲 = wird bei „Automatisch“ berücksichtigt';
  }
  $('mealSearch').addEventListener('input', renderMeals);
  async function addFromSearch() {
    var m = await addMealFlow($('mealSearch').value);
    if (m) { $('mealSearch').value = ''; renderMeals(); snack('„' + m.name + '“ gespeichert'); }
  }
  $('mealAddBtn').addEventListener('click', addFromSearch);
  $('mealSearch').addEventListener('keydown', function (e) { if (e.key === 'Enter') addFromSearch(); });

  async function renameMeal(m) {
    var body = $('sheetBody'); body.textContent = '';
    var inp = el('input', { id: 'editName', type: 'text', maxlength: '80' }); inp.value = m.name;
    var info = el('input', { id: 'editInfo', type: 'text', maxlength: '200', placeholder: 'z. B. GU Cholesterin S. 64' }); info.value = m.info || '';
    body.appendChild(el('h3', { text: 'Gericht bearbeiten' }));
    body.appendChild(el('label', { cls: 'lbl', for: 'editName', text: 'Name' })); body.appendChild(inp);
    body.appendChild(el('label', { cls: 'lbl', for: 'editInfo', text: '📖 Info (Kochbuch, Seite, Hinweis)' })); body.appendChild(info);
    var soup = !!m.soup, soupBtn = el('button', { id: 'editSoup', cls: 'btn toggle', type: 'button' });
    function drawSoup() { soupBtn.textContent = soup ? '🥣 Suppe / Eintopf: JA' : '🥣 Suppe / Eintopf: nein'; soupBtn.classList.toggle('on', soup); }
    soupBtn.addEventListener('click', function () { soup = !soup; drawSoup(); }); drawSoup();
    body.appendChild(soupBtn);
    body.appendChild(el('div', { cls: 'grid2' }, [
      el('button', { cls: 'btn', text: 'Abbrechen', onclick: function () { $('sheet').close(); } }),
      el('button', { cls: 'btn primary', text: 'Speichern', onclick: async function () {
        var newName = m.name;
        if (EP.normalize(inp.value) !== EP.normalize(m.name)) {
          var r = await addMealFlow(inp.value, m.id);
          if (!r || !r.name) return;
          newName = r.name;
        }
        var snap = snapshot(); m.name = newName; m.info = info.value.trim().slice(0, 200); m.soup = soup;
        $('sheet').close(); commit('Gespeichert', snap);
      } })
    ]));
    $('sheet').showModal(); inp.focus();
  }
  async function deleteMeal(m) {
    var tk = todayKey(), future = Object.keys(state.plan).filter(function (k) { return k >= tk && state.plan[k].mealId === m.id; });
    var ok = await ask('„' + m.name + '“ löschen?' + (future.length ? '\nEs ist noch geplant am ' + future.map(fmtShort).join(', ') + ' – diese Einträge werden entfernt.' : ''),
      [{ label: 'Löschen', value: true, cls: 'danger' }, { label: 'Abbrechen', value: false }]);
    if (!ok) return;
    var snap = snapshot();
    Object.keys(state.plan).forEach(function (k) { if (state.plan[k].mealId === m.id) delete state.plan[k]; });
    state.meals = state.meals.filter(function (x) { return x !== m; });
    commit('Gelöscht', snap);
  }

  // ---------- Planungszeitraum einstellen ----------
  function setRange(range) {
    var snap = snapshot();
    state.settings.range = range; dayOffset = 0; $('sheet').close(); window.scrollTo(0, 0);
    commit(range ? 'Zeitraum: ' + daysText(range.days) + ' ab ' + fmtShort(range.from) : 'Zeitraum: 2 Wochen ab Montag', snap);
  }
  $('rangeBtn').addEventListener('click', function () {
    var body = $('sheetBody'), win = windowKeys(), today = new Date();
    body.textContent = '';
    var from = el('input', { id: 'rangeFrom', type: 'date' }), to = el('input', { id: 'rangeTo', type: 'date' });
    var info = el('p', { cls: 'muted', id: 'rangeInfo' });
    var ok = el('button', { cls: 'btn primary', id: 'rangeOk', text: '✓ Übernehmen', onclick: function () {
      var n = count(); if (n >= 1 && n <= EP.RANGE_MAX) setRange({ from: from.value, days: n });
    } });
    function count() { return EP.isDateKey(from.value) && EP.isDateKey(to.value) ? EP.diffDays(EP.fromKey(from.value), EP.fromKey(to.value)) + 1 : NaN; }
    function check() {
      var n = count(), good = n >= 1 && n <= EP.RANGE_MAX;
      ok.disabled = !good;
      info.textContent = good ? fmtLong(from.value) + ' bis ' + fmtLong(to.value) + ' = ' + daysText(n)
        : isNaN(n) ? 'Bitte beide Daten wählen.' : n < 1 ? '⚠️ „Bis“ liegt vor „Von“.' : '⚠️ Höchstens ' + EP.RANGE_MAX + ' Tage möglich.';
    }
    function preset(text, start, days) {
      return el('button', { cls: 'btn', type: 'button', text: text, onclick: function () {
        from.value = EP.toKey(start); to.value = EP.toKey(EP.addDays(start, days - 1)); check();
      } });
    }
    from.value = win[0]; to.value = win[win.length - 1];
    from.addEventListener('input', check); to.addEventListener('input', check);
    body.appendChild(el('h3', { text: '📆 Zeitraum einstellen' }));
    body.appendChild(el('div', { cls: 'grid2' }, [
      el('label', { cls: 'lbl', for: 'rangeFrom' }, ['Von', from]), el('label', { cls: 'lbl', for: 'rangeTo' }, ['Bis', to])
    ]));
    body.appendChild(info); body.appendChild(ok);
    body.appendChild(el('p', { cls: 'lbl', text: 'Schnellauswahl' }));
    var friday = EP.addDays(today, (5 - today.getDay() + 7) % 7);
    body.appendChild(el('div', { cls: 'grid2' }, [
      preset('Fr bis übernächsten Mo (11 Tage)', friday, 11), preset('7 Tage ab heute', today, 7), preset('10 Tage ab heute', today, 10),
      el('button', { cls: 'btn', type: 'button', id: 'rangeStd', text: '↺ Standard: 2 Wochen', onclick: function () { setRange(null); } })
    ]));
    body.appendChild(el('p', { cls: 'muted', text: 'Gilt für Ansicht, „Automatisch füllen“, „Leeren“ und Teilen. Geplante Essen außerhalb bleiben erhalten. Ist der Zeitraum vorbei, rückt er von selbst wochenweise weiter.' }));
    body.appendChild(el('button', { cls: 'btn', text: 'Abbrechen', onclick: function () { $('sheet').close(); } }));
    check(); $('sheet').showModal();
  });

  // ---------- Automatisch füllen / Leeren ----------
  $('autoBtn').addEventListener('click', async function () {
    var tk = todayKey(), keys = windowKeys().filter(function (k) { return k >= tk; });
    if (!keys.length) { alertBox('Diese Tage liegen alle in der Vergangenheit.'); return; }
    var emptyKeys = keys.filter(function (k) { return !state.plan[k]; });
    var choice = await ask('Welche Tage sollen automatisch gefüllt werden?\nZeitraum: ' + fmtShort(keys[0]) + ' – ' + fmtShort(keys[keys.length - 1]) + '\n(Vergangene Tage bleiben unverändert.)', [
      { label: 'Nur leere Tage (' + emptyKeys.length + ')', value: 'empty', cls: 'primary' },
      { label: 'Alle Tage neu (' + keys.length + ')', value: 'all' },
      { label: 'Abbrechen', value: null }]);
    if (!choice) return;
    var targets = choice === 'all' ? keys : emptyKeys;
    if (!targets.length) { snack('Alle Tage sind schon gefüllt'); return; }
    var snap = snapshot(), res = EP.autoFill(state.plan, state.meals, targets, null, state.settings);
    state.plan = res.plan;
    commit(res.filled + ' Tage gefüllt', snap);
    if (res.fallback.length && !res.empty.length) alertBox('Für ' + res.fallback.map(fmtShort).join(', ') + ' war keine passende Suppe frei – dort steht ein anderes Gericht.\nTipp: Bei Gerichten unter „Gerichte“ → ✏️ „Suppe“ markieren.');
    if (res.empty.length) alertBox(res.empty.length + ' Tag(e) blieben leer: Es gibt nicht genug Gerichte, ohne dass sich innerhalb von 2 Wochen etwas wiederholt.\nBitte mehr Gerichte anlegen oder bei manchen 🚫 wieder auf 🎲 stellen.');
  });
  // ---------- Per WhatsApp teilen (mit markierten Änderungen) ----------
  function shareKeys() {
    var tk = todayKey(), keys = windowKeys(), fut = keys.filter(function (k) { return k >= tk; });
    return fut.length ? fut : keys;
  }
  function shareRows(keys) {
    return EP.shareDiff(state.lastShared, keys.map(function (k) {
      return { key: k, m: state.plan[k] ? mealName(state.plan[k].mealId) : '', n: state.notes[k] || '' };
    }));
  }
  function changedSinceShare(k) {
    var last = state.lastShared[k]; if (!last || k < todayKey()) return false;
    return last.m !== (state.plan[k] ? mealName(state.plan[k].mealId) : '') || last.n !== (state.notes[k] || '');
  }
  function dayLine(r) {
    var hol = EP.holidayName(r.key), line = fmtShort(r.key) + (hol ? ' ★ ' + hol : '') + ': ';
    if (r.changedMeal) line += '🔄 ' + (r.m || '– (gestrichen)') + (r.prev ? '  (statt ' + r.prev + ')' : '');
    else line += r.m || '–';
    if (r.n) line += '\n      📝 ' + (r.changedNote ? '🔄 ' : '') + r.n.replace(/\s*\n\s*/g, ' · ');
    else if (r.changedNote) line += '\n      📝 🔄 (Notiz entfernt)';
    return line;
  }
  function buildShareText(rows, onlyChanges) {
    var a = rows[0].key, b = rows[rows.length - 1].key, n = rows.filter(function (r) { return r.changed; }).length;
    var head = '*🍽️ Essensplan ' + fmtShort(a).slice(3) + ' – ' + fmtShort(b).slice(3) + '*';
    if (onlyChanges) {
      return '*🔄 Änderungen im Essensplan*\n\n' + rows.filter(function (r) { return r.changed; }).map(dayLine).join('\n');
    }
    var out = [head + (n ? '\n🔄 = geändert seit der letzten Nachricht (' + n + ')' : ''), ''], prevWeek = null;
    rows.forEach(function (r) {
      var wk = EP.toKey(EP.mondayOf(EP.fromKey(r.key)));
      if (prevWeek && wk !== prevWeek) out.push('');
      prevWeek = wk; out.push(dayLine(r));
    });
    return out.join('\n');
  }
  function markShared(rows) {
    var cutoff = EP.toKey(EP.addDays(new Date(), -30)), ls = {};
    Object.keys(state.lastShared).forEach(function (k) { if (k >= cutoff) ls[k] = state.lastShared[k]; });
    rows.forEach(function (r) { ls[r.key] = { m: r.m, n: r.n }; });
    state.lastShared = ls; state.lastSharedAt = Date.now(); save(); renderAll();
  }
  async function sendText(text, rows) {
    if (navigator.share) {
      try { await navigator.share({ text: text }); markShared(rows); snack('Geteilt'); }
      catch (e) { if (e && e.name !== 'AbortError') alertBox('Teilen hat nicht geklappt: ' + e.message); }
      return;
    }
    // Ersatz (z. B. am PC): WhatsApp-Link öffnen und Text kopieren
    try { if (navigator.clipboard) await navigator.clipboard.writeText(text); } catch (e) { /* egal */ }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
    markShared(rows); snack('Text auch in die Zwischenablage kopiert');
  }
  function updateShareBtn() {
    var n = shareRows(shareKeys()).filter(function (r) { return r.changed; }).length;
    $('shareBtn').textContent = n ? '📤 Per WhatsApp teilen · ' + n + ' geändert' : '📤 Per WhatsApp teilen';
    $('shareBtn').classList.toggle('primary', n > 0);
  }
  $('shareBtn').addEventListener('click', function () {
    var rows = shareRows(shareKeys()), changed = rows.filter(function (r) { return r.changed; });
    var body = $('sheetBody'); body.textContent = '';
    body.appendChild(el('h3', { text: '📤 Plan teilen' }));
    body.appendChild(el('p', { cls: 'muted', text: state.lastSharedAt
      ? 'Zuletzt geteilt: ' + new Date(state.lastSharedAt).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }) + ' · ' + (changed.length ? changed.length + ' Tag(e) seitdem geändert (🔄)' : 'seitdem nichts geändert')
      : 'Noch nie geteilt. Ab dem nächsten Mal werden Änderungen mit 🔄 markiert.' }));
    var pre = el('pre', { cls: 'sharepreview', text: buildShareText(rows, false) });
    body.appendChild(pre);
    body.appendChild(el('button', { cls: 'btn primary', text: '📤 Ganzen Plan teilen' + (changed.length ? ' (Änderungen markiert)' : ''),
      onclick: function () { $('sheet').close(); sendText(buildShareText(rows, false), rows); } }));
    if (changed.length) body.appendChild(el('button', { cls: 'btn', text: '🔄 Nur die ' + changed.length + ' Änderung(en) teilen',
      onclick: function () { $('sheet').close(); sendText(buildShareText(rows, true), rows); } }));
    body.appendChild(el('button', { cls: 'btn', text: 'Abbrechen', onclick: function () { $('sheet').close(); } }));
    $('sheet').showModal();
  });

  $('clearBtn').addEventListener('click', async function () {
    var tk = todayKey(), keys = windowKeys().filter(function (k) { return k >= tk && state.plan[k]; });
    if (!keys.length) { snack('Nichts zu leeren'); return; }
    var ok = await ask(keys.length + ' geplante Tage (ab heute) leeren?\nNotizen bleiben erhalten.', [
      { label: 'Leeren', value: true, cls: 'danger' }, { label: 'Abbrechen', value: false }]);
    if (!ok) return;
    var snap = snapshot(); keys.forEach(function (k) { delete state.plan[k]; }); commit('Geleert', snap);
  });

  // ---------- Termine ----------
  function renderNotes() {
    var tk = todayKey(), list = $('noteList');
    list.textContent = '';
    var keys = Object.keys(state.notes).filter(function (k) { return showPast || k >= tk; }).sort();
    if (!keys.length) list.appendChild(el('li', {}, [el('div', { cls: 'sub', text: 'Keine Notizen.' })]));
    keys.forEach(function (k) {
      var hol = EP.holidayName(k), meal = state.plan[k] ? mealName(state.plan[k].mealId) : '';
      list.appendChild(el('li', { cls: 'pick', onclick: function () { $('noteDate').value = k; $('noteText').value = state.notes[k]; $('noteText').focus(); } }, [
        el('div', { cls: 'grow' }, [
          el('div', { cls: 'sub', text: fmtLong(k) + ' · ' + relDays(k) + (hol ? ' · ★ ' + hol : '') }),
          el('div', { cls: 'name', text: state.notes[k] }),
          meal ? el('div', { cls: 'sub', text: '🍲 ' + meal }) : null
        ]),
        el('button', { cls: 'ico', 'aria-label': 'Löschen', text: '🗑', onclick: async function (e) {
          e.stopPropagation();
          var ok = await ask('Notiz vom ' + fmtShort(k) + ' löschen?', [{ label: 'Löschen', value: true, cls: 'danger' }, { label: 'Abbrechen', value: false }]);
          if (ok) setNote(k, '');
        } })
      ]));
    });
    $('showPastNotes').textContent = showPast ? 'Vergangene ausblenden' : 'Vergangene anzeigen';
  }
  $('noteSave').addEventListener('click', function () {
    var k = $('noteDate').value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) { alertBox('Bitte ein Datum wählen.'); return; }
    if (!$('noteText').value.trim()) { alertBox('Bitte einen Text eingeben.'); return; }
    setNote(k, $('noteText').value); $('noteText').value = '';
  });
  $('showPastNotes').addEventListener('click', function () { showPast = !showPast; renderNotes(); });

  // ---------- Sicherung ----------
  var MON_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
  (function initSettings() {
    ['soupFrom', 'soupTo'].forEach(function (id) {
      MON_SHORT.forEach(function (n, i) { var o = el('option', { value: String(i + 1), text: n }); $(id).appendChild(o); });
      $(id).addEventListener('change', function () { state.settings[id] = +this.value; save(); renderAll(); snack('Gespeichert'); });
    });
    $('soupToggle').addEventListener('click', function () { state.settings.soupSat = !state.settings.soupSat; save(); renderAll(); });
  })();
  (function initVegSettings() {
    $('vegToggle').addEventListener('click', function () { state.settings.vegOn = !state.settings.vegOn; save(); renderAll(); });
    ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].forEach(function (n, i) {
      var wd = (i + 1) % 7;
      $('vegDays').appendChild(el('button', { cls: 'daychip', 'data-wd': String(wd), type: 'button', text: n, onclick: function () {
        var d = state.settings.vegDays, j = d.indexOf(wd);
        if (j >= 0) d.splice(j, 1); else d.push(wd);
        save(); renderAll();
      } }));
    });
    function addWord() {
      var w = $('vegWordInput').value.replace(/\s+/g, ' ').trim().slice(0, 30);
      if (!w) return;
      var words = state.settings.vegWords;
      if (words.some(function (x) { return EP.normalize(x) === EP.normalize(w); })) { snack('„' + w + '“ steht schon in der Liste'); return; }
      if (words.length >= 40) { alertBox('Maximal 40 Einträge.'); return; }
      words.push(w); $('vegWordInput').value = ''; save(); renderAll(); snack('„' + w + '“ hinzugefügt');
    }
    $('vegWordAdd').addEventListener('click', addWord);
    $('vegWordInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') addWord(); });
  })();
  function renderVegSettings() {
    var st = state.settings;
    $('vegToggle').textContent = st.vegOn ? '🥬 Gemüse-Tage: AN' : '🥬 Gemüse-Tage: aus';
    $('vegToggle').classList.toggle('on', st.vegOn);
    $('vegBody').style.display = st.vegOn ? '' : 'none';
    document.querySelectorAll('#vegDays .daychip').forEach(function (b) { b.classList.toggle('on', st.vegDays.indexOf(+b.getAttribute('data-wd')) >= 0); });
    var box = $('vegWords'); box.textContent = '';
    st.vegWords.forEach(function (w, i) {
      box.appendChild(el('button', { cls: 'chip', type: 'button', 'aria-label': w + ' entfernen', text: w + '  ✕', onclick: async function () {
        var ok = await ask('„' + w + '“ aus der Gemüse-Liste entfernen?', [{ label: 'Entfernen', value: true, cls: 'danger' }, { label: 'Abbrechen', value: false }]);
        if (ok) { st.vegWords.splice(i, 1); save(); renderAll(); }
      } }));
    });
    var veg = state.meals.filter(function (m) { return !m.noAuto && EP.isVegMeal(m, st.vegWords); });
    $('vegCount').textContent = veg.length + ' passende Gerichte: ' + (veg.map(function (m) { return m.name; }).join(', ') || '–');
  }
  function renderSettings() {
    renderVegSettings();
    var st = state.settings;
    $('soupToggle').textContent = st.soupSat ? '🥣 Suppen-Samstage: AN' : '🥣 Suppen-Samstage: aus';
    $('soupToggle').classList.toggle('on', st.soupSat);
    $('soupFrom').value = String(st.soupFrom); $('soupTo').value = String(st.soupTo);
    $('soupMonths').style.display = st.soupSat ? '' : 'none';
    $('soupCount').textContent = state.meals.filter(function (m) { return m.soup && !m.noAuto; }).length + ' Suppen in der Automatik';
  }
  function renderMore() {
    renderSettings();
    var used = Object.keys(state.plan).length;
    $('stats').textContent = state.meals.length + ' Gerichte · ' + used + ' geplante Tage (inkl. Verlauf) · ' + Object.keys(state.notes).length + ' Notizen';
    $('backupEvery').value = String(state.settings.backupEvery);
    $('lastBackup').textContent = state.lastBackup ? 'Letzte Sicherung: ' + new Date(state.lastBackup).toLocaleString('de-DE') : 'Noch keine Sicherung gespeichert – empfohlen!';
    $('removeSeeds').style.display = state.meals.some(function (m) { return m.seed; }) ? '' : 'none';
  }
  function doExport() {
    var data = JSON.stringify({ app: 'essensplan', exportedAt: new Date().toISOString(), version: 1, seedVersion: state.seedVersion,
      settings: state.settings, meals: state.meals, plan: state.plan, notes: state.notes }, null, 1);
    var blob = new Blob([data], { type: 'application/json' }), a = el('a', { download: 'essensplan-sicherung-' + todayKey() + '.json' });
    a.href = URL.createObjectURL(blob); document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    state.lastBackup = Date.now(); state.settings.snoozeUntil = 0; save(); renderMore();
    snack('Sicherung im Ordner „Downloads“ gespeichert');
  }
  $('exportBtn').addEventListener('click', doExport);

  // ---------- Sicherungs-Erinnerung (erscheint beim Öffnen der App, wenn fällig) ----------
  $('backupEvery').addEventListener('change', function () {
    state.settings.backupEvery = +this.value; state.settings.remindBase = Date.now(); state.settings.snoozeUntil = 0;
    save(); renderMore(); snack(+this.value ? 'Erinnerung eingestellt' : 'Erinnerung ausgeschaltet');
  });
  var reminderOpen = false;
  async function checkBackupReminder() {
    if (reminderOpen || document.hidden || $('confirm').open || $('sheet').open) return;
    if (!EP.backupDue(state.settings, state.lastBackup, Date.now())) return;
    reminderOpen = true;
    var last = state.lastBackup ? 'Letzte Sicherung: vor ' + Math.floor((Date.now() - state.lastBackup) / 86400000) + ' Tagen.' : 'Es wurde noch keine Sicherung gespeichert.';
    var r = await ask('💾 Zeit für eine Sicherung!\n' + last + '\n\nDie Datei landet im Ordner „Downloads“. Am besten zusätzlich weiterschicken (z. B. per WhatsApp).',
      [{ label: '⬇️ Jetzt sichern', value: 'now', cls: 'primary' }, { label: 'Morgen erinnern', value: 'later' }]);
    reminderOpen = false;
    if (r === 'now') doExport();
    else { state.settings.snoozeUntil = Date.now() + 86400000; save(); }
  }
  $('importBtn').addEventListener('click', function () { $('importFile').value = ''; $('importFile').click(); });
  $('importFile').addEventListener('change', async function () {
    var f = this.files[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { alertBox('Datei ist zu groß.'); return; }
    try {
      var s = EP.sanitizeState(JSON.parse(await f.text()));
      var ok = await ask('Sicherung laden?\n' + s.meals.length + ' Gerichte, ' + Object.keys(s.plan).length + ' Tage, ' + Object.keys(s.notes).length + ' Notizen.\n\nDie aktuellen Daten werden ersetzt.',
        [{ label: 'Laden', value: true, cls: 'primary' }, { label: 'Abbrechen', value: false }]);
      if (!ok) return;
      var snap = snapshot(); s.lastBackup = state.lastBackup; state = s; commit('Sicherung geladen', snap);
    } catch (e) { alertBox('Die Datei konnte nicht gelesen werden: ' + e.message); }
  });
  $('removeSeeds').addEventListener('click', async function () {
    var usedIds = {}; Object.keys(state.plan).forEach(function (k) { usedIds[state.plan[k].mealId] = 1; });
    var rm = state.meals.filter(function (m) { return m.seed && !usedIds[m.id]; });
    if (!rm.length) { alertBox('Alle Beispielgerichte werden im Plan verwendet und bleiben daher erhalten.'); return; }
    var ok = await ask(rm.length + ' Beispielgerichte entfernen, die noch nie geplant wurden?', [{ label: 'Entfernen', value: true, cls: 'danger' }, { label: 'Abbrechen', value: false }]);
    if (!ok) return;
    var snap = snapshot(); state.meals = state.meals.filter(function (m) { return rm.indexOf(m) < 0; });
    state.meals.forEach(function (m) { m.seed = false; }); commit(rm.length + ' entfernt', snap);
  });
  $('resetAll').addEventListener('click', async function () {
    var ok = await ask('Wirklich ALLES löschen?\nGerichte, Plan und Notizen sind danach weg (außer du hast eine Sicherung).', [
      { label: 'Ja, alles löschen', value: true, cls: 'danger' }, { label: 'Abbrechen', value: false }]);
    if (!ok) return;
    var snap = snapshot(); state = { version: 1, meals: [], plan: {}, notes: {}, lastBackup: null, seedVersion: SEED_VERSION, settings: state.settings, lastShared: {}, lastSharedAt: 0 }; commit('Alles gelöscht', snap);
  });

  // ---------- Navigation ----------
  function showView(v) {
    document.querySelectorAll('.view').forEach(function (s) { s.classList.toggle('active', s.id === 'view-' + v); });
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-view') === v); });
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('.tab').forEach(function (t) { t.addEventListener('click', function () { showView(t.getAttribute('data-view')); }); });
  $('prevWeek').addEventListener('click', function () { dayOffset -= 7; renderGrid(); updateShareBtn(); });
  $('nextWeek').addEventListener('click', function () { dayOffset += 7; renderGrid(); updateShareBtn(); });
  $('todayBtn').addEventListener('click', function () { openCalendar(); });

  // ---------- Jahreskalender (Tippen auf die Überschrift) ----------
  var calYear = new Date().getFullYear();
  function jumpTo(k) {
    // Wochenweise springen; bei eigenem Zeitraum möglichst den eingestellten zeigen, sonst notfalls direkt am Tag beginnen
    var r = EP.currentRange(state.settings.range, new Date()), n = EP.diffDays(EP.fromKey(r.from), EP.fromKey(k)), off = Math.floor(n / 7) * 7;
    dayOffset = state.settings.range && n >= 0 && n < r.days ? 0 : (n - off < r.days ? off : n);
    if ($('cal').open) $('cal').close();
    showView('plan'); renderGrid(); updateShareBtn();
    var c = document.querySelector('.cell[data-key="' + k + '"]');
    if (c) { c.classList.add('flash'); c.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(function () { c.classList.remove('flash'); }, 1800); }
  }
  function openCalendar() {
    calYear = EP.fromKey(windowKeys()[0]).getFullYear();
    renderCalendar(); $('cal').showModal();
    var m = document.querySelector('#calMonths .month[data-m="' + (EP.fromKey(windowKeys()[0]).getMonth()) + '"]');
    if (m && calYear === EP.fromKey(windowKeys()[0]).getFullYear()) $('calMonths').scrollTop = m.offsetTop - $('calMonths').offsetTop - 4;
    else $('calMonths').scrollTop = 0;
  }
  function renderCalendar() {
    $('calYear').textContent = String(calYear);
    var tk = todayKey(), win = windowKeys(), box = $('calMonths');
    // Schnellsprünge: Heute + die nächsten Feiertage
    var chips = $('calChips'); chips.textContent = '';
    chips.appendChild(el('button', { cls: 'chip primary', text: '📍 Heute', onclick: function () { jumpTo(tk); } }));
    var d = new Date(), n = 0;
    for (var i = 1; i <= 366 && n < 4; i++) {
      var k = EP.toKey(EP.addDays(d, i)), h = EP.holidayName(k);
      if (h) { n++; (function (k, h) { chips.appendChild(el('button', { cls: 'chip', text: h + ' ' + fmtShort(k).slice(3), onclick: function () { jumpTo(k); } })); })(k, h); }
    }
    box.textContent = '';
    for (var m = 0; m < 12; m++) {
      var first = new Date(calYear, m, 1), days = new Date(calYear, m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
      var g = el('div', { cls: 'mgrid' });
      ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].forEach(function (w) { g.appendChild(el('div', { cls: 'wh', text: w })); });
      for (var b = 0; b < lead; b++) g.appendChild(el('div'));
      for (var day = 1; day <= days; day++) {
        var dt = new Date(calYear, m, day), k2 = EP.toKey(dt), hol = EP.holidayName(k2), note = state.notes[k2], meal = state.plan[k2];
        var cls = 'cd' + (k2 === tk ? ' today' : '') + (k2 < tk ? ' past' : '') + (dt.getDay() === 0 || dt.getDay() === 6 ? ' we' : '') +
          (hol ? ' hol' : '') + (win.indexOf(k2) >= 0 ? ' inwin' : '');
        var label = fmtLong(k2) + (hol ? ', ' + hol : '') + (note ? ', Notiz: ' + note : '') + (meal ? ', ' + mealName(meal.mealId) : '');
        (function (k2) {
          g.appendChild(el('button', { cls: cls, 'aria-label': label, title: label, onclick: function () { jumpTo(k2); } }, [
            el('span', { text: String(day) }),
            el('span', { cls: 'dots' }, [meal ? el('i', { cls: 'dm' }) : null, note ? el('i', { cls: 'dn' }) : null])
          ]));
        })(k2);
      }
      box.appendChild(el('div', { cls: 'month', 'data-m': String(m) }, [el('h4', { text: MON[m] + ' ' + calYear }), g]));
    }
  }
  $('calPrev').addEventListener('click', function () { calYear--; renderCalendar(); $('calMonths').scrollTop = 0; });
  $('calNext').addEventListener('click', function () { calYear++; renderCalendar(); $('calMonths').scrollTop = 0; });
  $('calClose').addEventListener('click', function () { $('cal').close(); });
  // Tippen auf den Hintergrund schließt den Tagesdialog
  $('sheet').addEventListener('click', function (e) { if (e.target === this) this.close(); });

  function renderAll() { renderGrid(); renderMeals(); renderNotes(); renderMore(); updateShareBtn(); }

  // Tageswechsel (App bleibt im Hintergrund offen)
  var lastDay = todayKey();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    if (todayKey() !== lastDay) { lastDay = todayKey(); renderAll(); }
    setTimeout(checkBackupReminder, 800);
  });

  // Dauerhaften Speicher anfordern, damit Android die Daten nicht automatisch löscht
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().then(function (p) {
      $('persistInfo').textContent = p ? '✅ Speicher ist als dauerhaft markiert.' : 'ℹ️ Speicher nicht dauerhaft markiert – regelmäßig sichern.';
    }).catch(function () {});
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(function (e) { console.warn('SW', e); });
  }

  $('noteDate').value = todayKey();
  save(); renderAll();
  setTimeout(checkBackupReminder, 1200);
  window.__ep = { get state() { return state; } }; // für Tests
})();
