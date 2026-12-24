/* ==========================================================================
   wg295 — The Architect's Challenge: Maratha Forts
   Game state, responsive 1920x1080 scaling, SVG map rendering, and siege engine.
   ========================================================================== */
(function () {
  "use strict";

  var D = window.WG295_DATA;
  var NS = "http://www.w3.org/2000/svg";

  var state = {
    screen: "home",
    siteId: "hill",
    phase: "plan",
    step: 0,
    reportFocus: 0,
    choices: { hill: {}, coast: {} },
    results: { hill: null, coast: null },
    siegeRaf: null,
    advanceTimer: null
  };

  var el = {};

  function $(id) {
    return document.getElementById(id);
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    return node;
  }

  function svgIcon(symId, w, h, cls) {
    var s = svgEl("svg", {
      width: w,
      height: h,
      "aria-hidden": "true"
    });
    if (cls) s.setAttribute("class", cls);
    var u = svgEl("use", { href: "#" + symId });
    s.appendChild(u);
    return s;
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Responsive 1920x1080 --s scaling (matching wg209 pattern)               */
  /* ---------------------------------------------------------------------- */
  function applyScale() {
    var w = window.innerWidth || 1920;
    var h = window.innerHeight || 1080;
    var s = Math.min(w / 1920, h / 1080);
    document.documentElement.style.setProperty("--s", String(s));
    if (el.outer) {
      el.outer.style.width = Math.round(1920 * s) + "px";
      el.outer.style.height = Math.round(1080 * s) + "px";
    }
    if (window.WG295_TOUR && typeof window.WG295_TOUR.reposition === "function") {
      window.WG295_TOUR.reposition();
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Initialization                                                         */
  /* ---------------------------------------------------------------------- */
  function cacheDom() {
    el.outer = $("outer");
    el.versionId = $("versionId");
    el.homeIntro = $("homeIntro");
    el.homeParts = $("homeParts");
    el.badgeHill = $("badgeHill");
    el.badgeCoast = $("badgeCoast");
    el.launchHillBtn = $("launchHillBtn");
    el.launchCoastBtn = $("launchCoastBtn");
    el.compareNote = $("compareNote");
    el.compareBtn = $("compareBtn");

    el.screenHome = $("screen-home");
    el.screenBuild = $("screen-build");
    el.screenCompare = $("screen-compare");

    el.buildSiteTitle = $("buildSiteTitle");
    el.buildInstruction = $("buildInstruction");
    el.progressBadge = $("progressBadge");
    el.siteSvg = $("siteSvg");
    el.stepTabs = $("stepTabs");

    el.panelPlan = $("panelPlan");
    el.stepTitle = $("stepTitle");
    el.stepQuestion = $("stepQuestion");
    el.stepHint = $("stepHint");
    el.optionsList = $("optionsList");
    el.prevStepBtn = $("prevStepBtn");
    el.nextStepBtn = $("nextStepBtn");

    el.panelReady = $("panelReady");
    el.readySub = $("readySub");
    el.readyList = $("readyList");
    el.scoutReport = $("scoutReport");
    el.reviewPlanBtn = $("reviewPlanBtn");
    el.faceSiegeBtn = $("faceSiegeBtn");

    el.panelSiege = $("panelSiege");
    el.siegeDays = $("siegeDays");
    el.siegeStatus = $("siegeStatus");

    el.panelReport = $("panelReport");
    el.reportDays = $("reportDays");
    el.reportBestCount = $("reportBestCount");
    el.reportVerdict = $("reportVerdict");
    el.reportChips = $("reportChips");
    el.reportDetailTitle = $("reportDetailTitle");
    el.reportDetailBody = $("reportDetailBody");
    el.reportDetailHint = $("reportDetailHint");
    el.fixWeakBtn = $("fixWeakBtn");
    el.afterReportBtn = $("afterReportBtn");

    el.cmpHillDays = $("cmpHillDays");
    el.cmpCoastDays = $("cmpCoastDays");
    el.cmpHillBest = $("cmpHillBest");
    el.cmpCoastBest = $("cmpCoastBest");
    el.compareRows = $("compareRows");
    el.bigIdeaText = $("bigIdeaText");
    el.thinkAboutText = $("thinkAboutText");
    el.startOverBtn = $("startOverBtn");

    el.howBtn = $("howBtn");
    el.homeBtn = $("homeBtn");
  }

  function initHomeStatic() {
    el.versionId.textContent = D.VERSION;
    el.homeIntro.textContent = D.HOME.intro;
    el.homeParts.innerHTML = "";
    D.PARTS.forEach(function (part) {
      var chip = document.createElement("div");
      chip.className = "part-chip";
      chip.appendChild(svgIcon(part.sym, 38, 38));
      var lbl = document.createElement("span");
      lbl.textContent = part.label;
      chip.appendChild(lbl);
      el.homeParts.appendChild(chip);
    });
    el.bigIdeaText.textContent = D.COMPARE.bigIdea;
    el.thinkAboutText.textContent = D.COMPARE.thinkAboutIt;
  }

  function bindEvents() {
    el.launchHillBtn.addEventListener("click", function () {
      openSite("hill");
    });
    el.launchCoastBtn.addEventListener("click", function () {
      openSite("coast");
    });
    el.compareBtn.addEventListener("click", function () {
      if (state.results.hill && state.results.coast) {
        goScreen("compare");
      }
    });

    el.homeBtn.addEventListener("click", function () {
      stopTimers();
      goScreen("home");
    });

    el.prevStepBtn.addEventListener("click", function () {
      if (state.step > 0) {
        state.step--;
        renderBuild();
      }
    });

    el.nextStepBtn.addEventListener("click", function () {
      var total = D.SITES[state.siteId].steps.length;
      if (allPlaced(state.siteId)) {
        state.phase = "ready";
        renderBuild();
      } else if (state.step < total - 1) {
        state.step++;
        renderBuild();
      } else {
        var idx = firstUnplacedIndex(state.siteId);
        if (idx !== -1) {
          state.step = idx;
          renderBuild();
        }
      }
    });

    el.reviewPlanBtn.addEventListener("click", function () {
      state.phase = "plan";
      state.step = 0;
      renderBuild();
    });

    el.faceSiegeBtn.addEventListener("click", startSiege);

    el.fixWeakBtn.addEventListener("click", function () {
      var site = D.SITES[state.siteId];
      var weakIdx = site.steps.findIndex(function (s) {
        return state.choices[state.siteId][s.key] !== s.best;
      });
      state.phase = "plan";
      state.step = weakIdx >= 0 ? weakIdx : 0;
      renderBuild();
    });

    el.afterReportBtn.addEventListener("click", function () {
      var other = state.siteId === "hill" ? "coast" : "hill";
      if (!state.results[other]) {
        openSite(other);
      } else {
        goScreen("compare");
      }
    });

    el.startOverBtn.addEventListener("click", resetAll);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Tab" || e.key.indexOf("Arrow") === 0) {
        document.body.classList.add("using-keyboard");
      }
    });
    document.addEventListener("pointerdown", function () {
      document.body.classList.remove("using-keyboard");
    });

    window.addEventListener("resize", applyScale);
  }

  /* ---------------------------------------------------------------------- */
  /* Helpers & State Transitions                                            */
  /* ---------------------------------------------------------------------- */
  function stopTimers() {
    if (state.siegeRaf) {
      cancelAnimationFrame(state.siegeRaf);
      state.siegeRaf = null;
    }
    if (state.advanceTimer) {
      clearTimeout(state.advanceTimer);
      state.advanceTimer = null;
    }
  }

  function placedCount(siteId) {
    var ch = state.choices[siteId];
    return D.PARTS.filter(function (p) {
      return Boolean(ch[p.key]);
    }).length;
  }

  function allPlaced(siteId) {
    return placedCount(siteId) === D.PARTS.length;
  }

  function firstUnplacedIndex(siteId) {
    var ch = state.choices[siteId];
    for (var i = 0; i < D.PARTS.length; i++) {
      if (!ch[D.PARTS[i].key]) return i;
    }
    return -1;
  }

  function goScreen(scr) {
    state.screen = scr;
    el.screenHome.hidden = scr !== "home";
    el.screenBuild.hidden = scr !== "build";
    el.screenCompare.hidden = scr !== "compare";

    // Help & Home buttons appear on inner pages only (Build, Siege, Report, Compare)
    var isInner = scr !== "home";
    el.howBtn.hidden = !isInner;
    el.homeBtn.hidden = !isInner;

    if (scr === "home") renderHome();
    if (scr === "build") renderBuild();
    if (scr === "compare") renderCompare();
  }

  function openSite(siteId) {
    stopTimers();
    state.siteId = siteId;
    if (state.results[siteId]) {
      state.phase = "report";
      state.reportFocus = findReportInitialFocus(siteId);
    } else if (allPlaced(siteId)) {
      state.phase = "ready";
    } else {
      state.phase = "plan";
      var unplaced = firstUnplacedIndex(siteId);
      state.step = unplaced >= 0 ? unplaced : 0;
    }
    goScreen("build");
  }

  function findReportInitialFocus(siteId) {
    var site = D.SITES[siteId];
    var idx = site.steps.findIndex(function (s) {
      return state.choices[siteId][s.key] !== s.best;
    });
    return idx >= 0 ? idx : 0;
  }

  function resetAll() {
    stopTimers();
    state.choices = { hill: {}, coast: {} };
    state.results = { hill: null, coast: null };
    state.step = 0;
    state.phase = "plan";
    goScreen("home");
  }

  /* ---------------------------------------------------------------------- */
  /* Screen 1: Home                                                         */
  /* ---------------------------------------------------------------------- */
  function renderHome() {
    updateHomeCard("hill", el.badgeHill, el.launchHillBtn);
    updateHomeCard("coast", el.badgeCoast, el.launchCoastBtn);

    var bothDone = Boolean(state.results.hill && state.results.coast);
    el.compareBtn.disabled = !bothDone;
    el.compareNote.textContent = bothDone ? D.HOME.noteReady : D.HOME.notePending;
  }

  function updateHomeCard(siteId, badgeNode, btnNode) {
    var res = state.results[siteId];
    var site = D.SITES[siteId];
    if (res) {
      badgeNode.hidden = false;
      badgeNode.innerHTML = "";
      badgeNode.appendChild(svgIcon("ico-check", 24, 24));
      var span = document.createElement("span");
      span.textContent = "Held " + res.days + " days";
      badgeNode.appendChild(span);
      btnNode.textContent = site.editBtn;
    } else {
      badgeNode.hidden = true;
      btnNode.textContent = site.buildBtn;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Screen 2: Build / Ready / Siege / Report                               */
  /* ---------------------------------------------------------------------- */
  function renderBuild() {
    var site = D.SITES[state.siteId];
    el.buildSiteTitle.textContent = site.title;
    el.buildInstruction.textContent = site.instruction;
    el.buildInstruction.classList.toggle("is-coast", state.siteId === "coast");

    var count = placedCount(state.siteId);
    el.progressBadge.innerHTML = "<strong>" + count + "</strong> of 7 parts placed";

    renderStepTabs();
    renderPanelBody();
    renderSiteMap(state.phase === "siege" ? 1 : 1);
  }

  function renderStepTabs() {
    var site = D.SITES[state.siteId];
    var ch = state.choices[state.siteId];
    var isReport = state.phase === "report";
    el.stepTabs.innerHTML = "";

    site.steps.forEach(function (st, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "step-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-label", st.title);
      btn.dataset.stepIndex = String(idx);

      var chosen = ch[st.key];
      var active =
        (state.phase === "plan" && state.step === idx) ||
        (isReport && state.reportFocus === idx);

      btn.setAttribute("aria-selected", active ? "true" : "false");

      if (chosen) btn.classList.add("is-done");
      if (active) btn.classList.add("is-active");
      if (isReport && chosen !== st.best) btn.classList.add("is-weak");

      btn.appendChild(svgIcon(D.PARTS[idx].sym, 54, 54));

      if (chosen) {
        var isWeak = isReport && chosen !== st.best;
        btn.appendChild(svgIcon(isWeak ? "ico-cross" : "ico-check", 24, 24, "step-tab-badge"));
      }

      btn.addEventListener("click", function () {
        if (state.phase === "siege") return;
        stopTimers();
        if (state.phase === "report") {
          state.reportFocus = idx;
          renderBuild();
        } else {
          state.phase = "plan";
          state.step = idx;
          renderBuild();
        }
      });

      el.stepTabs.appendChild(btn);
    });
  }

  function renderPanelBody() {
    el.panelPlan.hidden = state.phase !== "plan";
    el.panelReady.hidden = state.phase !== "ready";
    el.panelSiege.hidden = state.phase !== "siege";
    el.panelReport.hidden = state.phase !== "report";

    if (state.phase === "plan") renderPlanPanel();
    else if (state.phase === "ready") renderReadyPanel();
    else if (state.phase === "report") renderReportPanel();
  }

  function renderPlanPanel() {
    var site = D.SITES[state.siteId];
    var st = site.steps[state.step];
    var chosen = state.choices[state.siteId][st.key];

    el.stepTitle.textContent = st.title;
    el.stepQuestion.textContent = st.q;
    el.stepHint.textContent = st.hint;

    el.optionsList.innerHTML = "";
    ["A", "B", "C"].forEach(function (letter) {
      var optBtn = document.createElement("button");
      optBtn.type = "button";
      optBtn.className = "opt-card" + (chosen === letter ? " is-selected" : "");
      optBtn.setAttribute("role", "radio");
      optBtn.setAttribute("aria-checked", chosen === letter ? "true" : "false");
      optBtn.dataset.opt = letter;

      var badge = document.createElement("span");
      badge.className = "opt-letter";
      badge.textContent = letter;

      var lbl = document.createElement("span");
      lbl.className = "opt-label";
      lbl.textContent = st.opts[letter];

      optBtn.appendChild(badge);
      optBtn.appendChild(lbl);
      optBtn.addEventListener("click", function () {
        chooseOption(letter);
      });

      el.optionsList.appendChild(optBtn);
    });

    el.prevStepBtn.disabled = state.step === 0;
    el.nextStepBtn.disabled = !allPlaced(state.siteId) && state.step === site.steps.length - 1 && !chosen;
    el.nextStepBtn.textContent = allPlaced(state.siteId) ? "Review Fort" : "Next";
  }

  function chooseOption(letter) {
    stopTimers();
    var site = D.SITES[state.siteId];
    var st = site.steps[state.step];
    state.choices[state.siteId][st.key] = letter;
    state.results[state.siteId] = null; // Invalidate prior siege if modified

    renderBuild();

    // Auto-advance smoothly to the next unplaced step (or Ready summary)
    state.advanceTimer = setTimeout(function () {
      if (allPlaced(state.siteId)) {
        state.phase = "ready";
      } else {
        var nextIdx = findNextUnplacedFrom(state.siteId, state.step);
        state.step = nextIdx >= 0 ? nextIdx : Math.min(state.step + 1, site.steps.length - 1);
      }
      renderBuild();
    }, prefersReducedMotion() ? 180 : 420);
  }

  function findNextUnplacedFrom(siteId, cur) {
    var ch = state.choices[siteId];
    for (var offset = 1; offset <= D.PARTS.length; offset++) {
      var idx = (cur + offset) % D.PARTS.length;
      if (!ch[D.PARTS[idx].key]) return idx;
    }
    return -1;
  }

  function renderReadyPanel() {
    var site = D.SITES[state.siteId];
    var ch = state.choices[state.siteId];
    el.readySub.textContent = site.readySub;
    el.scoutReport.innerHTML = "";
    var reportLead = document.createElement("strong");
    reportLead.textContent = site.reportLead + " ";
    el.scoutReport.appendChild(reportLead);
    el.scoutReport.appendChild(document.createTextNode(site.reportBody));
    el.readyList.innerHTML = "";

    site.steps.forEach(function (st, idx) {
      var row = document.createElement("button");
      row.type = "button";
      row.className = "ready-row";
      row.appendChild(svgIcon(D.PARTS[idx].sym, 34, 34));

      var partSpan = document.createElement("span");
      partSpan.className = "ready-row-part";
      partSpan.textContent = st.title;

      var choiceSpan = document.createElement("span");
      choiceSpan.className = "ready-row-choice";
      choiceSpan.textContent = st.opts[ch[st.key]] || "";

      row.appendChild(partSpan);
      row.appendChild(choiceSpan);
      row.addEventListener("click", function () {
        state.phase = "plan";
        state.step = idx;
        renderBuild();
      });
      el.readyList.appendChild(row);
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Siege Engine                                                           */
  /* ---------------------------------------------------------------------- */
  function startSiege() {
    stopTimers();
    var site = D.SITES[state.siteId];
    var ch = state.choices[state.siteId];

    var bestCount = 0;
    var weakSteps = [];
    site.steps.forEach(function (st) {
      if (ch[st.key] === st.best) bestCount++;
      else weakSteps.push(st);
    });

    var targetDays = D.DAYS[bestCount];
    var numericTarget = bestCount === 7 ? 365 : Number(targetDays);

    state.phase = "siege";
    renderBuild();

    var dur = prefersReducedMotion() ? 350 : 2800;
    var startTs = null;

    function tick(ts) {
      if (!startTs) startTs = ts;
      var t = Math.min(1, (ts - startTs) / dur);
      var eased = 1 - Math.pow(1 - t, 2);
      var curDay = Math.max(1, Math.round(eased * numericTarget));

      el.siegeDays.textContent = t >= 1 && bestCount === 7 ? "365+" : String(curDay);
      el.siegeStatus.textContent = getSiegeStatusLine(t, bestCount, weakSteps, site);

      renderSiteMap(t);

      if (t < 1 && state.phase === "siege") {
        state.siegeRaf = requestAnimationFrame(tick);
      } else if (state.phase === "siege") {
        finishSiege(bestCount, targetDays);
      }
    }

    state.siegeRaf = requestAnimationFrame(tick);
  }

  function getSiegeStatusLine(t, bestCount, weakSteps, site) {
    if (t < 0.28) {
      return site.id === "hill"
        ? "Enemy forces march up from the plains..."
        : "Enemy warships sail in across the open sea...";
    }
    if (t < 0.7) {
      if (weakSteps.length > 0) {
        var sample = weakSteps[Math.min(weakSteps.length - 1, Math.floor(t * weakSteps.length))];
        return "Weak spot exposed: " + sample.fail + "!";
      }
      return "Your fort walls, sentries, and stores hold steady!";
    }
    if (bestCount === 7) {
      return "Every defense stands firm. The enemy prepares to retreat!";
    }
    return "Pressure mounts on the fort's weak spots...";
  }

  function finishSiege(bestCount, targetDays) {
    state.siegeRaf = null;
    state.results[state.siteId] = {
      days: targetDays,
      bestCount: bestCount
    };
    state.phase = "report";
    state.reportFocus = findReportInitialFocus(state.siteId);
    renderBuild();
  }

  /* ---------------------------------------------------------------------- */
  /* Report Panel                                                           */
  /* ---------------------------------------------------------------------- */
  function renderReportPanel() {
    var site = D.SITES[state.siteId];
    var ch = state.choices[state.siteId];
    var res = state.results[state.siteId] || {
      days: D.DAYS[countBest(state.siteId)],
      bestCount: countBest(state.siteId)
    };

    el.reportDays.textContent = String(res.days);
    el.reportBestCount.textContent = res.bestCount + " of 7 parts in the best place";
    el.reportVerdict.textContent = findVerdict(res.bestCount);

    el.reportChips.innerHTML = "";
    site.steps.forEach(function (st, idx) {
      var ok = ch[st.key] === st.best;
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "report-chip" + (state.reportFocus === idx ? " is-active" : "");
      chip.setAttribute("role", "listitem");

      chip.appendChild(svgIcon(D.PARTS[idx].sym, 28, 28, "report-chip-ico"));
      chip.appendChild(svgIcon(ok ? "ico-check" : "ico-cross", 24, 24, "report-chip-status"));

      var txt = document.createElement("span");
      txt.className = "report-chip-text";
      txt.textContent = st.opts[ch[st.key]] || st.title;
      chip.appendChild(txt);

      chip.addEventListener("click", function () {
        state.reportFocus = idx;
        renderReportPanel();
        renderStepTabs();
        renderSiteMap(1);
      });
      el.reportChips.appendChild(chip);
    });

    renderReportInspector(site.steps[state.reportFocus], ch);

    el.fixWeakBtn.textContent = res.bestCount === 7 ? "Review & adjust" : "Fix weak spots";
    var other = state.siteId === "hill" ? "coast" : "hill";
    if (!state.results[other]) {
      el.afterReportBtn.textContent =
        other === "coast" ? "Build the coastal fort" : "Build the hill fort";
    } else {
      el.afterReportBtn.textContent = "Compare your forts";
    }
  }

  function renderReportInspector(st, ch) {
    var choice = ch[st.key];
    var ok = choice === st.best;
    var chosenText = st.opts[choice] || "";

    el.reportDetailTitle.textContent =
      st.title + " — " + chosenText + (ok ? " ✓" : " (" + st.fail + ")");
    if (ok) {
      el.reportDetailBody.textContent = st.fb;
      el.reportDetailHint.textContent = "Best choice confirmed under siege.";
    } else {
      el.reportDetailBody.textContent =
        "Under siege: " + st.fail + ". Placing this at “" + st.opts[st.best] + "” protects it.";
      el.reportDetailHint.textContent = "Tip: " + st.hint;
    }
  }

  function countBest(siteId) {
    var site = D.SITES[siteId];
    var ch = state.choices[siteId];
    return site.steps.filter(function (s) {
      return ch[s.key] === s.best;
    }).length;
  }

  function findVerdict(bestCount) {
    for (var i = 0; i < D.VERDICTS.length; i++) {
      if (bestCount <= D.VERDICTS[i].max) return D.VERDICTS[i].text;
    }
    return D.VERDICTS[D.VERDICTS.length - 1].text;
  }

  /* ---------------------------------------------------------------------- */
  /* Interactive Site Map SVG (`viewBox="27 156 1190 891"`)                 */
  /* ---------------------------------------------------------------------- */
  function renderSiteMap(siegeProgress) {
    var site = D.SITES[state.siteId];
    var ch = state.choices[state.siteId];
    var svg = el.siteSvg;
    svg.innerHTML = "";

    // 1. Base site artwork (exact 1200x900 aligned at (26, 155.5))
    svg.appendChild(
      svgEl("image", {
        href: site.mapImg,
        x: 26,
        y: 155.5,
        width: 1200,
        height: 900
      })
    );

    // 2. Terrain context pills
    var terrainG = svgEl("g", { class: "map-terrains" });
    var isCombatView = state.phase === "siege" || state.phase === "report";
    site.terrains.forEach(function (t) {
      if (state.phase === "plan" && Array.isArray(t.hideOnSteps) && t.hideOnSteps.indexOf(state.step) !== -1) {
        return;
      }
      var pw = t.w || 160;
      var py = isCombatView && typeof t.siegeY === "number" ? t.siegeY : t.y;
      terrainG.appendChild(
        svgEl("rect", {
          class: "terrain-pill-rect",
          x: t.cx - pw / 2,
          y: py - 20,
          width: pw,
          height: 40,
          rx: 20
        })
      );
      var tx = svgEl("text", {
        class: "terrain-pill-text",
        x: t.cx,
        y: py
      });
      tx.textContent = t.text;
      terrainG.appendChild(tx);
    });
    svg.appendChild(terrainG);

    // 3. Built / preview walls layer
    var wallG = svgEl("g", { class: "map-walls" });
    var wallChoice = ch.walls;
    if (!wallChoice && state.phase === "plan" && state.step === 0) {
      wallG.appendChild(svgEl("path", { class: "wall-preview-dash", d: site.wallPath }));
    } else if (wallChoice) {
      if (site.id === "hill") {
        if (wallChoice === "B") {
          wallG.appendChild(svgEl("path", { class: "wall-built", d: site.wallPath }));
        } else if (wallChoice === "C") {
          wallG.appendChild(
            svgEl("line", {
              class: "wall-built-wrong",
              x1: site.roadWallLine.x1,
              y1: site.roadWallLine.y1,
              x2: site.roadWallLine.x2,
              y2: site.roadWallLine.y2,
              "stroke-width": 10
            })
          );
        } else {
          wallG.appendChild(
            svgEl("rect", {
              class: "wall-built-wrong",
              x: site.baseWallBox.x,
              y: site.baseWallBox.y,
              width: site.baseWallBox.w,
              height: site.baseWallBox.h,
              rx: 26
            })
          );
        }
      } else {
        if (wallChoice === "A") {
          wallG.appendChild(svgEl("path", { class: "wall-built", d: site.wallPath }));
        } else if (wallChoice === "B") {
          wallG.appendChild(svgEl("path", { class: "wall-built-wrong", d: site.landWallPath }));
        } else {
          wallG.appendChild(svgEl("path", { class: "wall-built-wrong", d: site.seaWallPath }));
        }
      }
    }
    svg.appendChild(wallG);

    // 4. Escape dotted path when placed cleanly
    if (ch.escape === site.steps[6].best) {
      svg.appendChild(svgEl("path", { class: "escape-route-line", d: site.escapePath }));
    }

    // 5. Siege attack visuals (soldiers on hill / ships on sea)
    if (state.phase === "siege" || state.phase === "report") {
      renderSiegeLayer(svg, site, ch, siegeProgress);
    }

    // 6. Placed 80x80 icon boxes
    var placedG = svgEl("g", { class: "map-placed" });
    var isReport = state.phase === "report";
    site.steps.forEach(function (st, idx) {
      var optKey = ch[st.key];
      if (!optKey) return;
      // Avoid covering current Plan step's zone circle while picking it
      if (state.phase === "plan" && idx === state.step) return;

      var zone = st.zones[optKey];
      var isWeak = isReport && optKey !== st.best;
      var isGood = isReport && optKey === st.best;

      var tile = svgEl("g", {
        class:
          "placed-tile" +
          (isWeak ? " is-weak" : isGood ? " is-good" : ""),
        tabindex: "0",
        role: "button",
        "aria-label": st.title + ": " + st.opts[optKey]
      });

      tile.appendChild(
        svgEl("rect", {
          class: "placed-tile-rect",
          x: zone.iconX,
          y: zone.iconY,
          width: 80,
          height: 80,
          rx: 10
        })
      );

      var ico = svgEl("svg", {
        x: zone.iconX + 10,
        y: zone.iconY + 10,
        width: 60,
        height: 60,
        color: isWeak ? "#ff6b5d" : "#fa9509"
      });
      ico.appendChild(svgEl("use", { href: "#" + D.PARTS[idx].sym }));
      tile.appendChild(ico);

      if (isReport) {
        var badge = svgEl("svg", {
          x: zone.iconX + 58,
          y: zone.iconY - 10,
          width: 28,
          height: 28
        });
        badge.appendChild(svgEl("use", { href: isWeak ? "#ico-cross" : "#ico-check" }));
        tile.appendChild(badge);
      }

      tile.addEventListener("mousedown", function (e) {
        e.preventDefault();
      });
      tile.addEventListener("click", function () {
        tile.blur();
        if (state.phase === "siege") return;
        stopTimers();
        if (state.phase === "report") {
          state.reportFocus = idx;
          renderBuild();
        } else {
          state.phase = "plan";
          state.step = idx;
          renderBuild();
        }
      });

      tile.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          tile.dispatchEvent(new MouseEvent("click"));
        }
      });

      placedG.appendChild(tile);
    });
    svg.appendChild(placedG);

    // 7. Interactive pulsing zones A, B, C during Plan phase
    if (state.phase === "plan") {
      renderPlanZonesLayer(svg, site.steps[state.step], ch[site.steps[state.step].key]);
    }

    // 8. Report failure pills OR Victory Saffron Flag
    if (isReport) {
      var res = state.results[state.siteId];
      if (res && res.bestCount === 7) {
        renderVictoryFlag(svg, site.flagPos);
      } else {
        renderFailureCallouts(svg, site, ch);
      }
    }
  }

  function renderPlanZonesLayer(svg, st, chosen) {
    var zonesG = svgEl("g", { class: "map-zones" });
    ["A", "B", "C"].forEach(function (letter) {
      var z = st.zones[letter];
      var isSel = chosen === letter;
      var g = svgEl("g", {
        class: "zone-btn" + (isSel ? " is-selected" : ""),
        tabindex: "0",
        role: "button",
        "aria-label": "Option " + letter + ": " + st.opts[letter],
        "data-zone": letter
      });

      g.appendChild(
        svgEl("circle", {
          class: "zone-ring-fill",
          cx: z.cx,
          cy: z.cy,
          r: 77.5
        })
      );
      g.appendChild(
        svgEl("circle", {
          class: "zone-ring-dash",
          cx: z.cx,
          cy: z.cy,
          r: 75.5
        })
      );

      // Step 1 on hill/coast uses standalone gate/point A/B/C circles without inner pill
      if (z.pill) {
        var pw = z.pillW || 175;
        var pillCx = Math.max(27 + pw / 2 + 8, Math.min(1217 - pw / 2 - 8, z.cx));
        var pillCy = Math.min(1018, z.cy + 104);
        g.appendChild(
          svgEl("rect", {
            class: "zone-pill-bg",
            x: pillCx - pw / 2,
            y: pillCy - 20,
            width: pw,
            height: 40,
            rx: 20
          })
        );
        var pt = svgEl("text", { class: "zone-pill-lbl", x: pillCx, y: pillCy });
        pt.textContent = z.pill;
        g.appendChild(pt);
      }

      g.appendChild(
        svgEl("circle", {
          class: "zone-circle-badge",
          cx: z.cx,
          cy: z.cy,
          r: 32
        })
      );
      var lt = svgEl("text", { class: "zone-letter", x: z.cx, y: z.cy });
      lt.textContent = letter;
      g.appendChild(lt);

      g.addEventListener("mousedown", function (e) {
        e.preventDefault();
      });
      g.addEventListener("click", function () {
        g.blur();
        chooseOption(letter);
      });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          chooseOption(letter);
        }
      });

      zonesG.appendChild(g);
    });
    svg.appendChild(zonesG);
  }

  function renderSiegeLayer(svg, site, ch, progress) {
    var siegeG = svgEl("g", { class: "map-siege" });
    var countVisible;

    if (site.id === "hill") {
      var soldiers = site.siegeTargets.soldiers;
      countVisible = Math.ceil(progress * soldiers.length);
      for (var i = 0; i < countVisible; i++) {
        var sp = soldiers[i];
        var slideOffset = (1 - Math.min(1, progress * 1.3)) * 60;
        siegeG.appendChild(
          svgEl("image", {
            href: "./assets/svg/soldier.svg",
            x: sp.x - 16,
            y: sp.y - 42 + slideOffset,
            width: 34,
            height: 54
          })
        );
      }
      if (ch.walls !== "B" && progress > 0.35) {
        siegeG.appendChild(
          svgEl("circle", {
            class: prefersReducedMotion() ? "" : "siege-flash",
            cx: site.siegeTargets.breachLine.x2,
            cy: site.siegeTargets.breachLine.y2,
            r: 22,
            fill: "#ff5522"
          })
        );
      }
    } else {
      var ships = site.siegeTargets.ships;
      countVisible = Math.ceil(progress * ships.length);
      for (var j = 0; j < countVisible; j++) {
        var sh = ships[j];
        var drift = (1 - Math.min(1, progress * 1.25)) * 75;
        var shipEl = svgEl("image", {
          href: "./assets/svg/ship.svg",
          x: sh.x - 28 - drift,
          y: sh.y - 30,
          width: 66,
          height: 62
        });
        siegeG.appendChild(shipEl);
      }
      if (!prefersReducedMotion() && progress > 0.25 && state.phase === "siege") {
        siegeG.appendChild(
          svgEl("circle", {
            class: "siege-flash",
            cx: 340,
            cy: 645,
            r: 20
          })
        );
      }
    }
    svg.appendChild(siegeG);
  }

  function renderFailureCallouts(svg, site, ch) {
    var failG = svgEl("g", { class: "map-fails" });
    site.steps.forEach(function (st, idx) {
      if (ch[st.key] === st.best) return;
      var z = st.zones[ch[st.key]];
      var fx = z.iconX + 40;
      var fy = Math.max(185, z.iconY - 18);
      var pw = Math.max(130, st.fail.length * 11 + 26);
      var px = Math.max(36 + pw / 2, Math.min(1208 - pw / 2, fx));

      var pill = svgEl("g", {
        class: "placed-tile",
        role: "button",
        tabindex: "0",
        "aria-label": st.fail
      });
      pill.appendChild(
        svgEl("rect", {
          class: "fail-pill-bg",
          x: px - pw / 2,
          y: fy - 15,
          width: pw,
          height: 30,
          rx: 15
        })
      );
      var t = svgEl("text", { class: "fail-pill-text", x: px, y: fy });
      t.textContent = st.fail;
      pill.appendChild(t);

      pill.addEventListener("click", function () {
        state.reportFocus = idx;
        renderBuild();
      });
      failG.appendChild(pill);
    });
    svg.appendChild(failG);
  }

  function renderVictoryFlag(svg, flagPos) {
    svg.appendChild(
      svgEl("image", {
        href: "./assets/svg/flag.svg",
        x: flagPos.x + 14,
        y: flagPos.y - 2,
        width: 58,
        height: 84
      })
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Screen 3: Compare                                                      */
  /* ---------------------------------------------------------------------- */
  function renderCompare() {
    var hRes = state.results.hill || { days: "-", bestCount: 0 };
    var cRes = state.results.coast || { days: "-", bestCount: 0 };

    el.cmpHillDays.textContent = String(hRes.days);
    el.cmpCoastDays.textContent = String(cRes.days);
    el.cmpHillBest.textContent = hRes.bestCount + " of 7 parts in the best place";
    el.cmpCoastBest.textContent = cRes.bestCount + " of 7 parts in the best place";

    el.compareRows.innerHTML = "";
    D.COMPARE.rows.forEach(function (row, idx) {
      var tr = document.createElement("div");
      tr.className = "compare-row";

      var partCell = document.createElement("div");
      partCell.className = "cmp-part-cell";
      partCell.appendChild(svgIcon(D.PARTS[idx].sym, 38, 38));
      var partName = document.createElement("span");
      partName.textContent = D.PARTS[idx].label;
      partCell.appendChild(partName);

      var hCell = document.createElement("div");
      hCell.className = "cmp-place-cell";
      var hOk = state.choices.hill[row.key] === D.SITES.hill.steps[idx].best;
      hCell.appendChild(svgIcon(hOk ? "ico-check" : "ico-cross", 28, 28));
      var hLbl = document.createElement("span");
      hLbl.textContent = row.hill;
      hCell.appendChild(hLbl);

      var cCell = document.createElement("div");
      cCell.className = "cmp-place-cell";
      var cOk = state.choices.coast[row.key] === D.SITES.coast.steps[idx].best;
      cCell.appendChild(svgIcon(cOk ? "ico-check" : "ico-cross", 28, 28));
      var cLbl = document.createElement("span");
      cLbl.textContent = row.coast;
      cCell.appendChild(cLbl);

      var ruleCell = document.createElement("div");
      ruleCell.className = "cmp-rule-cell";
      var pill = document.createElement("span");
      pill.className = "cmp-pill " + (row.same ? "cmp-pill--same" : "cmp-pill--diff");
      pill.textContent = row.same ? "Same idea" : "Changes with the site";
      var note = document.createElement("span");
      note.className = "cmp-note";
      note.textContent = row.note;
      ruleCell.appendChild(pill);
      ruleCell.appendChild(note);

      tr.appendChild(partCell);
      tr.appendChild(hCell);
      tr.appendChild(cCell);
      tr.appendChild(ruleCell);
      el.compareRows.appendChild(tr);
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Public Hook for Help Tour & Boot                                       */
  /* ---------------------------------------------------------------------- */
  window.WG295_APP = {
    getState: function () {
      return {
        screen: state.screen,
        siteId: state.siteId,
        phase: state.phase,
        step: state.step
      };
    }
  };

  function boot() {
    cacheDom();
    initHomeStatic();
    bindEvents();
    applyScale();
    goScreen("home");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
