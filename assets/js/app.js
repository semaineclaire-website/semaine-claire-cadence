/* ==========================================================================
   SEMAINE CLAIRE — Application web hebdomadaire (/app)
   Compatible à 100 % avec le stockage local original ("semaineclaire.v1"),
   enrichie avec validation JSON stricte, migration transparente, Pomodoro
   précis sans dérive, annulation d'effacement et accessibilité complète.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "semaineclaire.v1";
  var JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  var LETTRES = ["L", "M", "M", "J", "V", "S", "D"];
  var CRENEAUX_LABELS = ["Matin", "Après-midi", "Soir"];
  var MOIS = [
    "janv.", "févr.", "mars", "avr.", "mai", "juin",
    "juil.", "août", "sept.", "oct.", "nov.", "déc."
  ];
  var WEEK_KEY_RE = /^\d{4}-\d{2}$/;

  var CHECK_SVG =
    '<svg viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8.6l3.6 3.6L13.5 4.6"/></svg>';

  /* ---------- Utilitaires de dates ISO 8601 ---------- */
  function mondayOf(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var day = (x.getDay() + 6) % 7; // 0 = lundi, 6 = dimanche
    x.setDate(x.getDate() - day);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  function isoWeek(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = (t.getUTCDay() + 6) % 7;
    t.setUTCDate(t.getUTCDate() - day + 3);
    var first = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
    var fday = (first.getUTCDay() + 6) % 7;
    first.setUTCDate(first.getUTCDate() - fday + 3);
    return 1 + Math.round((t - first) / 604800000);
  }

  function isoWeekYear(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = (t.getUTCDay() + 6) % 7;
    t.setUTCDate(t.getUTCDate() - day + 3);
    return t.getUTCFullYear();
  }

  function keyOf(monday) {
    return isoWeekYear(monday) + "-" + String(isoWeek(monday)).padStart(2, "0");
  }

  function legacyKeyOf(monday) {
    return monday.getFullYear() + "-" + String(isoWeek(monday)).padStart(2, "0");
  }

  function fmtRange(monday) {
    var end = new Date(monday);
    end.setDate(end.getDate() + 6);
    var sameYear = monday.getFullYear() === end.getFullYear();
    var startStr =
      monday.getDate() +
      " " +
      MOIS[monday.getMonth()] +
      (sameYear ? "" : " " + monday.getFullYear());
    var endStr = end.getDate() + " " + MOIS[end.getMonth()] + " " + end.getFullYear();
    return startStr + " – " + endStr;
  }

  function isSameDate(a, b) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  /* ---------- Vérification honnête du stockage local & Migration ---------- */
  var memoryFallback = {};
  var storageAvailable = (function () {
    try {
      var probe = "__sc_probe__";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      return true;
    } catch (e) {
      return false;
    }
  })();

  function sanitizeString(v, maxLen) {
    if (typeof v !== "string") return "";
    return v.slice(0, maxLen || 1000);
  }

  function normalizeWeekData(raw) {
    var src = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    var out = {};

    out.objectif = sanitizeString(src.objectif, 300);
    out.pourquoi = sanitizeString(src.pourquoi, 300);
    out.energie =
      typeof src.energie === "number" && src.energie >= 0 && src.energie <= 5
        ? Math.round(src.energie)
        : 0;
    out.sommeil = sanitizeString(src.sommeil, 40);
    out.stress =
      typeof src.stress === "number" && src.stress >= 0 && src.stress <= 5
        ? Math.round(src.stress)
        : 0;
    out.pese = sanitizeString(src.pese, 300);
    out.intention = sanitizeString(src.intention, 300);
    out.changement = sanitizeString(src.changement, 300);
    out.preuve = sanitizeString(src.preuve, 300);
    out.braindump = sanitizeString(src.braindump, 4000);
    out.abandon = sanitizeString(src.abandon, 400);
    out.cycles =
      typeof src.cycles === "number" && src.cycles >= 0 && isFinite(src.cycles)
        ? Math.floor(src.cycles)
        : 0;

    /* Créneaux quotidiens ("0-0" .. "6-2") */
    out.slots = {};
    if (src.slots && typeof src.slots === "object" && !Array.isArray(src.slots)) {
      for (var d = 0; d < 7; d++) {
        for (var c = 0; c < 3; c++) {
          var sk = d + "-" + c;
          if (typeof src.slots[sk] === "string" && src.slots[sk]) {
            out.slots[sk] = sanitizeString(src.slots[sk], 240);
          }
        }
      }
    }

    /* Jours cochés ("0" .. "6") */
    out.done = {};
    if (src.done && typeof src.done === "object" && !Array.isArray(src.done)) {
      for (var di = 0; di < 7; di++) {
        if (src.done[di]) out.done[di] = true;
      }
    }

    /* 3 Priorités maximum */
    out.prios = [{}, {}, {}];
    if (Array.isArray(src.prios)) {
      for (var pi = 0; pi < 3; pi++) {
        var item = src.prios[pi];
        if (item && typeof item === "object") {
          out.prios[pi] = {
            t: sanitizeString(item.t, 240),
            m: sanitizeString(item.m, 240),
            done: Boolean(item.done)
          };
        }
      }
    }

    /* Listes de lignes (Parking à distractions, Ce qui a marché, Ce qui a bloqué) */
    function normList(arr, maxItems) {
      if (!Array.isArray(arr)) return [];
      return arr.slice(0, maxItems).map(function (s) {
        return sanitizeString(s, 260);
      });
    }

    out.dist = normList(src.dist, 12);
    out.marche = normList(src.marche, 6);
    out.bloque = normList(src.bloque, 6);

    return out;
  }

  function loadAll() {
    if (!storageAvailable) return memoryFallback;
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
      /* Support de migration transparente si format enveloppé { weeks: {...} } */
      var map = parsed.weeks && typeof parsed.weeks === "object" ? parsed.weeks : parsed;
      var cleaned = {};
      Object.keys(map).forEach(function (k) {
        if (WEEK_KEY_RE.test(k)) {
          cleaned[k] = normalizeWeekData(map[k]);
        }
      });
      return cleaned;
    } catch (e) {
      return {};
    }
  }

  function saveAll(allObj) {
    if (!storageAvailable) {
      memoryFallback = allObj;
      updateSaveBadge("Stockage navigateur bloqué · exportez en JSON", true);
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(allObj));
      flashSaved();
    } catch (e) {
      updateSaveBadge("Espace local saturé · exportez vos données", true);
    }
  }

  /* ---------- État courant ---------- */
  var today = new Date();
  var currentMonday = mondayOf(today);
  var undoSnapshot = null;
  var undoTimer = null;

  function getWeekData() {
    var all = loadAll();
    var k = keyOf(currentMonday);
    var lk = legacyKeyOf(currentMonday);
    if (!all[k] && all[lk]) {
      all[k] = all[lk];
    }
    if (!all[k]) {
      all[k] = normalizeWeekData({});
    }
    return all[k];
  }

  function saveWeekData(weekData) {
    var all = loadAll();
    all[keyOf(currentMonday)] = normalizeWeekData(weekData);
    saveAll(all);
  }

  /* ---------- Éléments DOM ---------- */
  var elTitle = document.getElementById("app-htitle");
  var elSub = document.getElementById("app-hsub");
  var elWeekNum = document.getElementById("week-num");
  var elWeekRange = document.getElementById("week-range");
  var btnPrev = document.getElementById("week-prev");
  var btnNext = document.getElementById("week-next");
  var btnToday = document.getElementById("week-today");

  var elProgressFill = document.getElementById("week-progress-fill");
  var elProgressText = document.getElementById("week-progress-text");
  var elSavePill = document.getElementById("save-pill");

  var inpObjectif = document.getElementById("objectif");
  var inpPourquoi = document.getElementById("pourquoi");
  var boxEnergie = document.getElementById("energie");
  var selSommeil = document.getElementById("sommeil");
  var boxStress = document.getElementById("stress");
  var inpPese = document.getElementById("pese");

  var boxPrios = document.getElementById("prios");
  var boxWeek = document.getElementById("week-grid");

  var inpIntention = document.getElementById("intention");
  var boxDist = document.getElementById("distractions");
  var btnAddDist = document.getElementById("add-distraction");
  var btnClearDist = document.getElementById("clear-distractions");

  var boxMarche = document.getElementById("marche");
  var boxBloque = document.getElementById("bloque");
  var inpChangement = document.getElementById("changement");
  var inpPreuve = document.getElementById("preuve");

  /* Tiroir Brain dump 8 min */
  var btnToggleDump = document.getElementById("toggle-braindump");
  var drawerDump = document.getElementById("braindump-drawer");
  var btnCloseDump = document.getElementById("close-braindump");
  var inpBraindump = document.getElementById("braindump-text");
  var inpAbandon = document.getElementById("abandon-text");
  var btnDumpTimer = document.getElementById("dump-timer-btn");
  var btnDumpReset = document.getElementById("dump-timer-reset");
  var elDumpClock = document.getElementById("dump-clock");

  /* Outils & Modale d'effacement */
  var btnPrint = document.getElementById("btn-print");
  var btnExport = document.getElementById("btn-export");
  var btnImport = document.getElementById("btn-import");
  var inpFile = document.getElementById("file-import");
  var btnClearWeek = document.getElementById("btn-clear-week");

  var clearModal = document.getElementById("confirm-clear-modal");
  var btnConfirmClear = document.getElementById("confirm-clear-yes");
  var btnCancelClear = document.getElementById("confirm-clear-no");
  var toastEl = document.getElementById("app-toast");
  var toastText = document.getElementById("app-toast-text");
  var toastUndoBtn = document.getElementById("app-toast-undo");

  if (!boxWeek) return; // Sécurité si script chargé hors /app

  /* ---------- Retours visuels (Badge & Toast) ---------- */
  var saveFlashTimer = null;
  function updateSaveBadge(text, isWarn) {
    if (!elSavePill) return;
    elSavePill.textContent = text;
    elSavePill.classList.toggle("pill--warm", Boolean(isWarn));
    elSavePill.classList.toggle("pill--mint", !isWarn);
  }

  function flashSaved() {
    updateSaveBadge("Enregistré ✓", false);
    clearTimeout(saveFlashTimer);
    saveFlashTimer = setTimeout(function () {
      var weekCount = Object.keys(loadAll()).length;
      var suffix = weekCount > 1 ? " · " + weekCount + " semaines en mémoire" : "";
      updateSaveBadge("Enregistré localement" + suffix, false);
    }, 1300);
  }

  var toastTimer = null;
  function showToast(msg, options) {
    if (!toastEl || !toastText) return;
    var opts = options || {};
    toastText.textContent = msg;
    toastEl.classList.toggle("toast-banner--error", Boolean(opts.error));
    if (toastUndoBtn) {
      toastUndoBtn.hidden = !opts.onUndo;
      toastUndoBtn.onclick = opts.onUndo || null;
    }
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, opts.duration || 4500);
  }

  /* ---------- Helpers DOM ---------- */
  function createEl(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "class") node.className = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c) node.appendChild(c);
    });
    return node;
  }

  /* ---------- Construction : Échelles Énergie & Stress ---------- */
  function renderScale(container, fieldKey, d, labelPrefix) {
    container.innerHTML = "";
    for (var v = 1; v <= 5; v++) {
      (function (val) {
        var isOn = (d[fieldKey] || 0) === val;
        var btn = createEl("button", {
          type: "button",
          class: "scale-btn" + (isOn ? " is-on" : ""),
          text: String(val),
          "aria-label": labelPrefix + " niveau " + val + " sur 5",
          "aria-pressed": isOn ? "true" : "false"
        });
        btn.addEventListener("click", function () {
          var fresh = getWeekData();
          fresh[fieldKey] = fresh[fieldKey] === val ? 0 : val;
          saveWeekData(fresh);
          renderScale(container, fieldKey, fresh, labelPrefix);
        });
        container.appendChild(btn);
      })(v);
    }
  }

  /* ---------- Construction : 3 Priorités ---------- */
  function renderPriorities(d) {
    boxPrios.innerHTML = "";
    for (var i = 0; i < 3; i++) {
      (function (idx) {
        var p = d.prios[idx] || { t: "", m: "", done: false };
        var card = createEl("div", {
          class: "prio-card" + (p.done ? " is-done" : "")
        });

        var top = createEl("div", { class: "prio-top" });
        top.appendChild(
          createEl("span", { class: "prio-num", text: "Priorité " + (idx + 1) })
        );

        var checkBtn = createEl("button", {
          type: "button",
          class: "check-btn" + (p.done ? " is-on" : ""),
          "aria-label": "Marquer la priorité " + (idx + 1) + " comme terminée",
          "aria-pressed": p.done ? "true" : "false",
          title: "Priorité terminée",
          html: CHECK_SVG
        });
        checkBtn.addEventListener("click", function () {
          var fresh = getWeekData();
          fresh.prios[idx].done = !fresh.prios[idx].done;
          saveWeekData(fresh);
          card.classList.toggle("is-done", fresh.prios[idx].done);
          checkBtn.classList.toggle("is-on", fresh.prios[idx].done);
          checkBtn.setAttribute("aria-pressed", fresh.prios[idx].done ? "true" : "false");
          updateProgressUI();
        });
        top.appendChild(checkBtn);
        card.appendChild(top);

        var mainInput = createEl("input", {
          type: "text",
          class: "app-input",
          placeholder: "La tâche qui compte vraiment cette semaine",
          "aria-label": "Description de la priorité " + (idx + 1)
        });
        mainInput.value = p.t || "";
        mainInput.addEventListener("input", function () {
          var fresh = getWeekData();
          fresh.prios[idx].t = mainInput.value;
          saveWeekData(fresh);
          updateProgressUI();
        });
        card.appendChild(mainInput);

        var microWrap = createEl("div", { class: "prio-micro" });
        var microId = "prio-micro-" + idx;
        microWrap.appendChild(
          createEl("label", {
            for: microId,
            text: "Première micro-étape (2 min)"
          })
        );
        var microInput = createEl("input", {
          type: "text",
          id: microId,
          placeholder: "ex. ouvrir le document et écrire le titre"
        });
        microInput.value = p.m || "";
        microInput.addEventListener("input", function () {
          var fresh = getWeekData();
          fresh.prios[idx].m = microInput.value;
          saveWeekData(fresh);
        });
        microWrap.appendChild(microInput);
        card.appendChild(microWrap);

        boxPrios.appendChild(card);
      })(i);
    }
  }

  /* ---------- Construction : Grille des 7 jours ---------- */
  function renderWeekGrid(d) {
    boxWeek.innerHTML = "";

    var head = createEl("div", { class: "week-head" });
    head.appendChild(createEl("div", { text: "Jour" }));
    CRENEAUX_LABELS.forEach(function (lbl) {
      head.appendChild(createEl("div", { text: lbl }));
    });
    head.appendChild(createEl("div", { text: "Fait" }));
    boxWeek.appendChild(head);

    var now = new Date();

    for (var i = 0; i < 7; i++) {
      (function (dayIdx) {
        var dayDate = new Date(currentMonday);
        dayDate.setDate(dayDate.getDate() + dayIdx);
        var isToday = isSameDate(dayDate, now);
        var isDone = Boolean(d.done[dayIdx]);

        var rowClasses = ["week-row"];
        if (dayIdx >= 5) rowClasses.push("week-row--weekend");
        if (isToday) rowClasses.push("week-row--today");
        if (isDone) rowClasses.push("week-row--done");

        var row = createEl("div", { class: rowClasses.join(" ") });

        /* Colonne Jour */
        var dayCell = createEl("div", { class: "day-cell" });
        dayCell.appendChild(
          createEl("div", { class: "day-letter", text: LETTRES[dayIdx] })
        );
        var titleWrap = createEl("div", { class: "day-title" });
        titleWrap.appendChild(document.createTextNode(JOURS[dayIdx]));
        if (isToday) {
          titleWrap.appendChild(
            createEl("span", { class: "today-tag", text: "· Aujourd'hui" })
          );
        }
        var subText =
          dayDate.getDate() +
          " " +
          MOIS[dayDate.getMonth()] +
          (dayIdx >= 5 ? " · libre" : "");
        titleWrap.appendChild(createEl("span", { class: "day-sub", text: subText }));
        dayCell.appendChild(titleWrap);
        row.appendChild(dayCell);

        /* 3 Créneaux : Matin, Après-midi, Soir */
        for (var c = 0; c < 3; c++) {
          (function (slotIdx) {
            var slotKey = dayIdx + "-" + slotIdx;
            var slotWrap = createEl("div", { class: "slot-field" });
            var inputId = "slot-" + slotKey;
            slotWrap.appendChild(
              createEl("label", {
                for: inputId,
                text: CRENEAUX_LABELS[slotIdx]
              })
            );
            var inp = createEl("input", {
              type: "text",
              id: inputId,
              class: "app-input",
              placeholder: slotIdx === 0 && dayIdx < 5 ? "" : "",
              "aria-label": JOURS[dayIdx] + " — " + CRENEAUX_LABELS[slotIdx]
            });
            inp.value = d.slots[slotKey] || "";
            inp.addEventListener("input", function () {
              var fresh = getWeekData();
              fresh.slots[slotKey] = inp.value;
              saveWeekData(fresh);
            });
            slotWrap.appendChild(inp);
            row.appendChild(slotWrap);
          })(c);
        }

        /* Case journée terminée */
        var doneCell = createEl("div", { class: "done-cell" });
        var ck = createEl("button", {
          type: "button",
          class: "check-btn" + (isDone ? " is-on" : ""),
          "aria-label": "Journée de " + JOURS[dayIdx] + " terminée",
          "aria-pressed": isDone ? "true" : "false",
          html: CHECK_SVG
        });
        ck.addEventListener("click", function () {
          var fresh = getWeekData();
          var nextState = !fresh.done[dayIdx];
          if (nextState) fresh.done[dayIdx] = true;
          else delete fresh.done[dayIdx];
          saveWeekData(fresh);
          ck.classList.toggle("is-on", nextState);
          ck.setAttribute("aria-pressed", nextState ? "true" : "false");
          row.classList.toggle("week-row--done", nextState);
          updateProgressUI();
        });
        doneCell.appendChild(ck);
        row.appendChild(doneCell);

        boxWeek.appendChild(row);
      })(i);
    }
  }

  /* ---------- Construction : Listes de lignes (Parking & Bilan) ---------- */
  function renderLines(container, listKey, minCount, placeholderText, numbered) {
    container.innerHTML = "";
    var d = getWeekData();
    var arr = d[listKey] || [];
    var count = Math.max(minCount, arr.length);

    for (var i = 0; i < count; i++) {
      (function (idx) {
        var row = createEl("div", { class: "line-row" });
        if (numbered) {
          row.appendChild(
            createEl("span", {
              class: "line-num",
              text: String(idx + 1).padStart(2, "0")
            })
          );
        }
        var inp = createEl("input", {
          type: "text",
          class: "line-input",
          placeholder: idx === 0 ? placeholderText : "",
          "aria-label": placeholderText + " ligne " + (idx + 1)
        });
        inp.value = arr[idx] || "";
        inp.addEventListener("input", function () {
          var fresh = getWeekData();
          if (!Array.isArray(fresh[listKey])) fresh[listKey] = [];
          fresh[listKey][idx] = inp.value;
          saveWeekData(fresh);
        });
        row.appendChild(inp);
        container.appendChild(row);
      })(i);
    }
  }

  /* ---------- Progression hebdomadaire ---------- */
  function updateProgressUI() {
    var d = getWeekData();
    var daysDone = Object.keys(d.done || {}).filter(function (k) {
      return Boolean(d.done[k]);
    }).length;
    var priosDefined = (d.prios || []).filter(function (p) {
      return p && p.t && p.t.trim().length > 0;
    }).length;
    var priosDone = (d.prios || []).filter(function (p) {
      return p && p.done;
    }).length;

    var pct = Math.round((daysDone / 7) * 100);
    if (elProgressFill) {
      elProgressFill.style.width = pct + "%";
    }

    var dayPart =
      daysDone === 0
        ? "Aucun jour coché pour l'instant"
        : daysDone + "/7 " + (daysDone > 1 ? "jours cochés" : "jour coché");

    var prioPart =
      priosDefined > 0
        ? " · " + priosDone + "/" + priosDefined + " priorité" + (priosDefined > 1 ? "s" : "") + " accomplie" + (priosDone > 1 ? "s" : "")
        : " · choisissez jusqu'à 3 priorités";

    if (elProgressText) {
      elProgressText.textContent = dayPart + prioPart;
    }
  }

  /* ---------- Rendu complet de la semaine sélectionnée ---------- */
  function renderAll() {
    var d = getWeekData();
    var isCurrentWeek = keyOf(currentMonday) === keyOf(mondayOf(new Date()));
    var wNum = isoWeek(currentMonday);

    if (elWeekNum) elWeekNum.textContent = "Semaine " + wNum;
    if (elWeekRange) elWeekRange.textContent = fmtRange(currentMonday);
    if (btnToday) {
      btnToday.classList.toggle("is-current", isCurrentWeek);
    }

    if (elTitle) {
      elTitle.textContent = isCurrentWeek
        ? "Ma semaine d'un seul coup d'œil"
        : "Semaine " + wNum + " · " + fmtRange(currentMonday);
    }
    if (elSub) {
      elSub.textContent =
        "Dix minutes le dimanche, deux minutes le soir. Données enregistrées uniquement dans ce navigateur.";
    }

    inpObjectif.value = d.objectif || "";
    inpPourquoi.value = d.pourquoi || "";
    selSommeil.value = d.sommeil || "";
    inpPese.value = d.pese || "";
    inpIntention.value = d.intention || "";
    inpChangement.value = d.changement || "";
    inpPreuve.value = d.preuve || "";
    if (inpBraindump) inpBraindump.value = d.braindump || "";
    if (inpAbandon) inpAbandon.value = d.abandon || "";

    renderScale(boxEnergie, "energie", d, "Énergie");
    renderScale(boxStress, "stress", d, "Stress");
    renderPriorities(d);
    renderWeekGrid(d);
    renderLines(
      boxDist,
      "dist",
      6,
      "Idée parasite à retrouver après la séance…",
      true
    );
    renderLines(boxMarche, "marche", 3, "Ce qui a fonctionné cette semaine…", false);
    renderLines(boxBloque, "bloque", 3, "Ce qui m'a ralenti ou bloqué…", false);

    var cyclesEl = document.getElementById("pomo-cycles");
    if (cyclesEl) cyclesEl.textContent = String(d.cycles || 0);

    updateProgressUI();
  }

  /* ---------- Liaisons des champs simples ---------- */
  [
    [inpObjectif, "objectif"],
    [inpPourquoi, "pourquoi"],
    [inpPese, "pese"],
    [inpIntention, "intention"],
    [inpChangement, "changement"],
    [inpPreuve, "preuve"],
    [inpBraindump, "braindump"],
    [inpAbandon, "abandon"]
  ].forEach(function (pair) {
    if (!pair[0]) return;
    pair[0].addEventListener("input", function () {
      var fresh = getWeekData();
      fresh[pair[1]] = pair[0].value;
      saveWeekData(fresh);
    });
  });

  if (selSommeil) {
    selSommeil.addEventListener("change", function () {
      var fresh = getWeekData();
      fresh.sommeil = selSommeil.value;
      saveWeekData(fresh);
    });
  }

  /* Parking : ajouter une ligne / vider le parking */
  if (btnAddDist) {
    btnAddDist.addEventListener("click", function () {
      var fresh = getWeekData();
      var nextLen = Math.max(6, (fresh.dist || []).length) + 1;
      if (nextLen > 12) {
        showToast("Le parking comporte déjà 12 lignes : triez-les en fin de séance.");
        return;
      }
      while (fresh.dist.length < nextLen) fresh.dist.push("");
      saveWeekData(fresh);
      renderLines(boxDist, "dist", nextLen, "Idée parasite à retrouver après la séance…", true);
      var inputs = boxDist.querySelectorAll("input");
      if (inputs.length) inputs[inputs.length - 1].focus();
    });
  }

  if (btnClearDist) {
    btnClearDist.addEventListener("click", function () {
      var fresh = getWeekData();
      var hasContent = (fresh.dist || []).some(function (s) {
        return s && s.trim().length > 0;
      });
      if (!hasContent) return;
      fresh.dist = [];
      saveWeekData(fresh);
      renderLines(boxDist, "dist", 6, "Idée parasite à retrouver après la séance…", true);
      showToast("Parking à distractions vidé.");
    });
  }

  /* ---------- Navigation entre les semaines ---------- */
  function shiftWeek(deltaWeeks) {
    var next = new Date(currentMonday);
    next.setDate(next.getDate() + deltaWeeks * 7);
    currentMonday = mondayOf(next);
    renderAll();
  }

  if (btnPrev) btnPrev.addEventListener("click", function () { shiftWeek(-1); });
  if (btnNext) btnNext.addEventListener("click", function () { shiftWeek(1); });
  if (btnToday) {
    btnToday.addEventListener("click", function () {
      currentMonday = mondayOf(new Date());
      renderAll();
    });
  }

  /* ---------- Chronomètre Pomodoro 25 / 5 sans dérive ---------- */
  var WORK_SEC = 25 * 60;
  var BREAK_SEC = 5 * 60;
  var pomoMode = "work"; // "work" | "break"
  var pomoRemain = WORK_SEC;
  var pomoRunning = false;
  var pomoEndTimestamp = 0;
  var pomoInterval = null;
  var soundEnabled = true;

  var elPomoClock = document.getElementById("pomo-clock");
  var elPomoState = document.getElementById("pomo-state");
  var elPomoRing = document.getElementById("pomo-ring-fg");
  var btnPomoStart = document.getElementById("pomo-start");
  var btnPomoPause = document.getElementById("pomo-pause");
  var btnPomoReset = document.getElementById("pomo-reset");
  var btnModeWork = document.getElementById("pomo-mode-work");
  var btnModeBreak = document.getElementById("pomo-mode-break");
  var btnSound = document.getElementById("pomo-sound");
  var baseDocTitle = document.title;

  var RING_CIRCUMFERENCE = 2 * Math.PI * 70; // r = 70 -> ~439.82
  if (elPomoRing) {
    elPomoRing.style.strokeDasharray = String(RING_CIRCUMFERENCE);
  }

  function fmtMMSS(totalSec) {
    var s = Math.max(0, Math.ceil(totalSec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
  }

  function playChime(isWorkComplete) {
    if (!soundEnabled) return;
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var notes = isWorkComplete ? [523.25, 659.25] : [587.33, 523.25];
      notes.forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        var startAt = ctx.currentTime + idx * 0.16;
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.06, startAt + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.28);
        osc.start(startAt);
        osc.stop(startAt + 0.3);
      });
    } catch (e) {
      /* Audio ignoré si bloqué par l'appareil */
    }
  }

  function paintPomodoro() {
    var total = pomoMode === "work" ? WORK_SEC : BREAK_SEC;
    var timeStr = fmtMMSS(pomoRemain);
    if (elPomoClock) elPomoClock.textContent = timeStr;
    if (elPomoState) {
      elPomoState.textContent = pomoMode === "work" ? "Travail · 25 min" : "Pause · 5 min";
      elPomoState.classList.toggle("is-break", pomoMode === "break");
    }
    if (elPomoRing) {
      var ratio = total > 0 ? Math.max(0, Math.min(1, pomoRemain / total)) : 1;
      elPomoRing.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - ratio));
      elPomoRing.classList.toggle("is-break", pomoMode === "break");
    }
    if (btnPomoStart) {
      btnPomoStart.disabled = pomoRunning;
      btnPomoStart.textContent =
        !pomoRunning && pomoRemain < total ? "Reprendre" : "Démarrer";
    }
    if (btnPomoPause) {
      btnPomoPause.disabled = !pomoRunning;
    }
    if (btnModeWork) btnModeWork.classList.toggle("is-active", pomoMode === "work");
    if (btnModeBreak) btnModeBreak.classList.toggle("is-active", pomoMode === "break");

    if (pomoRunning) {
      document.title =
        timeStr + " · " + (pomoMode === "work" ? "Travail" : "Pause") + " — Semaine Claire";
    } else {
      document.title = baseDocTitle;
    }
  }

  function handlePhaseComplete() {
    if (pomoMode === "work") {
      var fresh = getWeekData();
      fresh.cycles = (fresh.cycles || 0) + 1;
      saveWeekData(fresh);
      var cyclesEl = document.getElementById("pomo-cycles");
      if (cyclesEl) cyclesEl.textContent = String(fresh.cycles);
      playChime(true);
      pomoMode = "break";
      pomoRemain = BREAK_SEC;
      pomoEndTimestamp = Date.now() + BREAK_SEC * 1000;
      showToast("Cycle de 25 min terminé ! Place à 5 minutes de vraie pause.");
    } else {
      playChime(false);
      pomoMode = "work";
      pomoRemain = WORK_SEC;
      pomoEndTimestamp = Date.now() + WORK_SEC * 1000;
      showToast("Pause terminée. Nouveau cycle de travail prêt.");
    }
    paintPomodoro();
  }

  function startPomodoro() {
    if (pomoRunning) return;
    pomoRunning = true;
    pomoEndTimestamp = Date.now() + pomoRemain * 1000;
    pomoInterval = setInterval(function () {
      var left = Math.round((pomoEndTimestamp - Date.now()) / 1000);
      if (left <= 0) {
        handlePhaseComplete();
      } else {
        pomoRemain = left;
        paintPomodoro();
      }
    }, 250);
    paintPomodoro();
  }

  function pausePomodoro() {
    if (!pomoRunning) return;
    pomoRemain = Math.max(0, Math.round((pomoEndTimestamp - Date.now()) / 1000));
    pomoRunning = false;
    clearInterval(pomoInterval);
    pomoInterval = null;
    paintPomodoro();
  }

  function resetPomodoro(targetMode) {
    pausePomodoro();
    if (targetMode) pomoMode = targetMode;
    pomoRemain = pomoMode === "work" ? WORK_SEC : BREAK_SEC;
    paintPomodoro();
  }

  if (btnPomoStart) btnPomoStart.addEventListener("click", startPomodoro);
  if (btnPomoPause) btnPomoPause.addEventListener("click", pausePomodoro);
  if (btnPomoReset) {
    btnPomoReset.addEventListener("click", function () {
      resetPomodoro();
    });
  }
  if (btnModeWork) {
    btnModeWork.addEventListener("click", function () {
      resetPomodoro("work");
    });
  }
  if (btnModeBreak) {
    btnModeBreak.addEventListener("click", function () {
      resetPomodoro("break");
    });
  }
  if (btnSound) {
    btnSound.addEventListener("click", function () {
      soundEnabled = !soundEnabled;
      btnSound.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
      btnSound.textContent = soundEnabled ? "Son discret : activé" : "Son : coupé";
    });
  }

  /* ---------- Tiroir optionnel Brain Dump (8 minutes) ---------- */
  var dumpSec = 8 * 60;
  var dumpRunning = false;
  var dumpTimer = null;
  var dumpEnd = 0;

  function paintDumpClock() {
    if (elDumpClock) elDumpClock.textContent = fmtMMSS(dumpSec);
    if (btnDumpTimer) btnDumpTimer.textContent = dumpRunning ? "Pause" : "Lancer 8 min";
  }

  if (btnToggleDump && drawerDump) {
    btnToggleDump.addEventListener("click", function () {
      var willOpen = drawerDump.hidden;
      drawerDump.hidden = !willOpen;
      btnToggleDump.setAttribute("aria-expanded", willOpen ? "true" : "false");
      if (willOpen && inpBraindump) inpBraindump.focus();
    });
  }
  if (btnCloseDump && drawerDump) {
    btnCloseDump.addEventListener("click", function () {
      drawerDump.hidden = true;
      if (btnToggleDump) {
        btnToggleDump.setAttribute("aria-expanded", "false");
        btnToggleDump.focus();
      }
    });
  }
  if (btnDumpTimer) {
    btnDumpTimer.addEventListener("click", function () {
      if (dumpRunning) {
        dumpSec = Math.max(0, Math.round((dumpEnd - Date.now()) / 1000));
        dumpRunning = false;
        clearInterval(dumpTimer);
        paintDumpClock();
      } else {
        if (dumpSec <= 0) dumpSec = 8 * 60;
        dumpRunning = true;
        dumpEnd = Date.now() + dumpSec * 1000;
        dumpTimer = setInterval(function () {
          var left = Math.round((dumpEnd - Date.now()) / 1000);
          if (left <= 0) {
            dumpSec = 0;
            dumpRunning = false;
            clearInterval(dumpTimer);
            playChime(true);
            showToast("8 minutes écoulées : passez au choix de vos 3 priorités.");
          } else {
            dumpSec = left;
          }
          paintDumpClock();
        }, 300);
        paintDumpClock();
      }
    });
  }
  if (btnDumpReset) {
    btnDumpReset.addEventListener("click", function () {
      dumpRunning = false;
      clearInterval(dumpTimer);
      dumpSec = 8 * 60;
      paintDumpClock();
    });
  }

  /* ---------- Impression, Export JSON, Import JSON validé & Effacement ---------- */
  if (btnPrint) {
    btnPrint.addEventListener("click", function () {
      window.print();
    });
  }

  if (btnExport) {
    btnExport.addEventListener("click", function () {
      var all = loadAll();
      /* Garantir que la semaine affichée figure bien dans l'export */
      var curKey = keyOf(currentMonday);
      if (!all[curKey]) all[curKey] = getWeekData();
      var blob = new Blob([JSON.stringify(all, null, 2)], {
        type: "application/json"
      });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "semaine-claire-" + curKey + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      showToast("Export JSON téléchargé (" + Object.keys(all).length + " semaine(s)).");
    });
  }

  if (btnImport && inpFile) {
    btnImport.addEventListener("click", function () {
      inpFile.click();
    });

    inpFile.addEventListener("change", function () {
      var file = inpFile.files && inpFile.files[0];
      if (!file) return;

      if (file.size > 5 * 1024 * 1024) {
        showToast("Fichier trop volumineux (maximum 5 Mo).", { error: true });
        inpFile.value = "";
        return;
      }

      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ""));
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            throw new Error("Format racine invalide");
          }

          var sourceMap =
            parsed.weeks && typeof parsed.weeks === "object" && !Array.isArray(parsed.weeks)
              ? parsed.weeks
              : parsed;

          var validKeys = Object.keys(sourceMap).filter(function (k) {
            return WEEK_KEY_RE.test(k) && sourceMap[k] && typeof sourceMap[k] === "object" && !Array.isArray(sourceMap[k]);
          });

          /* Supporte aussi l'import d'un objet d'une seule semaine directe */
          var all = loadAll();
          var importedCount = 0;

          if (validKeys.length > 0) {
            validKeys.forEach(function (wk) {
              all[wk] = normalizeWeekData(sourceMap[wk]);
              importedCount++;
            });
          } else if (
            "objectif" in parsed ||
            "slots" in parsed ||
            "prios" in parsed
          ) {
            all[keyOf(currentMonday)] = normalizeWeekData(parsed);
            importedCount = 1;
          } else {
            throw new Error("Aucune semaine valide détectée");
          }

          saveAll(all);
          renderAll();
          updateSaveBadge("Import réussi ✓", false);
          showToast(
            "Import réussi : " +
              importedCount +
              " " +
              (importedCount > 1 ? "semaines restaurées." : "semaine restaurée.")
          );
        } catch (err) {
          showToast(
            "Import impossible : sélectionnez un fichier .json valide exporté depuis Semaine Claire.",
            { error: true, duration: 6000 }
          );
        }
      };
      reader.onerror = function () {
        showToast("Erreur de lecture du fichier sélectionné.", { error: true });
      };
      reader.readAsText(file);
      inpFile.value = "";
    });
  }

  /* Effacement de la semaine avec modale accessible + Annulation (Undo) */
  function openClearModal() {
    if (!clearModal) return;
    clearModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (btnCancelClear) btnCancelClear.focus();
  }

  function closeClearModal() {
    if (!clearModal) return;
    clearModal.hidden = true;
    document.body.style.overflow = "";
    if (btnClearWeek) btnClearWeek.focus();
  }

  if (btnClearWeek) {
    btnClearWeek.addEventListener("click", openClearModal);
  }
  if (btnCancelClear) {
    btnCancelClear.addEventListener("click", closeClearModal);
  }
  if (clearModal) {
    clearModal.addEventListener("click", function (e) {
      if (e.target === clearModal) closeClearModal();
    });
    document.addEventListener("keydown", function (e) {
      if (!clearModal.hidden && e.key === "Escape") closeClearModal();
    });
  }

  if (btnConfirmClear) {
    btnConfirmClear.addEventListener("click", function () {
      var wk = keyOf(currentMonday);
      var all = loadAll();
      undoSnapshot = { key: wk, data: all[wk] ? JSON.parse(JSON.stringify(all[wk])) : null };
      delete all[wk];
      delete all[legacyKeyOf(currentMonday)];
      saveAll(all);
      closeClearModal();
      renderAll();

      clearTimeout(undoTimer);
      showToast("Données de la semaine effacées.", {
        duration: 8000,
        onUndo: function () {
          if (!undoSnapshot) return;
          var restored = loadAll();
          if (undoSnapshot.data) {
            restored[undoSnapshot.key] = undoSnapshot.data;
            saveAll(restored);
          }
          undoSnapshot = null;
          toastEl.hidden = true;
          renderAll();
          showToast("Semaine restaurée.");
        }
      });
    });
  }

  /* ---------- Démarrage initial ---------- */
  if (!storageAvailable) {
    updateSaveBadge("Stockage local indisponible · exportez en JSON", true);
  } else {
    var count = Object.keys(loadAll()).length;
    updateSaveBadge(
      count > 1 ? "Enregistré localement · " + count + " semaines" : "Enregistré localement",
      false
    );
  }

  renderAll();
  paintPomodoro();
  paintDumpClock();
})();
