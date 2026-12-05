/* ==========================================================================
   M3·PARADOXE — Material 3 Expressive 35 Shapes & Uniform Morph Engine
   Generates all 35 MaterialShapes geometries normalized onto a 128-vertex
   clockwise contour centered at (50, 50) in a 100x100 SVG viewBox so ANY
   shape smoothly morphs into ANY other shape with spring physics.
   ========================================================================== */

(function (global) {
  "use strict";

  const M3 = (global.M3Expressive = global.M3Expressive || {});
  const NUM_POINTS = 128;
  const CX = 50;
  const CY = 50;
  const BASE_R = 40;

  function dist(a, b) {
    return Math.hypot(b[0] - a[0], b[1] - a[1]);
  }

  /**
   * Resample a closed polyline by uniform arc length into N points,
   * rotated so vertex 0 is closest to top-center (-PI/2) for twist-free morphing.
   */
  function resampleClosed(pts, count = NUM_POINTS) {
    const n = pts.length;
    if (n < 3) return pts;

    const lengths = new Array(n);
    let total = 0;
    for (let i = 0; i < n; i++) {
      const d = dist(pts[i], pts[(i + 1) % n]);
      lengths[i] = d;
      total += d;
    }
    if (total < 1e-6) return pts;

    const step = total / count;
    const out = new Array(count);
    let edgeIdx = 0;
    let edgeOffset = 0;

    for (let k = 0; k < count; k++) {
      let target = k * step;
      while (edgeIdx < n - 1 && edgeOffset + lengths[edgeIdx] < target) {
        edgeOffset += lengths[edgeIdx];
        edgeIdx++;
      }
      const len = lengths[edgeIdx] || 1e-6;
      const t = Math.min(1, Math.max(0, (target - edgeOffset) / len));
      const p0 = pts[edgeIdx];
      const p1 = pts[(edgeIdx + 1) % n];
      out[k] = [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
    }

    // Align index 0 near top-center (angle closest to -PI/2)
    let bestIdx = 0;
    let bestScore = Infinity;
    for (let i = 0; i < count; i++) {
      const ang = Math.atan2(out[i][1] - CY, out[i][0] - CX);
      let diff = Math.abs(ang + Math.PI / 2);
      if (diff > Math.PI) diff = 2 * Math.PI - diff;
      if (diff < bestScore) {
        bestScore = diff;
        bestIdx = i;
      }
    }

    const aligned = new Array(count);
    for (let i = 0; i < count; i++) {
      aligned[i] = out[(bestIdx + i) % count];
    }
    return aligned;
  }

  /**
   * Creates a rounded polygon from vertices with quadratic corner fillets.
   */
  function roundedPolygon(vertices, cornerFactor = 0.25) {
    const n = vertices.length;
    const raw = [];
    const segs = 12;

    for (let i = 0; i < n; i++) {
      const prev = vertices[(i - 1 + n) % n];
      const curr = vertices[i];
      const next = vertices[(i + 1) % n];

      const d1 = dist(prev, curr);
      const d2 = dist(curr, next);
      const cut = Math.min(d1, d2) * 0.45 * cornerFactor;

      const pStart = [
        curr[0] + ((prev[0] - curr[0]) / (d1 || 1)) * cut,
        curr[1] + ((prev[1] - curr[1]) / (d1 || 1)) * cut
      ];
      const pEnd = [
        curr[0] + ((next[0] - curr[0]) / (d2 || 1)) * cut,
        curr[1] + ((next[1] - curr[1]) / (d2 || 1)) * cut
      ];

      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const mt = 1 - t;
        raw.push([
          mt * mt * pStart[0] + 2 * mt * t * curr[0] + t * t * pEnd[0],
          mt * mt * pStart[1] + 2 * mt * t * curr[1] + t * t * pEnd[1]
        ]);
      }
    }
    return resampleClosed(raw);
  }

  function makeRegularPolygon(sides, radius = BASE_R, corner = 0.25, rotation = -Math.PI / 2) {
    const verts = [];
    for (let i = 0; i < sides; i++) {
      const a = rotation + (i * 2 * Math.PI) / sides;
      verts.push([CX + Math.cos(a) * radius, CY + Math.sin(a) * radius]);
    }
    return roundedPolygon(verts, corner);
  }

  function makeStarPolygon(points, innerRatio, outerR = BASE_R, corner = 0.35, rot = -Math.PI / 2) {
    const verts = [];
    const total = points * 2;
    for (let i = 0; i < total; i++) {
      const a = rot + (i * Math.PI) / points;
      const r = i % 2 === 0 ? outerR : outerR * innerRatio;
      verts.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]);
    }
    return roundedPolygon(verts, corner);
  }

  function makePolar(fn, samples = 256) {
    const pts = [];
    for (let i = 0; i < samples; i++) {
      const theta = -Math.PI / 2 + (i * 2 * Math.PI) / samples;
      const r = fn(theta);
      pts.push([CX + Math.cos(theta) * r, CY + Math.sin(theta) * r]);
    }
    return resampleClosed(pts);
  }

  function makeSuperellipse(rx, ry, power = 3.2) {
    return makePolar((theta) => {
      const c = Math.abs(Math.cos(theta));
      const s = Math.abs(Math.sin(theta));
      const denom = Math.pow(Math.pow(c / rx, power) + Math.pow(s / ry, power), 1 / power);
      return denom > 0 ? 1 / denom : rx;
    });
  }

  function makePixelShape(type) {
    // Stepped 8-bit stair contour
    const grid = [];
    if (type === "circle") {
      const steps = 10;
      const pts = [];
      for (let i = 0; i < 180; i++) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 180;
        const x = Math.round((Math.cos(a) * BASE_R) / steps) * steps + CX;
        const y = Math.round((Math.sin(a) * BASE_R) / steps) * steps + CY;
        pts.push([x, y]);
      }
      return resampleClosed(pts);
    }
    // PixelTriangle
    const tiers = 5;
    const topY = 12;
    const botY = 86;
    const hStep = (botY - topY) / tiers;
    for (let t = 0; t < tiers; t++) {
      const y0 = topY + t * hStep;
      const y1 = y0 + hStep;
      const halfW = 8 + t * 8;
      grid.push([CX + halfW, y0], [CX + halfW, y1]);
    }
    for (let t = tiers - 1; t >= 0; t--) {
      const y0 = topY + t * hStep;
      const y1 = y0 + hStep;
      const halfW = 8 + t * 8;
      grid.push([CX - halfW, y1], [CX - halfW, y0]);
    }
    return resampleClosed(grid);
  }

  /**
   * All 35 Material 3 Expressive Shapes (MaterialShapes).
   */
  const SHAPE_DEFINITIONS = [
    {
      id: "SoftBurst",
      name: "SoftBurst",
      fr: "Éclat Doux",
      desc: "Étoile à 10 pointes organiques — signature des badges M3 Expressive.",
      pts: () => makeStarPolygon(10, 0.72, BASE_R + 2, 0.85)
    },
    {
      id: "Cookie9Sided",
      name: "Cookie9Sided",
      fr: "Biscuit 9",
      desc: "9 lobes festonnés — utilisé pour l'indicateur de chargement Android.",
      pts: () => makePolar((t) => 36 + 5.2 * Math.cos(9 * (t + Math.PI / 2)))
    },
    {
      id: "Clover4Leaf",
      name: "Clover4Leaf",
      fr: "Trèfle 4",
      desc: "Quatre pétales pleins à tension diagonale douce.",
      pts: () => makePolar((t) => 27 + 14 * Math.pow(Math.abs(Math.sin(2 * t)), 1.25))
    },
    {
      id: "Pill",
      name: "Pill",
      fr: "Pilule",
      desc: "Capsule diagonale ou horizontale à courbure continue.",
      pts: () => {
        const rx = 42, ry = 23, pts = [];
        for (let i = 0; i <= 40; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 40;
          pts.push([CX + (rx - ry) + Math.cos(a) * ry, CY + Math.sin(a) * ry]);
        }
        for (let i = 0; i <= 40; i++) {
          const a = Math.PI / 2 + (i * Math.PI) / 40;
          pts.push([CX - (rx - ry) + Math.cos(a) * ry, CY + Math.sin(a) * ry]);
        }
        return resampleClosed(pts);
      }
    },
    {
      id: "Flower",
      name: "Flower",
      fr: "Fleur",
      desc: "Corolle à 8 lobes bombés évoquant la chaleur tactile.",
      pts: () => makePolar((t) => 31 + 10 * Math.abs(Math.cos(4 * (t + Math.PI / 2))))
    },
    {
      id: "Circle",
      name: "Circle",
      fr: "Cercle",
      desc: "Symétrie pure servant de point d'ancrage au morphing.",
      pts: () => makePolar(() => BASE_R)
    },
    {
      id: "Square",
      name: "Square",
      fr: "Carré Souple",
      desc: "Superellipse à tension équilibrée (squircle Expressive).",
      pts: () => makeSuperellipse(38, 38, 4.2)
    },
    {
      id: "Slanted",
      name: "Slanted",
      fr: "Oblique",
      desc: "Carré incliné rompant l'orthogonalité figée des grilles.",
      pts: () =>
        roundedPolygon(
          [
            [24, 15],
            [86, 15],
            [76, 85],
            [14, 85]
          ],
          0.42
        )
    },
    {
      id: "Arch",
      name: "Arch",
      fr: "Arche",
      desc: "Dôme architectural posé sur une assise rectiligne.",
      pts: () => {
        const pts = [];
        for (let i = 0; i <= 60; i++) {
          const a = Math.PI + (i * Math.PI) / 60;
          pts.push([CX + Math.cos(a) * 36, 48 + Math.sin(a) * 36]);
        }
        pts.push([86, 82], [82, 86], [18, 86], [14, 82]);
        return resampleClosed(pts);
      }
    },
    {
      id: "Fan",
      name: "Fan",
      fr: "Éventail",
      desc: "Secteur asymétrique en quart d'arc, idéal pour les vignettes.",
      pts: () => {
        const pts = [[18, 82]];
        for (let i = 0; i <= 50; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 100;
          pts.push([18 + Math.cos(a) * 66, 82 + Math.sin(a) * 66]);
        }
        return roundedPolygon(pts, 0.28);
      }
    },
    {
      id: "Arrow",
      name: "Arrow",
      fr: "Flèche",
      desc: "Indicateur directionnel à encoche dynamique.",
      pts: () =>
        roundedPolygon(
          [
            [50, 10],
            [86, 82],
            [50, 66],
            [14, 82]
          ],
          0.25
        )
    },
    {
      id: "Oval",
      name: "Oval",
      fr: "Ovale",
      desc: "Ellipse étirée épousant les mouvements latéraux.",
      pts: () => makeSuperellipse(43, 30, 2.0)
    },
    {
      id: "Triangle",
      name: "Triangle",
      fr: "Triangle",
      desc: "Triade arrondie exprimant l'élan et la direction.",
      pts: () => makeRegularPolygon(3, BASE_R + 3, 0.34)
    },
    {
      id: "Diamond",
      name: "Diamond",
      fr: "Losange",
      desc: "Prisme diagonal focalisant l'œil sur l'action centrale.",
      pts: () => makeRegularPolygon(4, BASE_R + 2, 0.32, -Math.PI / 2)
    },
    {
      id: "ClamShell",
      name: "ClamShell",
      fr: "Coquillage",
      desc: "Bivalve galbé à double courbure organique.",
      pts: () =>
        roundedPolygon(
          [
            [50, 16],
            [86, 36],
            [74, 82],
            [26, 82],
            [14, 36]
          ],
          0.75
        )
    },
    {
      id: "Pentagon",
      name: "Pentagon",
      fr: "Pentagone",
      desc: "Polygone asymétrique à 5 sommets adoucis.",
      pts: () => makeRegularPolygon(5, BASE_R, 0.38)
    },
    {
      id: "Gem",
      name: "Gem",
      fr: "Gemme",
      desc: "Hexagone facetté aux bords chanfreinés.",
      pts: () => makeRegularPolygon(6, BASE_R, 0.24)
    },
    {
      id: "Sunny",
      name: "Sunny",
      fr: "Soleil",
      desc: "Rayonnement à 8 pointes douces et régulières.",
      pts: () => makeStarPolygon(8, 0.78, BASE_R + 1, 0.6)
    },
    {
      id: "VerySunny",
      name: "VerySunny",
      fr: "Grand Soleil",
      desc: "Soleil intense à 12 pointes vibrantes.",
      pts: () => makeStarPolygon(12, 0.76, BASE_R + 2, 0.45)
    },
    {
      id: "Cookie4Sided",
      name: "Cookie4Sided",
      fr: "Biscuit 4",
      desc: "Quatre lobes joufflus en croix souple.",
      pts: () => makePolar((t) => 33 + 8 * Math.cos(4 * (t + Math.PI / 2)))
    },
    {
      id: "Cookie6Sided",
      name: "Cookie6Sided",
      fr: "Biscuit 6",
      desc: "Six ondulations symétriques de confort visuel.",
      pts: () => makePolar((t) => 35 + 6.5 * Math.cos(6 * (t + Math.PI / 2)))
    },
    {
      id: "Cookie7Sided",
      name: "Cookie7Sided",
      fr: "Biscuit 7",
      desc: "Sept lobes impairs — l'asymétrie joyeuse par excellence.",
      pts: () => makePolar((t) => 35 + 6 * Math.cos(7 * (t + Math.PI / 2)))
    },
    {
      id: "Cookie12Sided",
      name: "Cookie12Sided",
      fr: "Biscuit 12",
      desc: "Douze dentelures fluides pour avatars et sceaux.",
      pts: () => makePolar((t) => 37 + 4.2 * Math.cos(12 * (t + Math.PI / 2)))
    },
    {
      id: "Ghostish",
      name: "Ghostish",
      fr: "Fantôme",
      desc: "Dôme ludique terminé par une vague ondulante.",
      pts: () => {
        const pts = [];
        for (let i = 0; i <= 48; i++) {
          const a = Math.PI + (i * Math.PI) / 48;
          pts.push([CX + Math.cos(a) * 32, 42 + Math.sin(a) * 30]);
        }
        pts.push([82, 78], [70, 86], [58, 76], [50, 86], [42, 76], [30, 86], [18, 78]);
        return roundedPolygon(pts, 0.55);
      }
    },
    {
      id: "Clover8Leaf",
      name: "Clover8Leaf",
      fr: "Trèfle 8",
      desc: "Rosace à 8 feuilles pleines d'énergie.",
      pts: () => makePolar((t) => 30 + 11 * Math.pow(Math.abs(Math.cos(4 * t)), 1.2))
    },
    {
      id: "Burst",
      name: "Burst",
      fr: "Explosion",
      desc: "12 pointes acérées pour alertes et ruptures visuelles.",
      pts: () => makeStarPolygon(12, 0.62, BASE_R + 3, 0.08)
    },
    {
      id: "Boom",
      name: "Boom",
      fr: "Boum",
      desc: "15 éclats asymétriques à fort contraste graphique.",
      pts: () => makeStarPolygon(15, 0.54, BASE_R + 3, 0.06)
    },
    {
      id: "SoftBoom",
      name: "SoftBoom",
      fr: "Boum Doux",
      desc: "15 rayons aux sommets adoucis par courbes quadratiques.",
      pts: () => makeStarPolygon(15, 0.64, BASE_R + 2, 0.72)
    },
    {
      id: "Puffy",
      name: "Puffy",
      fr: "Nuage",
      desc: "Volume cotonneux composé de 6 lobes asymétriques.",
      pts: () =>
        makePolar(
          (t) =>
            34 +
            5.5 * Math.cos(6 * t) +
            2.2 * Math.sin(3 * t + 0.5)
        )
    },
    {
      id: "PuffyDiamond",
      name: "PuffyDiamond",
      fr: "Losange Nuage",
      desc: "Quatre lobes bombés orientés sur les points cardinaux.",
      pts: () => makePolar((t) => 31 + 10.5 * Math.cos(4 * (t + Math.PI / 2)))
    },
    {
      id: "PixelCircle",
      name: "PixelCircle",
      fr: "Cercle Pixel",
      desc: "Clin d'œil rétro en escalier matriciel.",
      pts: () => makePixelShape("circle")
    },
    {
      id: "PixelTriangle",
      name: "PixelTriangle",
      fr: "Triangle Pixel",
      desc: "Pyramide crénelée mêlant géométrie 8-bit et morphing.",
      pts: () => makePixelShape("triangle")
    },
    {
      id: "Bun",
      name: "Bun",
      fr: "Brioche",
      desc: "Double coussin superposé aux proportions chaleureuses.",
      pts: () =>
        makePolar((t) => {
          const sx = Math.cos(t);
          const sy = Math.sin(t);
          return 35 + 5 * Math.abs(sx) - 3 * Math.cos(4 * t);
        })
    },
    {
      id: "Heart",
      name: "Heart",
      fr: "Cœur",
      desc: "Emblème universel de l'architecture émotionnelle M3E.",
      pts: () => {
        const pts = [];
        for (let i = 0; i < 160; i++) {
          const t = (i * 2 * Math.PI) / 160;
          const x = 16 * Math.pow(Math.sin(t), 3);
          const y = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          pts.push([CX + x * 2.35, CY + y * 2.35 - 2]);
        }
        return resampleClosed(pts);
      }
    },
    {
      id: "SemiCircle",
      name: "SemiCircle",
      fr: "Demi-Cercle",
      desc: "Horizon net associé à une coupole pure.",
      pts: () => {
        const pts = [];
        for (let i = 0; i <= 60; i++) {
          const a = Math.PI + (i * Math.PI) / 60;
          pts.push([CX + Math.cos(a) * 40, 68 + Math.sin(a) * 40]);
        }
        return roundedPolygon(pts, 0.25);
      }
    }
  ];

  // Build & cache normalized contours
  const SHAPES_MAP = {};
  const SHAPES_LIST = SHAPE_DEFINITIONS.map((def) => {
    const points = def.pts();
    const item = {
      id: def.id,
      name: def.name,
      fr: def.fr,
      desc: def.desc,
      points
    };
    SHAPES_MAP[def.id] = item;
    return item;
  });

  /**
   * Interpolates two 128-point contours smoothly (supports overshoot t < 0 or t > 1!).
   */
  function interpolatePoints(ptsA, ptsB, t) {
    const len = ptsA.length;
    const out = new Array(len);
    for (let i = 0; i < len; i++) {
      out[i] = [
        ptsA[i][0] + (ptsB[i][0] - ptsA[i][0]) * t,
        ptsA[i][1] + (ptsB[i][1] - ptsA[i][1]) * t
      ];
    }
    return out;
  }

  /**
   * Converts a closed point ring into a smooth Catmull-Rom Cubic Bezier SVG path.
   */
  function pointsToSmoothPath(pts, tension = 0.22) {
    const n = pts.length;
    if (n < 3) return "";
    let d = `M ${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];

      const cp1x = p1[0] + (p2[0] - p0[0]) * tension;
      const cp1y = p1[1] + (p2[1] - p0[1]) * tension;
      const cp2x = p2[0] - (p3[0] - p1[0]) * tension;
      const cp2y = p2[1] - (p3[1] - p1[1]) * tension;

      d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
    }
    return d + " Z";
  }

  M3.SHAPES_LIST = SHAPES_LIST;
  M3.SHAPES_MAP = SHAPES_MAP;
  M3.interpolatePoints = interpolatePoints;
  M3.pointsToSmoothPath = pointsToSmoothPath;
})(window);
