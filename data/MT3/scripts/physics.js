/* ==========================================================================
   M3·PARADOXE — Spring Physics Engine (Spatial & Effects MotionScheme)
   Damped harmonic oscillator with sub-stepped semi-implicit Euler integration
   for unconditional stability across 60Hz–144Hz displays and mid-flight
   gesture interruption.
   ========================================================================== */

(function (global) {
  "use strict";

  const M3 = (global.M3Expressive = global.M3Expressive || {});

  /**
   * Official Material 3 Expressive MotionScheme spring presets.
   * Spatial tokens permit natural overshoot (dampingRatio < 1.0).
   * Effects tokens are critically damped (dampingRatio = 1.0) for opacity/color.
   */
  const MOTION_SCHEMES = {
    expressive: {
      spatial: {
        fast: { stiffness: 1400, dampingRatio: 0.65, label: "Spatial Fast" },
        default: { stiffness: 680, dampingRatio: 0.68, label: "Spatial Default" },
        slow: { stiffness: 300, dampingRatio: 0.74, label: "Spatial Slow" }
      },
      effects: {
        fast: { stiffness: 3800, dampingRatio: 1.0, label: "Effects Fast" },
        default: { stiffness: 1600, dampingRatio: 1.0, label: "Effects Default" },
        slow: { stiffness: 800, dampingRatio: 1.0, label: "Effects Slow" }
      }
    },
    standard: {
      spatial: {
        fast: { stiffness: 1400, dampingRatio: 0.9, label: "Standard Fast" },
        default: { stiffness: 700, dampingRatio: 0.92, label: "Standard Default" },
        slow: { stiffness: 300, dampingRatio: 0.94, label: "Standard Slow" }
      },
      effects: {
        fast: { stiffness: 3800, dampingRatio: 1.0, label: "Effects Fast" },
        default: { stiffness: 1600, dampingRatio: 1.0, label: "Effects Default" },
        slow: { stiffness: 800, dampingRatio: 1.0, label: "Effects Slow" }
      }
    }
  };

  class Spring1D {
    constructor(initialValue = 0, config = {}) {
      this.value = initialValue;
      this.target = initialValue;
      this.velocity = 0;
      this.stiffness = config.stiffness ?? 680;
      this.dampingRatio = config.dampingRatio ?? 0.68;
      this.precision = config.precision ?? 0.0005;
    }

    configure({ stiffness, dampingRatio }) {
      if (typeof stiffness === "number") this.stiffness = stiffness;
      if (typeof dampingRatio === "number") this.dampingRatio = dampingRatio;
    }

    setTarget(nextTarget) {
      this.target = nextTarget;
    }

    impulse(velocityDelta) {
      this.velocity += velocityDelta;
    }

    snap(value) {
      this.value = value;
      this.target = value;
      this.velocity = 0;
    }

    isSettled() {
      return (
        Math.abs(this.target - this.value) < this.precision &&
        Math.abs(this.velocity) < this.precision * 10
      );
    }

    step(dtSeconds) {
      // Guard against background tab huge deltas
      const clampedDt = Math.min(Math.max(dtSeconds, 0.0001), 0.05);
      // Sub-step at <= 4ms so stiff springs (up to 4000) never destabilize
      const subSteps = Math.max(1, Math.ceil(clampedDt / 0.004));
      const h = clampedDt / subSteps;
      const c = 2 * this.dampingRatio * Math.sqrt(this.stiffness);

      for (let i = 0; i < subSteps; i++) {
        const displacement = this.value - this.target;
        const accel = -this.stiffness * displacement - c * this.velocity;
        this.velocity += accel * h;
        this.value += this.velocity * h;
      }

      if (this.isSettled()) {
        this.value = this.target;
        this.velocity = 0;
        return false;
      }
      return true;
    }
  }

  class Spring2D {
    constructor(x = 0, y = 0, config = {}) {
      this.x = new Spring1D(x, config);
      this.y = new Spring1D(y, config);
    }

    configure(config) {
      this.x.configure(config);
      this.y.configure(config);
    }

    setTarget(tx, ty) {
      this.x.setTarget(tx);
      this.y.setTarget(ty);
    }

    impulse(vx, vy) {
      this.x.impulse(vx);
      this.y.impulse(vy);
    }

    snap(x, y) {
      this.x.snap(x);
      this.y.snap(y);
    }

    step(dtSeconds) {
      const mx = this.x.step(dtSeconds);
      const my = this.y.step(dtSeconds);
      return mx || my;
    }
  }

  /**
   * Simulates a normalized 0 -> 1 step response over durationSeconds
   * for plotting M3 Expressive vs Standard spring curves on Canvas.
   */
  function sampleSpringCurve(stiffness, dampingRatio, durationSeconds = 1.2, samples = 140) {
    const sim = new Spring1D(0, { stiffness, dampingRatio, precision: 0.00001 });
    sim.setTarget(1);
    const dt = durationSeconds / (samples - 1);
    const points = new Array(samples);
    for (let i = 0; i < samples; i++) {
      points[i] = sim.value;
      sim.step(dt);
    }
    return points;
  }

  M3.MOTION_SCHEMES = MOTION_SCHEMES;
  M3.Spring1D = Spring1D;
  M3.Spring2D = Spring2D;
  M3.sampleSpringCurve = sampleSpringCurve;
})(window);
