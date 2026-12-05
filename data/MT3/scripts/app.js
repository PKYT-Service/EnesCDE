/* ==========================================================================
   M3·PARADOXE — Application Orchestrator
   Drives theme palettes, Material You Seed Hue synthesizer, Sterile vs
   Expressive comparator, interactive Spring Physics arena, 35-Shape
   morphing stage, and responsive scroll choreography.
   ========================================================================== */

(function (global) {
  "use strict";

  const M3 = (global.M3Expressive = global.M3Expressive || {});

  /**
   * Smoothly animates SVG shape morphing between any two shapes from M3.SHAPES_MAP
   */
  function createShapeMorpher(pathEl, initialId = "SoftBurst", springConfig) {
    let fromPts = M3.SHAPES_MAP[initialId].points;
    let toPts = fromPts;
    let currentId = initialId;
    const progress = new M3.Spring1D(
      1,
      springConfig || { stiffness: 460, dampingRatio: 0.6 }
    );
    let raf = null;
    let last = performance.now();

    function draw() {
      const t = progress.value;
      const pts = M3.interpolatePoints(fromPts, toPts, t);
      pathEl.setAttribute("d", M3.pointsToSmoothPath(pts));
    }

    function stepLoop(now) {
      const dt = (now - last) / 1000;
      last = now;
      const active = progress.step(dt);
      draw();
      if (active) {
        raf = requestAnimationFrame(stepLoop);
      } else {
        raf = null;
      }
    }

    draw();

    return {
      getCurrentId: () => currentId,
      morphTo(nextId) {
        if (!M3.SHAPES_MAP[nextId] || nextId === currentId) return;
        fromPts = M3.interpolatePoints(fromPts, toPts, progress.value);
        toPts = M3.SHAPES_MAP[nextId].points;
        currentId = nextId;
        progress.snap(0);
        progress.setTarget(1);
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(stepLoop);
        }
      }
    };
  }

  /**
   * Top Dock Brand Badge + Hero Inline Morphing Shapes
   */
  function initInlineMorphShapes() {
    const cycle = ["SoftBurst", "Cookie9Sided", "Clover4Leaf", "Flower", "Pill", "Heart", "VerySunny"];

    const brandPath = document.getElementById("brand-morph-path");
    if (brandPath) {
      const morpher = createShapeMorpher(brandPath, "SoftBurst");
      let i = 0;
      setInterval(() => {
        if (document.hidden) return;
        i = (i + 1) % cycle.length;
        morpher.morphTo(cycle[i]);
      }, 2800);
    }

    const heroShapeBtn = document.getElementById("hero-inline-shape");
    const heroShapePath = document.getElementById("hero-inline-shape-path");
    if (heroShapeBtn && heroShapePath) {
      const morpher = createShapeMorpher(heroShapePath, "Clover4Leaf", {
        stiffness: 380,
        dampingRatio: 0.56
      });
      let idx = 0;
      const heroCycle = ["Clover4Leaf", "SoftBurst", "Flower", "Cookie7Sided", "Heart", "Boom"];
      heroShapeBtn.addEventListener("click", () => {
        idx = (idx + 1) % heroCycle.length;
        morpher.morphTo(heroCycle[idx]);
      });
    }
  }

  /**
   * Theme Preset Switcher + Sterile vs Expressive Mode Toggle
   */
  function initThemeAndMode() {
    const swatches = Array.from(document.querySelectorAll("[data-theme-preset]"));
    const root = document.documentElement;
    const customVars = [
      "--md-sys-color-primary",
      "--md-sys-color-on-primary",
      "--md-sys-color-primary-container",
      "--md-sys-color-on-primary-container",
      "--md-sys-color-tertiary",
      "--md-sys-color-on-tertiary",
      "--md-sys-color-tertiary-container",
      "--md-sys-color-on-tertiary-container",
      "--md-sys-color-surface-container-low",
      "--md-sys-color-surface-container",
      "--md-sys-color-surface-container-high",
      "--md-sys-color-surface-container-highest",
      "--md-sys-color-glass",
      "--md-sys-color-background",
      "--md-sys-color-surface"
    ];

    function clearCustomTokens() {
      customVars.forEach((v) => root.style.removeProperty(v));
    }

    swatches.forEach((btn) => {
      btn.addEventListener("click", () => {
        clearCustomTokens();
        const preset = btn.dataset.themePreset;
        if (preset === "obsidian-coral") {
          root.removeAttribute("data-theme");
        } else {
          root.setAttribute("data-theme", preset);
        }
        swatches.forEach((s) => s.setAttribute("aria-pressed", String(s === btn)));
        document.dispatchEvent(new CustomEvent("m3-theme-changed"));
      });
    });

    const paradoxBtn = document.getElementById("paradox-mode-toggle");
    const paradoxLabel = document.getElementById("paradox-mode-label");
    if (paradoxBtn) {
      paradoxBtn.addEventListener("click", () => {
        const isSterile = document.body.classList.toggle("is-sterile-mode");
        paradoxBtn.setAttribute("aria-pressed", String(!isSterile));
        if (paradoxLabel) {
          paradoxLabel.textContent = isSterile ? "LOGIQUE FROIDE (2018)" : "PARADOXE M3E ACTIF";
        }
      });
    }
  }

  /**
   * Section I: Interactive Sterile vs Expressive Research Comparator
   */
  function initComparator() {
    const slider = document.getElementById("comp-slider");
    const stage = document.getElementById("comparator-stage");
    const pctLabel = document.getElementById("comp-pct-label");
    const badgeEl = document.getElementById("comp-mock-badge");
    const speedMetric = document.getElementById("comp-speed-metric");
    const emotionMetric = document.getElementById("comp-emotion-metric");
    const ctaBtn = document.getElementById("comp-mock-cta");

    if (!slider || !stage) return;

    const spring = new M3.Spring1D(1, M3.MOTION_SCHEMES.expressive.spatial.default);
    let raf = null;
    let last = performance.now();

    function applyValue(v) {
      stage.style.setProperty("--comp-expressive", v.toFixed(3));
      const pct = Math.round(v * 100);
      if (pctLabel) pctLabel.textContent = `${pct}% Expressif`;
      if (badgeEl) {
        badgeEl.textContent = pct < 35 ? "INTERFACE UNIFORME" : pct < 75 ? "HIÉRARCHIE ÉMERGENTE" : "M3 EXPRESSIVE · ACTIF";
      }
      if (speedMetric) {
        const mult = (1 + v * 3).toFixed(1);
        speedMetric.textContent = `Détection visuelle : ${mult}× plus rapide`;
      }
      if (emotionMetric) {
        const aff = Math.round(28 + v * 59);
        emotionMetric.textContent = `Résonance émotionnelle (18–24 ans) : ${aff}%`;
      }
      if (ctaBtn) {
        ctaBtn.textContent = v > 0.5 ? "Ressentir l'action →" : "Valider";
      }
    }

    function tick(now) {
      const dt = (now - last) / 1000;
      last = now;
      const active = spring.step(dt);
      applyValue(Math.max(0, Math.min(1.15, spring.value)));
      if (active) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }

    slider.addEventListener("input", () => {
      spring.setTarget(parseFloat(slider.value) / 100);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });

    applyValue(1);
  }

  /**
   * Section III: Interactive Spring Physics Arena & Live Canvas Waveform
   */
  function initSpringLab() {
    const arena = document.getElementById("spring-arena");
    const puck = document.getElementById("spring-puck");
    const puckPath = document.getElementById("spring-puck-path");
    const canvas = document.getElementById("spring-waveform-canvas");
    const presetBtns = Array.from(document.querySelectorAll("[data-spring-preset]"));
    const stiffnessInput = document.getElementById("spring-stiffness");
    const dampingInput = document.getElementById("spring-damping");
    const stiffnessVal = document.getElementById("val-spring-stiffness");
    const dampingVal = document.getElementById("val-spring-damping");
    const interruptBtn = document.getElementById("spring-interrupt-btn");

    if (!arena || !puck || !canvas) return;

    if (puckPath && M3.SHAPES_MAP.SoftBurst) {
      puckPath.setAttribute("d", M3.pointsToSmoothPath(M3.SHAPES_MAP.SoftBurst.points));
    }

    const pos = new M3.Spring2D(0, 0, { stiffness: 680, dampingRatio: 0.62 });
    const scaleSpring = new M3.Spring1D(1, { stiffness: 700, dampingRatio: 0.58 });
    const ctx = canvas.getContext("2d");

    let dragging = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let prevDragX = 0;
    let prevDragY = 0;
    let dragVx = 0;
    let dragVy = 0;
    let raf = null;
    let last = performance.now();

    function drawWaveform() {
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      const w = arena.clientWidth;
      const h = arena.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const style = getComputedStyle(document.documentElement);
      const primaryColor = style.getPropertyValue("--md-sys-color-primary").trim() || "#ff9b7d";
      const outlineColor = style.getPropertyValue("--md-sys-color-outline-variant").trim() || "rgba(255,255,255,0.16)";

      // Baseline horizontal target line
      const midY = h * 0.5;
      ctx.strokeStyle = outlineColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Theoretical step response curve
      const samples = M3.sampleSpringCurve(pos.x.stiffness, pos.x.dampingRatio, 1.35, 160);
      const baseLineY = h * 0.78;
      const targetLineY = h * 0.28;

      ctx.strokeStyle = primaryColor;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const x = (i / (samples.length - 1)) * w;
        const y = baseLineY + (targetLineY - baseLineY) * samples[i];
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    function startPhysicsLoop() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      let active = false;
      if (!dragging) {
        active = pos.step(dt) | scaleSpring.step(dt);
      } else {
        active = scaleSpring.step(dt);
      }

      const rot = Math.max(-28, Math.min(28, pos.x.velocity * 0.018));
      const sc = scaleSpring.value;
      puck.style.transform = `translate3d(${pos.x.value.toFixed(2)}px, ${pos.y.value.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;

      if (dragging || active) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = null;
      }
    }

    arena.addEventListener("pointerdown", (e) => {
      dragging = true;
      arena.setPointerCapture(e.pointerId);
      const rect = arena.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      dragOffsetX = e.clientX - centerX - pos.x.value;
      dragOffsetY = e.clientY - centerY - pos.y.value;
      prevDragX = pos.x.value;
      prevDragY = pos.y.value;
      scaleSpring.setTarget(1.16);
      startPhysicsLoop();
    });

    arena.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const rect = arena.getBoundingClientRect();
      const maxDx = rect.width * 0.42;
      const maxDy = rect.height * 0.38;
      const nx = Math.max(-maxDx, Math.min(maxDx, e.clientX - (rect.left + rect.width / 2) - dragOffsetX));
      const ny = Math.max(-maxDy, Math.min(maxDy, e.clientY - (rect.top + rect.height / 2) - dragOffsetY));
      dragVx = (nx - prevDragX) * 35;
      dragVy = (ny - prevDragY) * 35;
      prevDragX = nx;
      prevDragY = ny;
      pos.snap(nx, ny);
    });

    function releaseDrag() {
      if (!dragging) return;
      dragging = false;
      pos.setTarget(0, 0);
      pos.impulse(dragVx * 0.45, dragVy * 0.45);
      scaleSpring.setTarget(1);
      startPhysicsLoop();
    }

    arena.addEventListener("pointerup", releaseDrag);
    arena.addEventListener("pointercancel", releaseDrag);

    function applyConfig(stiffness, dampingRatio) {
      pos.configure({ stiffness, dampingRatio });
      if (stiffnessInput) stiffnessInput.value = stiffness;
      if (dampingInput) dampingInput.value = dampingRatio;
      if (stiffnessVal) stiffnessVal.textContent = Math.round(stiffness);
      if (dampingVal) dampingVal.textContent = Number(dampingRatio).toFixed(2);
      drawWaveform();
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        presetBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const key = btn.dataset.springPreset;
        const map = {
          "exp-spatial": M3.MOTION_SCHEMES.expressive.spatial.default,
          "exp-slow": M3.MOTION_SCHEMES.expressive.spatial.slow,
          "std-spatial": M3.MOTION_SCHEMES.standard.spatial.default,
          "effects": M3.MOTION_SCHEMES.expressive.effects.default
        };
        const cfg = map[key] || M3.MOTION_SCHEMES.expressive.spatial.default;
        applyConfig(cfg.stiffness, cfg.dampingRatio);
        pos.snap(115, -55);
        pos.setTarget(0, 0);
        startPhysicsLoop();
      });
    });

    if (stiffnessInput) {
      stiffnessInput.addEventListener("input", () => {
        applyConfig(parseFloat(stiffnessInput.value), pos.x.dampingRatio);
      });
    }

    if (dampingInput) {
      dampingInput.addEventListener("input", () => {
        applyConfig(pos.x.stiffness, parseFloat(dampingInput.value));
      });
    }

    if (interruptBtn) {
      interruptBtn.addEventListener("click", () => {
        // Kick mid-flight to showcase spring interruptibility
        const dir = pos.x.value >= 0 ? -1 : 1;
        pos.impulse(dir * 1850, (Math.random() - 0.5) * 1400);
        scaleSpring.snap(1.25);
        scaleSpring.setTarget(1);
        startPhysicsLoop();
      });
    }

    document.addEventListener("m3-theme-changed", drawWaveform);
    global.addEventListener("resize", drawWaveform);
    drawWaveform();
  }

  /**
   * Section IV: 35 Shapes Interactive Morphing Gallery
   */
  function initShapesGallery() {
    const grid = document.getElementById("shapes-grid");
    const stageWrap = document.getElementById("morph-svg-wrap");
    const mainPath = document.getElementById("morph-main-path");
    const titleEl = document.getElementById("morph-shape-title");
    const descEl = document.getElementById("morph-shape-desc");
    const autoBtn = document.getElementById("shapes-autocycle-btn");

    if (!grid || !mainPath) return;

    const morpher = createShapeMorpher(mainPath, "SoftBurst", {
      stiffness: 420,
      dampingRatio: 0.6
    });

    let autoPlaying = false;
    let autoTimer = null;
    const loaderSeq = ["SoftBurst", "Cookie9Sided", "Clover4Leaf", "Pill", "Flower", "PuffyDiamond", "Heart"];
    let seqIdx = 0;

    function selectShape(id) {
      const shape = M3.SHAPES_MAP[id];
      if (!shape) return;
      morpher.morphTo(id);
      if (titleEl) titleEl.textContent = `${shape.fr} (${shape.name})`;
      if (descEl) descEl.textContent = shape.desc;
      grid.querySelectorAll(".shape-tile").forEach((tile) => {
        tile.classList.toggle("is-selected", tile.dataset.shapeId === id);
      });
    }

    M3.SHAPES_LIST.forEach((shape, i) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "shape-tile" + (i === 0 ? " is-selected" : "");
      tile.dataset.shapeId = shape.id;

      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 100 100");
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", M3.pointsToSmoothPath(shape.points));
      p.setAttribute("fill", "currentColor");
      svg.appendChild(p);

      const label = document.createElement("span");
      label.textContent = shape.name;

      tile.appendChild(svg);
      tile.appendChild(label);

      tile.addEventListener("click", () => {
        if (autoPlaying) toggleAuto(false);
        selectShape(shape.id);
      });

      grid.appendChild(tile);
    });

    if (stageWrap) {
      stageWrap.addEventListener("click", () => {
        if (autoPlaying) toggleAuto(false);
        const cur = morpher.getCurrentId();
        const curIdx = M3.SHAPES_LIST.findIndex((s) => s.id === cur);
        const next = M3.SHAPES_LIST[(curIdx + 1) % M3.SHAPES_LIST.length];
        selectShape(next.id);
      });
    }

    function toggleAuto(force) {
      autoPlaying = typeof force === "boolean" ? force : !autoPlaying;
      if (autoBtn) {
        autoBtn.classList.toggle("is-active", autoPlaying);
        autoBtn.textContent = autoPlaying ? "Arrêter le cycle M3" : "Séquence Chargeur M3";
      }
      clearInterval(autoTimer);
      if (autoPlaying) {
        autoTimer = setInterval(() => {
          seqIdx = (seqIdx + 1) % loaderSeq.length;
          selectShape(loaderSeq[seqIdx]);
        }, 1250);
      }
    }

    if (autoBtn) {
      autoBtn.addEventListener("click", () => toggleAuto());
    }

    selectShape("SoftBurst");
  }

  /**
   * Section V: Connected Button Group + Material You Dynamic Hue Seed Engine
   */
  function initColorStudio() {
    const connBtns = Array.from(document.querySelectorAll("[data-conn-btn]"));
    const connReadout = document.getElementById("connected-readout");
    connBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        connBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        if (connReadout) {
          connReadout.textContent = `État actif : ${btn.textContent.trim()} — rayons voisins déformés par ressort.`;
        }
      });
    });

    const hueSlider = document.getElementById("seed-hue-slider");
    const hueValue = document.getElementById("seed-hue-value");
    if (!hueSlider) return;

    function applySeedHue(hue) {
      const h = Number(hue);
      const hTert = (h + 62) % 360;
      const isLight = document.documentElement.getAttribute("data-theme") === "ivory-fig";
      const root = document.documentElement.style;

      if (isLight) {
        root.setProperty("--md-sys-color-primary", `hsl(${h}, 68%, 36%)`);
        root.setProperty("--md-sys-color-on-primary", "#ffffff");
        root.setProperty("--md-sys-color-primary-container", `hsl(${h}, 82%, 88%)`);
        root.setProperty("--md-sys-color-on-primary-container", `hsl(${h}, 80%, 14%)`);
        root.setProperty("--md-sys-color-tertiary", `hsl(${hTert}, 58%, 32%)`);
        root.setProperty("--md-sys-color-on-tertiary", "#ffffff");
        root.setProperty("--md-sys-color-tertiary-container", `hsl(${hTert}, 70%, 88%)`);
        root.setProperty("--md-sys-color-on-tertiary-container", `hsl(${hTert}, 70%, 14%)`);
      } else {
        root.setProperty("--md-sys-color-background", `hsl(${h}, 26%, 5%)`);
        root.setProperty("--md-sys-color-surface", `hsl(${h}, 26%, 5%)`);
        root.setProperty("--md-sys-color-surface-container-low", `hsl(${h}, 24%, 9%)`);
        root.setProperty("--md-sys-color-surface-container", `hsl(${h}, 24%, 13%)`);
        root.setProperty("--md-sys-color-surface-container-high", `hsl(${h}, 24%, 18%)`);
        root.setProperty("--md-sys-color-surface-container-highest", `hsl(${h}, 24%, 24%)`);
        root.setProperty("--md-sys-color-glass", `hsla(${h}, 24%, 13%, 0.78)`);
        root.setProperty("--md-sys-color-primary", `hsl(${h}, 92%, 76%)`);
        root.setProperty("--md-sys-color-on-primary", `hsl(${h}, 75%, 14%)`);
        root.setProperty("--md-sys-color-primary-container", `hsl(${h}, 64%, 25%)`);
        root.setProperty("--md-sys-color-on-primary-container", `hsl(${h}, 95%, 91%)`);
        root.setProperty("--md-sys-color-tertiary", `hsl(${hTert}, 88%, 80%)`);
        root.setProperty("--md-sys-color-on-tertiary", `hsl(${hTert}, 65%, 14%)`);
        root.setProperty("--md-sys-color-tertiary-container", `hsl(${hTert}, 54%, 26%)`);
        root.setProperty("--md-sys-color-on-tertiary-container", `hsl(${hTert}, 92%, 92%)`);
      }

      if (hueValue) hueValue.textContent = `${Math.round(h)}°`;
      document.dispatchEvent(new CustomEvent("m3-theme-changed"));
    }

    hueSlider.addEventListener("input", () => applySeedHue(hueSlider.value));
  }

  /**
   * Custom Expressive Cursor + Scroll Reveal + Active Dock Highlight
   */
  function initCursorAndScroll() {
    const cursor = document.getElementById("expressive-cursor");
    if (cursor && global.matchMedia("(pointer: fine)").matches) {
      const cx = new M3.Spring1D(-100, { stiffness: 900, dampingRatio: 0.78 });
      const cy = new M3.Spring1D(-100, { stiffness: 900, dampingRatio: 0.78 });
      let raf = null;
      let last = performance.now();

      function tick(now) {
        const dt = (now - last) / 1000;
        last = now;
        const moving = cx.step(dt) | cy.step(dt);
        cursor.style.transform = `translate3d(${cx.value.toFixed(1)}px, ${cy.value.toFixed(1)}px, 0)`;
        if (moving) raf = requestAnimationFrame(tick);
        else raf = null;
      }

      global.addEventListener("pointermove", (e) => {
        cx.setTarget(e.clientX);
        cy.setTarget(e.clientY);
        const overInteractive = e.target.closest("a, button, input, .shape-tile, .hero-inline-shape, .kinetic-glyph");
        cursor.classList.toggle("is-active", Boolean(overInteractive));
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      });
    }

    // Reveal on intersection
    const reveals = Array.from(document.querySelectorAll("[data-reveal]"));
    if ("IntersectionObserver" in global) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => obs.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }

    // Active section highlight in top dock
    const sections = Array.from(document.querySelectorAll("section[id]"));
    const dockLinks = Array.from(document.querySelectorAll(".dock-link"));
    if ("IntersectionObserver" in global && sections.length && dockLinks.length) {
      const navObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              dockLinks.forEach((a) => {
                a.classList.toggle("is-current", a.getAttribute("href") === `#${id}`);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((s) => navObs.observe(s));
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    M3.initHeroKineticType();
    M3.initPulseCard();
    M3.initFoundry();
    M3.initTypeScale30();

    initInlineMorphShapes();
    initThemeAndMode();
    initComparator();
    initSpringLab();
    initShapesGallery();
    initColorStudio();
    initCursorAndScroll();
  });
})(window);
