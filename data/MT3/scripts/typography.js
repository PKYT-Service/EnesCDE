/* ==========================================================================
   M3·PARADOXE — Kinetic Variable Typography Engine & 30-Style Scale
   Combines Fraunces (WONK/SOFT/opsz/wght), Roboto Flex (wght/wdth/GRAD/slnt),
   and Bricolage Grotesque with spring-interpolated axis modulation.
   ========================================================================== */

(function (global) {
  "use strict";

  const M3 = (global.M3Expressive = global.M3Expressive || {});

  const PARADOX_PRESETS = [
    "L’asymétrie est la politesse de l’âme",
    "Illogique à la vue, évident au cœur",
    "La forme obéit à l’émotion pure",
    "Équilibre instable, grâce mathématique"
  ];

  const TYPE_SCALE_ROLES = [
    { role: "Display Large", base: "57px · w400 · Roboto Flex", emph: "57px · w700 · Fraunces WONK", sample: "Éclat" },
    { role: "Display Medium", base: "45px · w400 · Roboto Flex", emph: "45px · w680 · wdth 125", sample: "Tension" },
    { role: "Display Small", base: "36px · w400 · Roboto Flex", emph: "36px · w650 · SOFT 100", sample: "Pouls" },
    { role: "Headline Large", base: "32px · w400 · Roboto Flex", emph: "32px · w740 · WONK 1", sample: "Paradoxe" },
    { role: "Headline Medium", base: "28px · w400 · Roboto Flex", emph: "28px · w700 · wdth 118", sample: "Ressort" },
    { role: "Headline Small", base: "24px · w400 · Roboto Flex", emph: "24px · w660 · Italique", sample: "Courbe" },
    { role: "Title Large", base: "22px · w420 · Roboto Flex", emph: "22px · w700 · GRAD 40", sample: "Hiérarchie" },
    { role: "Title Medium", base: "16px · w500 · Roboto Flex", emph: "16px · w720 · wdth 112", sample: "Contraste" },
    { role: "Title Small", base: "14px · w500 · Roboto Flex", emph: "14px · w700 · Bricolage", sample: "Vitesse 4×" },
    { role: "Body Large", base: "16px · w400 · Roboto Flex", emph: "16px · w560 · opsz 18", sample: "Lisibilité vivante" },
    { role: "Body Medium", base: "14px · w400 · Roboto Flex", emph: "14px · w540 · SOFT 40", sample: "Rythme tactile" },
    { role: "Body Small", base: "12px · w400 · Roboto Flex", emph: "12px · w550 · Mono Accent", sample: "46 études UX" },
    { role: "Label Large", base: "14px · w500 · Roboto Flex", emph: "14px · w760 · wdth 122", sample: "Explorer" },
    { role: "Label Medium", base: "12px · w500 · Roboto Flex", emph: "12px · w720 · Caps", sample: "Spatial" },
    { role: "Label Small", base: "11px · w500 · Roboto Flex", emph: "11px · w740 · Token", sample: "M3E · 2025" }
  ];

  /**
   * Hero pointer-driven kinetic glyphs using zero-reflow GRAD/SOFT/wght/transform
   * spring modulation + live telemetry readout.
   */
  function initHeroKineticType() {
    const monument = document.getElementById("hero-monument");
    if (!monument) return;

    const glyphs = Array.from(monument.querySelectorAll(".kinetic-glyph"));
    const telWght = document.getElementById("tel-wght");
    const telWdth = document.getElementById("tel-wdth");
    const telWonk = document.getElementById("tel-wonk");
    const telSoft = document.getElementById("tel-soft");

    const states = glyphs.map((el, idx) => {
      const mode = el.dataset.voice || "flex";
      const baseWght = mode === "serif" ? 400 : mode === "condensed" ? 900 : mode === "quirk" ? 760 : 780;
      const baseWdth = mode === "condensed" ? 48 : mode === "quirk" ? 84 : 132;
      return {
        el,
        mode,
        idx,
        baseWght,
        baseWdth,
        wght: new M3.Spring1D(baseWght, { stiffness: 420, dampingRatio: 0.62 }),
        wdth: new M3.Spring1D(baseWdth, { stiffness: 380, dampingRatio: 0.65 }),
        soft: new M3.Spring1D(90, { stiffness: 360, dampingRatio: 0.68 }),
        lift: new M3.Spring1D(0, { stiffness: 520, dampingRatio: 0.6 }),
        tilt: new M3.Spring1D(0, { stiffness: 460, dampingRatio: 0.58 })
      };
    });

    let pointerActive = false;
    let isHeroVisible = true;
    let px = 0;
    let py = 0;
    let rafId = null;
    let lastTime = performance.now();
    let ambientPhase = 0;

    function updateTelemetry(sampleState) {
      if (!sampleState) return;
      if (telWght) telWght.textContent = Math.round(sampleState.wght.value);
      if (telWdth) telWdth.textContent = Math.round(sampleState.wdth.value);
      if (telSoft) telSoft.textContent = Math.round(sampleState.soft.value);
      if (telWonk) telWonk.textContent = sampleState.lift.value < -3 ? "1.00" : "0.85";
    }

    function scheduleTick() {
      if (!rafId && isHeroVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      if (!isHeroVisible) {
        rafId = null;
        return;
      }
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      ambientPhase += dt * 1.4;

      let activeCount = 0;
      let leadState = states[0];
      let maxEnergy = -1;

      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        if (pointerActive) {
          const rect = s.el.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dist = Math.hypot(px - cx, py - cy);
          const influence = Math.max(0, 1 - dist / 240);
          const eased = influence * influence;

          if (eased > maxEnergy) {
            maxEnergy = eased;
            leadState = s;
          }

          if (s.mode === "serif") {
            s.wght.setTarget(400 + eased * 440);
            s.soft.setTarget(90 - eased * 75);
          } else if (s.mode === "condensed") {
            s.wght.setTarget(900 - eased * 320);
            s.wdth.setTarget(48 + eased * 98);
          } else if (s.mode === "quirk") {
            s.wght.setTarget(760 - eased * 340);
            s.wdth.setTarget(84 + eased * 16);
          } else {
            s.wght.setTarget(780 + eased * 180);
            s.wdth.setTarget(132 - eased * 64);
          }
          s.lift.setTarget(-eased * 14);
          s.tilt.setTarget((i % 2 === 0 ? -1 : 1) * eased * 7);
        } else {
          // Subtle living idle breath
          const breath = Math.sin(ambientPhase + i * 0.55) * 0.5 + 0.5;
          s.wght.setTarget(s.baseWght + breath * 45);
          s.wdth.setTarget(s.baseWdth + (s.mode === "serif" ? 0 : (breath - 0.5) * 10));
          s.soft.setTarget(90);
          s.lift.setTarget(0);
          s.tilt.setTarget(0);
        }

        const m1 = s.wght.step(dt);
        const m2 = s.wdth.step(dt);
        const m3 = s.soft.step(dt);
        const m4 = s.lift.step(dt);
        const m5 = s.tilt.step(dt);
        if (m1 || m2 || m3 || m4 || m5) activeCount++;

        if (s.mode === "serif") {
          s.el.style.fontVariationSettings =
            `"wght" ${s.wght.value.toFixed(0)}, "opsz" 144, "SOFT" ${s.soft.value.toFixed(0)}, "WONK" 1`;
        } else if (s.mode === "quirk") {
          s.el.style.fontVariationSettings =
            `"wght" ${Math.min(800, Math.max(200, s.wght.value)).toFixed(0)}, "wdth" ${Math.min(100, Math.max(75, s.wdth.value)).toFixed(0)}, "opsz" 96`;
        } else {
          s.el.style.fontVariationSettings =
            `"wght" ${s.wght.value.toFixed(0)}, "wdth" ${s.wdth.value.toFixed(0)}, "opsz" 144, "GRAD" 25`;
        }
        s.el.style.transform =
          `translate3d(0, ${s.lift.value.toFixed(2)}px, 0) rotate(${s.tilt.value.toFixed(2)}deg)`;
      }

      updateTelemetry(leadState);

      if (pointerActive || activeCount > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    monument.addEventListener("pointermove", (e) => {
      pointerActive = true;
      px = e.clientX;
      py = e.clientY;
      scheduleTick();
    });

    monument.addEventListener("pointerleave", () => {
      pointerActive = false;
      scheduleTick();
    });

    // Click any glyph for an immediate elastic spring kick
    monument.addEventListener("click", (e) => {
      const target = e.target.closest(".kinetic-glyph");
      if (!target) return;
      const idx = states.findIndex((s) => s.el === target);
      if (idx >= 0) {
        states[idx].lift.impulse(-420);
        states[idx].tilt.impulse((idx % 2 === 0 ? 1 : -1) * 190);
        states[idx].wdth.impulse(380);
        scheduleTick();
      }
    });

    if ("IntersectionObserver" in global) {
      const visObs = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
          if (isHeroVisible) scheduleTick();
        },
        { threshold: 0.01 }
      );
      visObs.observe(monument);
    }

    // Gentle initial ambient trigger
    scheduleTick();
  }

  /**
   * Hero Right Card: Live Typographic Pulse Specimen
   */
  function initPulseCard() {
    const wordEl = document.getElementById("pulse-specimen-word");
    const subEl = document.getElementById("pulse-specimen-sub");
    const valWght = document.getElementById("pulse-val-wght");
    const valWdth = document.getElementById("pulse-val-wdth");
    const valSlnt = document.getElementById("pulse-val-slnt");
    const valGrad = document.getElementById("pulse-val-grad");
    const barWght = document.getElementById("pulse-bar-wght");
    const barWdth = document.getElementById("pulse-bar-wdth");
    const barSlnt = document.getElementById("pulse-bar-slnt");
    const barGrad = document.getElementById("pulse-bar-grad");
    const triggerBtn = document.getElementById("pulse-next-btn");

    if (!wordEl) return;

    const states = [
      { word: "PARADOXE", sub: "Tension large · Spatial Overshoot", wght: 880, wdth: 146, slnt: -8, grad: 70 },
      { word: "ÉLASTIQUE", sub: "Compression fine · Garde l’impact", wght: 340, wdth: 52, slnt: 0, grad: -40 },
      { word: "ÉMOTION", sub: "Grade élevé sans décalage de chasse", wght: 960, wdth: 105, slnt: -10, grad: 130 },
      { word: "EXPRESSIF", sub: "Équilibre Google M3 · 18 000 sujets", wght: 640, wdth: 126, slnt: -4, grad: 20 }
    ];

    let idx = 0;
    const spWght = new M3.Spring1D(states[0].wght, M3.MOTION_SCHEMES.expressive.spatial.slow);
    const spWdth = new M3.Spring1D(states[0].wdth, M3.MOTION_SCHEMES.expressive.spatial.default);
    const spSlnt = new M3.Spring1D(states[0].slnt, M3.MOTION_SCHEMES.expressive.spatial.default);
    const spGrad = new M3.Spring1D(states[0].grad, M3.MOTION_SCHEMES.expressive.effects.default);

    function applyState(nextIdx) {
      idx = nextIdx % states.length;
      const s = states[idx];
      wordEl.textContent = s.word;
      if (subEl) subEl.textContent = s.sub;
      spWght.setTarget(s.wght);
      spWdth.setTarget(s.wdth);
      spSlnt.setTarget(s.slnt);
      spGrad.setTarget(s.grad);
      startLoop();
    }

    let raf = null;
    let last = performance.now();

    function startLoop() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function frame(now) {
      const dt = (now - last) / 1000;
      last = now;
      const active =
        spWght.step(dt) | spWdth.step(dt) | spSlnt.step(dt) | spGrad.step(dt);

      const w = spWght.value;
      const wd = spWdth.value;
      const sl = spSlnt.value;
      const gr = spGrad.value;

      wordEl.style.fontVariationSettings =
        `"wght" ${w.toFixed(0)}, "wdth" ${wd.toFixed(0)}, "slnt" ${sl.toFixed(1)}, "GRAD" ${gr.toFixed(0)}, "opsz" 96`;

      if (valWght) valWght.textContent = Math.round(w);
      if (valWdth) valWdth.textContent = `${Math.round(wd)}%`;
      if (valSlnt) valSlnt.textContent = `${sl.toFixed(1)}°`;
      if (valGrad) valGrad.textContent = Math.round(gr);

      if (barWght) barWght.style.width = `${((w - 100) / 900) * 100}%`;
      if (barWdth) barWdth.style.width = `${((wd - 25) / 126) * 100}%`;
      if (barSlnt) barSlnt.style.width = `${(Math.abs(sl) / 10) * 100}%`;
      if (barGrad) barGrad.style.width = `${((gr + 200) / 350) * 100}%`;

      if (active) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = null;
      }
    }

    if (triggerBtn) {
      triggerBtn.addEventListener("click", () => applyState(idx + 1));
    }

    const timer = setInterval(() => {
      if (!document.hidden) applyState(idx + 1);
    }, 3800);

    // Pause auto-cycle when interacting directly with specimen stage
    wordEl.parentElement.addEventListener("click", () => {
      clearInterval(timer);
      applyState(idx + 1);
    });

    applyState(0);
  }

  /**
   * Section II: Interactive Foundry ("Fonderie Cinétique M3·PARADOXE")
   */
  function initFoundry() {
    const output = document.getElementById("foundry-output");
    const input = document.getElementById("foundry-text-input");
    const presetRow = document.getElementById("foundry-phrase-presets");
    const modeBtns = Array.from(document.querySelectorAll("[data-foundry-mode]"));
    const kickBtn = document.getElementById("foundry-kick-btn");

    const sliders = {
      wght: document.getElementById("axis-wght"),
      wdth: document.getElementById("axis-wdth"),
      soft: document.getElementById("axis-soft"),
      wonk: document.getElementById("axis-wonk"),
      slnt: document.getElementById("axis-slnt")
    };

    const labels = {
      wght: document.getElementById("val-axis-wght"),
      wdth: document.getElementById("val-axis-wdth"),
      soft: document.getElementById("val-axis-soft"),
      wonk: document.getElementById("val-axis-wonk"),
      slnt: document.getElementById("val-axis-slnt")
    };

    if (!output) return;

    let currentMode = "paradox";
    let currentText = PARADOX_PRESETS[0];

    const springs = {
      wght: new M3.Spring1D(620, M3.MOTION_SCHEMES.expressive.spatial.default),
      wdth: new M3.Spring1D(115, M3.MOTION_SCHEMES.expressive.spatial.default),
      soft: new M3.Spring1D(85, M3.MOTION_SCHEMES.expressive.spatial.default),
      wonk: new M3.Spring1D(1, M3.MOTION_SCHEMES.expressive.effects.fast),
      slnt: new M3.Spring1D(-4, M3.MOTION_SCHEMES.expressive.spatial.default)
    };

    let charSpans = [];
    let rafId = null;
    let isFoundryVisible = true;
    let last = performance.now();
    let waveTime = 0;

    function buildCharacters(text) {
      output.innerHTML = "";
      charSpans = [];
      const words = text.split(" ");
      words.forEach((word, wIdx) => {
        const wordWrap = document.createElement("span");
        wordWrap.style.display = "inline-block";
        wordWrap.style.whiteSpace = "nowrap";
        wordWrap.style.marginRight = wIdx < words.length - 1 ? "0.26em" : "0";

        Array.from(word).forEach((ch, cIdx) => {
          const span = document.createElement("span");
          span.textContent = ch;
          span.style.display = "inline-block";
          span.dataset.gidx = String(charSpans.length);
          span.dataset.widx = String(wIdx);
          span.dataset.cidx = String(cIdx);
          wordWrap.appendChild(span);
          charSpans.push(span);
        });

        output.appendChild(wordWrap);
      });
      startRenderLoop();
    }

    function renderCharacters(tWave) {
      const w = springs.wght.value;
      const wd = springs.wdth.value;
      const sf = springs.soft.value;
      const wn = springs.wonk.value > 0.5 ? 1 : 0;
      const sl = springs.slnt.value;

      for (let i = 0; i < charSpans.length; i++) {
        const sp = charSpans[i];
        const wIdx = Number(sp.dataset.widx);
        const phase = tWave * 2.1 + i * 0.48;
        const osc = Math.sin(phase);

        if (currentMode === "paradox") {
          // Illogical yet classy alternation: odd words / select vowels use WONK editorial italic;
          // strong architectural consonants pull stretched/condensed Roboto Flex!
          const isEditorial = (wIdx % 2 === 1) || (i % 5 === 1);
          if (isEditorial) {
            sp.style.fontFamily = "var(--font-editorial)";
            sp.style.fontStyle = "italic";
            sp.style.color = "var(--md-sys-color-primary)";
            sp.style.fontVariationSettings =
              `"wght" ${Math.min(900, Math.max(200, w - 80 + osc * 90)).toFixed(0)}, "opsz" 144, "SOFT" ${sf.toFixed(0)}, "WONK" ${wn}`;
          } else {
            sp.style.fontFamily = "var(--font-flex)";
            sp.style.fontStyle = "normal";
            sp.style.color = "var(--md-sys-color-on-surface)";
            const localWdth = i % 3 === 0 ? Math.min(151, wd + 24) : Math.max(45, wd - 40);
            sp.style.fontVariationSettings =
              `"wght" ${w.toFixed(0)}, "wdth" ${localWdth.toFixed(0)}, "slnt" ${sl.toFixed(1)}, "opsz" 144`;
          }
          sp.style.transform = `translateY(${(osc * 2.5).toFixed(2)}px)`;
        } else if (currentMode === "elastic") {
          sp.style.fontFamily = "var(--font-flex)";
          sp.style.fontStyle = "normal";
          sp.style.color = i % 4 === 0 ? "var(--md-sys-color-primary)" : "var(--md-sys-color-on-surface)";
          const localWdth = Math.min(151, Math.max(30, wd + osc * 45));
          const localWght = Math.min(1000, Math.max(150, w + Math.cos(phase) * 260));
          sp.style.fontVariationSettings =
            `"wght" ${localWght.toFixed(0)}, "wdth" ${localWdth.toFixed(0)}, "slnt" ${sl.toFixed(1)}, "opsz" 144`;
          sp.style.transform = "none";
        } else if (currentMode === "softwonk") {
          sp.style.fontFamily = "var(--font-editorial)";
          sp.style.fontStyle = i % 2 === 0 ? "italic" : "normal";
          sp.style.color = i % 2 === 0 ? "var(--md-sys-color-tertiary)" : "var(--md-sys-color-on-surface)";
          const localSoft = Math.min(100, Math.max(0, sf + osc * 35));
          sp.style.fontVariationSettings =
            `"wght" ${Math.min(900, Math.max(150, w + osc * 160)).toFixed(0)}, "opsz" 144, "SOFT" ${localSoft.toFixed(0)}, "WONK" ${wn}`;
          sp.style.transform = `rotate(${(osc * 2.8).toFixed(2)}deg)`;
        } else {
          // Quirk mode: Bricolage + Editorial collision
          const useBricolage = i % 2 === 0;
          sp.style.fontFamily = useBricolage ? "var(--font-quirk)" : "var(--font-editorial)";
          sp.style.fontStyle = useBricolage ? "normal" : "italic";
          sp.style.color = useBricolage ? "var(--md-sys-color-on-surface)" : "var(--md-sys-color-primary)";
          sp.style.fontVariationSettings = useBricolage
            ? `"wght" ${Math.min(800, Math.max(200, w)).toFixed(0)}, "wdth" ${Math.min(100, Math.max(75, wd * 0.82)).toFixed(0)}, "opsz" 96`
            : `"wght" ${Math.min(900, Math.max(200, w)).toFixed(0)}, "SOFT" ${sf.toFixed(0)}, "WONK" ${wn}, "opsz" 96`;
          sp.style.transform = `translateY(${((i % 2 === 0 ? -1 : 1) * 2.5).toFixed(1)}px)`;
        }
      }
    }

    function startRenderLoop() {
      if (!rafId && isFoundryVisible) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      if (!isFoundryVisible) {
        rafId = null;
        return;
      }
      const dt = (now - last) / 1000;
      last = now;
      waveTime += dt;

      springs.wght.step(dt);
      springs.wdth.step(dt);
      springs.soft.step(dt);
      springs.wonk.step(dt);
      springs.slnt.step(dt);

      if (labels.wght) labels.wght.textContent = Math.round(springs.wght.value);
      if (labels.wdth) labels.wdth.textContent = `${Math.round(springs.wdth.value)}%`;
      if (labels.soft) labels.soft.textContent = Math.round(springs.soft.value);
      if (labels.wonk) labels.wonk.textContent = springs.wonk.value > 0.5 ? "1 (Activé)" : "0";
      if (labels.slnt) labels.slnt.textContent = `${springs.slnt.value.toFixed(1)}°`;

      renderCharacters(waveTime);
      rafId = requestAnimationFrame(tick);
    }

    // Wire sliders
    Object.keys(sliders).forEach((key) => {
      const el = sliders[key];
      if (!el) return;
      el.addEventListener("input", () => {
        springs[key].setTarget(parseFloat(el.value));
      });
    });

    // Wire mode chips
    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        modeBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        currentMode = btn.dataset.foundryMode;
        springs.wght.impulse(180);
        springs.wdth.impulse(-90);
      });
    });

    // Wire phrase presets
    if (presetRow) {
      PARADOX_PRESETS.forEach((phrase, i) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip-btn" + (i === 0 ? " is-active" : "");
        chip.textContent = `Phrase ${i + 1}`;
        chip.addEventListener("click", () => {
          presetRow.querySelectorAll(".chip-btn").forEach((c) => c.classList.remove("is-active"));
          chip.classList.add("is-active");
          currentText = phrase;
          if (input) input.value = phrase;
          buildCharacters(phrase);
          springs.wdth.impulse(140);
        });
        presetRow.appendChild(chip);
      });
    }

    if (input) {
      input.value = currentText;
      input.addEventListener("input", () => {
        const val = input.value.trim();
        buildCharacters(val || "PARADOXE");
      });
    }

    if (kickBtn) {
      kickBtn.addEventListener("click", () => {
        springs.wght.impulse(850);
        springs.wdth.impulse(-380);
        springs.soft.impulse(-240);
        springs.slnt.impulse(-40);
      });
    }

    if ("IntersectionObserver" in global) {
      const foundryObs = new IntersectionObserver(
        (entries) => {
          isFoundryVisible = entries[0].isIntersecting;
          if (isFoundryVisible) startRenderLoop();
        },
        { threshold: 0.01 }
      );
      foundryObs.observe(output);
    }

    buildCharacters(currentText);
  }

  /**
   * Builds the 30-style M3 Expressive Type Scale Grid (15 Baseline vs 15 Emphasized)
   */
  function initTypeScale30() {
    const grid = document.getElementById("scale-30-grid");
    const filterBtns = Array.from(document.querySelectorAll("[data-scale-view]"));
    if (!grid) return;

    function render(view) {
      grid.innerHTML = "";
      TYPE_SCALE_ROLES.forEach((item) => {
        const card = document.createElement("article");
        card.className = "scale-role-card";

        const meta = document.createElement("div");
        meta.className = "scale-role-meta";
        meta.innerHTML = `<span>${item.role}</span><span>${view === "baseline" ? "15 Baseline" : "15 Emphasized"}</span>`;
        card.appendChild(meta);

        if (view === "both" || view === "baseline") {
          const baseEl = document.createElement("div");
          baseEl.className = "scale-sample-base";
          baseEl.textContent = item.sample;
          card.appendChild(baseEl);

          const specBase = document.createElement("div");
          specBase.className = "scale-role-meta";
          specBase.textContent = `Baseline · ${item.base}`;
          card.appendChild(specBase);
        }

        if (view === "both" || view === "emphasized") {
          const emphEl = document.createElement("div");
          emphEl.className = "scale-sample-emph";
          emphEl.textContent = item.sample;
          card.appendChild(emphEl);

          const specEmph = document.createElement("div");
          specEmph.className = "scale-role-meta";
          specEmph.textContent = `Emphasized · ${item.emph}`;
          card.appendChild(specEmph);
        }

        grid.appendChild(card);
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        render(btn.dataset.scaleView);
      });
    });

    render("both");
  }

  M3.initHeroKineticType = initHeroKineticType;
  M3.initPulseCard = initPulseCard;
  M3.initFoundry = initFoundry;
  M3.initTypeScale30 = initTypeScale30;
})(window);
