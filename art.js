/* Every picture in the game is drawn here with canvas 2D paths: no image files.
   World coordinates: the ground line is y = 0 and negative numbers go up. */
const ART = (() => {
  const TAU = Math.PI * 2;
  const INK = "#2a2140";

  // canvas has no roundRect in browsers from before 2023
  const canvas2d = window.CanvasRenderingContext2D.prototype;
  if (!canvas2d.roundRect) {
    canvas2d.roundRect = function (x, y, w, h, radii) {
      const limit = Math.min(Math.abs(w), Math.abs(h)) / 2;
      const [a, b = a, c = a, d = b] = [].concat(radii).map((r) => Math.max(0, Math.min(r, limit)));
      this.moveTo(x + a, y);
      this.arcTo(x + w, y, x + w, y + h, b);
      this.arcTo(x + w, y + h, x, y + h, c);
      this.arcTo(x, y + h, x, y, d);
      this.arcTo(x, y, x + w, y, a);
      this.closePath();
    };
  }

  function path(c, points, close) {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (close) c.closePath();
  }

  function paint(c, fill, line = 0, stroke = INK) {
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (line) {
      c.lineWidth = line;
      c.strokeStyle = stroke;
      c.lineJoin = "round";
      c.stroke();
    }
  }

  function poly(c, fill, points, line, stroke) {
    path(c, points, true);
    paint(c, fill, line, stroke);
  }

  function seg(c, stroke, width, points) {
    path(c, points);
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.stroke();
  }

  function oval(c, x, y, rx, ry, fill, line, stroke) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    paint(c, fill, line, stroke);
  }

  function box(c, x, y, w, h, r, fill, line, stroke) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    paint(c, fill, line, stroke);
  }

  function glow(c, x, y, r, rgb, alpha) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${alpha})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  function star(c, x, y, r, fill, line = 2) {
    const points = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const d = i % 2 ? r * 0.48 : r;
      points.push(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    poly(c, fill, points, line);
  }

  // repeatable "random" number for scenery
  const noise = (n) => {
    const v = Math.sin(n * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };

  /* ---------- characters: feet at (0, 0), facing right ---------- */

  function kid(c, pose) {
    const { swing, air, power } = pose;
    const leg = air ? 7 : swing * 8;
    // backpack
    box(c, -17, -34, 13, 20, 5, "#2f9e6e", 2.5);
    box(c, -16, -24, 9, 8, 3, "#247a55");
    // legs and shoes
    seg(c, INK, 9, [-4, -15, -4 - leg, air ? -7 : -3]);
    seg(c, "#f0bd95", 5, [-4, -15, -4 - leg, air ? -7 : -3]);
    seg(c, INK, 9, [4, -15, 4 + leg, -3]);
    seg(c, "#f0bd95", 5, [4, -15, 4 + leg, -3]);
    oval(c, -3 - leg, air ? -6 : -2, 6, 3.5, "#e8474f", 2);
    oval(c, 6 + leg, -2, 6, 3.5, "#e8474f", 2);
    // shorts and shirt
    box(c, -9, -21, 18, 9, 3, "#33658a", 2.5);
    box(c, -10, -33, 20, 15, 6, "#ffb627", 2.5);
    // head
    oval(c, 1, -42, 11, 11, "#f7c9a0", 2.5);
    poly(c, "#6b3f2a", [-11, -44, -8, -54, 4, -56, 13, -49, 12, -45, 4, -49, -3, -47, -8, -40], 2.5);
    oval(c, 5, -42, 1.6, 2.2, INK);
    seg(c, INK, 1.6, [6, -36, 9, -37]);
    // arm and slingshot
    const reach = power ? 8 : 0;
    seg(c, INK, 8, [0, -29, 9 + reach, -23 - reach * 0.6]);
    seg(c, "#f7c9a0", 4.5, [0, -29, 9 + reach, -23 - reach * 0.6]);
    const hx = 10 + reach;
    const hy = -23 - reach * 0.6;
    seg(c, "#7a4a21", 3.5, [hx, hy + 2, hx + 2, hy - 6, hx - 2, hy - 13]);
    seg(c, "#7a4a21", 3.5, [hx + 2, hy - 6, hx + 7, hy - 12]);
    seg(c, "#d64545", 1.8, [hx - 2, hy - 13, power ? hx - 12 : hx + 2, hy - 9, hx + 7, hy - 12]);
  }

  function wizard(c, pose) {
    const { swing, air, power } = pose;
    const sway = air ? 5 : swing * 3;
    // shoes peeking under the robe
    oval(c, -6 - sway, -3, 7, 4, "#5b3a78", 2);
    oval(c, 8 + sway, -3, 7, 4, "#5b3a78", 2);
    poly(c, "#6c4ac4", [-9, -34, 9, -34, 15 + sway * 0.4, -5, -15 + sway * 0.4, -5], 2.5);
    seg(c, "#ffd23f", 3, [-12, -11, 13, -11]);
    // beard and face
    oval(c, 1, -40, 10, 10, "#f7c9a0", 2.5);
    poly(c, "#f4f2fb", [-7, -40, 11, -40, 10, -30, 3, -17, -5, -28], 2);
    oval(c, 5, -44, 1.6, 2.2, INK);
    oval(c, 6, -38, 4.5, 2.4, "#f4f2fb");
    // hat
    poly(c, "#53339f", [-13, -47, 15, -47, 7, -54, 2, -66, -9, -71, -6, -62], 2.5);
    box(c, -15, -50, 32, 6, 3, "#6c4ac4", 2.5);
    star(c, 0, -58, 4.5, "#ffd23f", 1);
    // staff
    const tip = power ? 8 : 0;
    seg(c, INK, 6.5, [13 - tip, -4, 16 + tip, -38]);
    seg(c, "#8a5a2b", 3.5, [13 - tip, -4, 16 + tip, -38]);
    glow(c, 16 + tip, -43, power ? 22 : 12, "140,235,255", power ? 0.95 : 0.55);
    oval(c, 16 + tip, -43, 5.5, 5.5, "#8ce9ff", 2);
    oval(c, 8, -24, 4, 4, "#f7c9a0", 2);
  }

  function dog(c, pose) {
    const { swing, air, power, t } = pose;
    const leg = air ? 9 : swing * 7;
    const fur = "#c9873f";
    const wag = Math.sin(t * 0.35) * 5;
    seg(c, INK, 8, [-17, -19, -26, -27 - wag]);
    seg(c, fur, 4.5, [-17, -19, -26, -27 - wag]);
    for (const [x, d] of [[-13, -leg], [-6, leg * 0.6], [8, -leg * 0.6], [15, leg]]) {
      seg(c, INK, 8.5, [x, -13, x + d, air ? -6 : -3]);
      seg(c, "#f6e3c5", 4.5, [x, -13, x + d, air ? -6 : -3]);
    }
    oval(c, 0, -17, 20, 11, fur, 2.5);
    oval(c, 3, -13, 12, 6, "#f6e3c5");
    // head
    oval(c, 16, -28, 12, 11, fur, 2.5);
    oval(c, 25, -24, 8, 6, "#f6e3c5", 2.2);
    oval(c, 31, -26, 3.2, 2.8, INK);
    oval(c, 19, -31, 1.8, 2.4, INK);
    poly(c, "#7d4a24", [7, -37, 15, -36, 13, -21, 7, -19, 4, -28], 2.2);
    seg(c, "#e8474f", 4, [9, -20, 20, -17]);
    oval(c, 16, -16, 2.6, 2.6, "#ffd23f", 1.4);
    if (power) oval(c, 27, -19, 4, 4.5, "#e8667a", 1.8);
  }

  const HERO_DRAW = { crianca: kid, mago: wizard, cachorro: dog };

  function hero(c, kind, x, feet, facing = 1, pose = {}) {
    c.save();
    c.translate(x, feet);
    c.scale(facing, 1);
    HERO_DRAW[kind](c, { swing: 0, air: false, power: false, t: 0, ...pose });
    c.restore();
  }

  /* ---------- guardians: ghost, bramble critter and crab ---------- */

  function guard(c, place, x, feet, t, facing = 1) {
    c.save();
    c.translate(x, feet);
    if (place === "castelo") {
      const float = Math.sin(t * 0.09) * 3 - 3;
      c.translate(0, float);
      glow(c, 0, -20, 30, "190,160,255", 0.45);
      c.beginPath();
      c.arc(0, -23, 15, Math.PI, 0);
      c.lineTo(15, -3);
      c.quadraticCurveTo(10, -10, 5, -3);
      c.quadraticCurveTo(0, -10, -5, -3);
      c.quadraticCurveTo(-10, -10, -15, -3);
      c.closePath();
      paint(c, "#e9e4ff", 2.5);
      oval(c, -5 + facing * 2, -24, 3, 4.5, INK);
      oval(c, 6 + facing * 2, -24, 3, 4.5, INK);
      oval(c, facing * 3, -14, 3.5, 3, "#8c5ad6");
    } else if (place === "floresta") {
      const hop = Math.abs(Math.sin(t * 0.12)) * 4;
      c.translate(0, -hop);
      const points = [];
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU;
        const r = i % 2 ? 14 : 20;
        points.push(Math.cos(a) * r, -18 + Math.sin(a) * r * 0.9);
      }
      poly(c, "#7b3fa0", points, 2.5);
      oval(c, -5 + facing * 2, -21, 4.5, 4.5, "#fff");
      oval(c, 6 + facing * 2, -21, 4.5, 4.5, "#fff");
      oval(c, -4 + facing * 3, -20, 2, 2.4, INK);
      oval(c, 7 + facing * 3, -20, 2, 2.4, INK);
      seg(c, INK, 2.4, [-10, -28, -3, -25]);
      seg(c, INK, 2.4, [12, -28, 5, -25]);
      seg(c, INK, 2, [-4, -10, 0, -13, 5, -10]);
    } else {
      const step = Math.sin(t * 0.3) * 3;
      for (const side of [-1, 1]) {
        seg(c, INK, 6, [side * 12, -10, side * 19, -7 + step * side, side * 21, 0]);
        seg(c, "#e85d3d", 3, [side * 12, -10, side * 19, -7 + step * side, side * 21, 0]);
        seg(c, INK, 6, [side * 13, -16, side * 21, -24]);
        seg(c, "#e85d3d", 3, [side * 13, -16, side * 21, -24]);
        c.beginPath();
        c.arc(side * 22, -28, 7, -1.2, 4.3);
        c.lineTo(side * 22, -28);
        c.closePath();
        paint(c, "#ff7a52", 2.2);
      }
      oval(c, 0, -13, 17, 11, "#ff7a52", 2.5);
      for (const side of [-1, 1]) {
        seg(c, INK, 3, [side * 5, -22, side * 6, -29]);
        oval(c, side * 6, -31, 4.5, 4.5, "#fff", 2);
        oval(c, side * 6 + facing * 1.5, -31, 2, 2, INK);
      }
      seg(c, INK, 2, [-5, -10, 0, -7, 5, -10]);
    }
    c.restore();
  }

  /* ---------- things to collect and goals, centred at (x, y) ---------- */

  function key(c, x, y) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.6);
    glow(c, 0, 0, 26, "255,220,90", 0.6);
    for (const [w, color] of [[8.5, INK], [4.5, "#ffc62b"]]) {
      c.beginPath();
      c.arc(-7, 0, 6.5, 0, TAU);
      c.moveTo(-1, 0);
      c.lineTo(15, 0);
      c.moveTo(9, 0);
      c.lineTo(9, 7);
      c.moveTo(14, 0);
      c.lineTo(14, 5);
      c.lineWidth = w;
      c.strokeStyle = color;
      c.lineCap = "round";
      c.stroke();
    }
    c.restore();
  }

  function map(c, x, y) {
    glow(c, x, y, 26, "130,220,255", 0.55);
    poly(c, "#f6e2b0", [x - 15, y - 9, x - 5, y - 13, x + 5, y - 9, x + 15, y - 13, x + 15, y + 9, x + 5, y + 13, x - 5, y + 9, x - 15, y + 13], 2.5);
    seg(c, "#c79a52", 1.5, [x - 5, y - 13, x - 5, y + 9]);
    seg(c, "#c79a52", 1.5, [x + 5, y - 9, x + 5, y + 13]);
    c.setLineDash([3, 3]);
    seg(c, "#3a86c8", 2, [x - 11, y + 5, x - 3, y - 3, x + 4, y + 3]);
    c.setLineDash([]);
    cross(c, x + 9, y - 3, 3.5, 2.5);
  }

  function cross(c, x, y, r, width = 6) {
    seg(c, "#d6303b", width, [x - r, y - r, x + r, y + r]);
    seg(c, "#d6303b", width, [x + r, y - r, x - r, y + r]);
  }

  function parcel(c, x, y, open) {
    if (open) glow(c, x, y - 4, 46, "255,200,240", 0.75);
    box(c, x - 19, y - 10, 38, 28, 4, "#c98a4b", 2.5);
    box(c, x - 4, y - 10, 8, 28, 0, "#dfe6ef", 1.5);
    const lift = open ? 9 : 0;
    box(c, x - 22, y - 18 - lift, 44, 10, 3, "#e3a866", 2.5);
    oval(c, x - 6, y - 21 - lift, 7, 4.5, "#dfe6ef", 2);
    oval(c, x + 6, y - 21 - lift, 7, 4.5, "#dfe6ef", 2);
    oval(c, x, y - 19 - lift, 3, 3, "#aebacb", 1.5);
    if (!open) {
      c.beginPath();
      c.arc(x + 14, y + 6, 4, Math.PI, 0);
      paint(c, null, 2.5);
      box(c, x + 8, y + 6, 12, 10, 2, "#ffc62b", 2);
    }
  }

  function starItem(c, x, y, t) {
    glow(c, x, y, 20, "255,240,150", 0.55);
    star(c, x, y, 11 + Math.sin(t * 0.1), "#ffd93d", 2.2);
  }

  function door(c, x, feet, open) {
    c.beginPath();
    c.roundRect(x - 27, feet - 76, 54, 76, [27, 27, 2, 2]);
    paint(c, "#8d93ad", 3);
    c.beginPath();
    c.roundRect(x - 20, feet - 69, 40, 69, [20, 20, 0, 0]);
    paint(c, open ? "#fff2b3" : "#7a4a2b", 2.5);
    if (open) {
      glow(c, x, feet - 34, 60, "255,240,160", 0.7);
    } else {
      seg(c, "#5b3418", 2, [x - 7, feet - 64, x - 7, feet - 2]);
      seg(c, "#5b3418", 2, [x + 7, feet - 64, x + 7, feet - 2]);
      oval(c, x + 11, feet - 32, 4.5, 4.5, "#ffc62b", 1.8);
      box(c, x + 9.8, feet - 31, 2.4, 6, 1, INK);
    }
  }

  function spot(c, x, feet, ready, t) {
    if (ready) {
      glow(c, x, feet - 8, 50 + Math.sin(t * 0.1) * 6, "255,215,70", 0.75);
      cross(c, x, feet - 6, 15, 8);
      seg(c, "#fff", 2, [x, feet - 34, x, feet - 52]);
      poly(c, "#fff", [x - 6, feet - 38, x + 6, feet - 38, x, feet - 28], 2);
    } else {
      oval(c, x, feet - 2, 22, 5, "rgba(42,33,64,0.25)");
    }
  }

  /* ---------- level pieces ---------- */

  const LOOK = {
    castelo: { sky: ["#1a1b45", "#3d3670", "#6d5796"], top: "#8a8fb0", body: "#4c4f70", line: "#363857", ledge: "#9aa0bd", ledgeTop: "#c3c8de" },
    floresta: { sky: ["#7fd0ec", "#bfeaf0", "#eef9d8"], top: "#58b05a", body: "#8a5a35", line: "#6c4326", ledge: "#a8703f", ledgeTop: "#7cc465" },
    praia: { sky: ["#4bb8ee", "#a5e2f7", "#fff0c9"], top: "#ffe3a0", body: "#e9bd68", line: "#c99a4b", ledge: "#c58a52", ledgeTop: "#e2b179" },
  };

  // background in screen pixels: ground is the screen line where y = 0 lands
  function sky(c, place, width, height, camX, ground, t) {
    const look = LOOK[place];
    const g = c.createLinearGradient(0, ground - 420, 0, ground);
    g.addColorStop(0, look.sky[0]);
    g.addColorStop(0.6, look.sky[1]);
    g.addColorStop(1, look.sky[2]);
    c.fillStyle = g;
    c.fillRect(0, 0, width, height);

    const layer = (factor, spacing, draw) => {
      const offset = camX * factor;
      for (let i = Math.floor(offset / spacing) - 1; i * spacing - offset < width + spacing; i++) {
        draw(i * spacing - offset, i);
      }
    };

    if (place === "castelo") {
      layer(0.05, 97, (x, i) => {
        for (let k = 0; k < 4; k++) {
          const y = noise(i * 7 + k) * Math.max(120, ground - 130);
          oval(c, x + noise(i + k * 13) * 90, y, 1.4, 1.4, `rgba(255,255,255,${0.35 + 0.4 * Math.abs(Math.sin(t * 0.02 + i + k))})`);
        }
      });
      const moonY = Math.max(46, ground - 290);
      glow(c, width * 0.78, moonY, 90, "255,245,200", 0.35);
      oval(c, width * 0.78, moonY, 27, 27, "#fdf3c4");
      oval(c, width * 0.78 - 8, moonY - 5, 6, 6, "#efe0a6");
      layer(0.22, 260, (x, i) => {
        const h = 110 + noise(i) * 90;
        const fill = "#342c5e";
        box(c, x, ground - h, 56, h, 0, fill);
        box(c, x + 56, ground - h * 0.6, 150, h * 0.6, 0, fill);
        poly(c, "#4a3a78", [x - 8, ground - h, x + 28, ground - h - 46, x + 64, ground - h]);
        for (let k = 0; k < 5; k++) box(c, x + 62 + k * 30, ground - h * 0.6 - 10, 16, 10, 0, fill);
        box(c, x + 22, ground - h + 22, 10, 16, 5, "#ffd36b");
        box(c, x + 108, ground - h * 0.6 + 24, 10, 16, 5, noise(i + 3) > 0.5 ? "#ffd36b" : "#251f48");
      });
    } else if (place === "floresta") {
      const sunY = Math.max(46, ground - 300);
      glow(c, width * 0.18, sunY, 100, "255,255,210", 0.8);
      oval(c, width * 0.18, sunY, 24, 24, "#fff6b0");
      layer(0.18, 116, (x, i) => {
        const h = 120 + noise(i) * 110;
        poly(c, "#8fcfa8", [x, ground - h, x - 66, ground, x + 66, ground]);
      });
      layer(0.4, 170, (x, i) => {
        const h = 80 + noise(i + 5) * 70;
        box(c, x - 7, ground - h * 0.5, 14, h * 0.5, 0, "#7b5a3d");
        oval(c, x, ground - h, 36, 42, "#4f9e6b");
        oval(c, x - 24, ground - h * 0.68, 28, 26, "#5cab74");
        oval(c, x + 26, ground - h * 0.72, 30, 28, "#469262");
      });
    } else {
      const sunY = Math.max(46, ground - 300);
      glow(c, width * 0.82, sunY, 110, "255,244,180", 0.85);
      oval(c, width * 0.82, sunY, 30, 30, "#ffe566");
      layer(0.08, 300, (x, i) => {
        const y = Math.max(60, ground - 320 + noise(i) * 70);
        for (const [dx, dy, r] of [[0, 0, 22], [24, -9, 27], [52, 0, 20]]) oval(c, x + dx + Math.sin(t * 0.004) * 12, y + dy, r, r * 0.7, "#ffffff");
      });
      box(c, 0, ground - 96, width, 96, 0, "#2aa7d6");
      layer(0.2, 74, (x, i) => seg(c, "rgba(255,255,255,0.55)", 3, [x, ground - 78 + noise(i) * 60, x + 22, ground - 78 + noise(i) * 60]));
      layer(0.45, 430, (x, i) => {
        const h = 120 + noise(i) * 40;
        seg(c, "#8a5a35", 11, [x, ground, x + 8, ground - h * 0.55, x + 24, ground - h]);
        for (const [dx, dy] of [[-44, 6], [-30, -28], [6, -38], [42, -20], [46, 14]]) {
          c.beginPath();
          c.moveTo(x + 24, ground - h);
          c.quadraticCurveTo(x + 24 + dx * 0.6, ground - h + dy - 22, x + 24 + dx, ground - h + dy + 8);
          c.quadraticCurveTo(x + 24 + dx * 0.5, ground - h + dy, x + 24, ground - h);
          paint(c, "#2f9e5b", 0);
        }
      });
    }
  }

  // what lies at the bottom of a gap, drawn across the visible part of the world
  function abyss(c, place, x1, x2, depth, t) {
    const colors = { castelo: ["#2d5f6e", "#122a3f"], floresta: ["#3b2a2f", "#1d1420"], praia: ["#2aa7d6", "#146a99"] }[place];
    // shade at the top of the drop
    const shade = c.createLinearGradient(0, 0, 0, 28);
    shade.addColorStop(0, "rgba(20,24,58,0.6)");
    shade.addColorStop(1, "rgba(20,24,58,0.25)");
    c.fillStyle = shade;
    c.fillRect(x1, 0, x2 - x1, 30);
    const g = c.createLinearGradient(0, 24, 0, depth);
    g.addColorStop(0, colors[0]);
    g.addColorStop(1, colors[1]);
    c.fillStyle = g;
    c.fillRect(x1, 28, x2 - x1, depth - 28);
    if (place === "floresta") {
      for (let x = x1; x < x2; x += 22) {
        poly(c, "#6f8f3a", [x, 52, x + 8, 16 + noise(x) * 14, x + 12, 38, x + 22, 22, x + 24, 54], 2);
      }
    } else {
      c.beginPath();
      c.moveTo(x1, 28);
      for (let x = x1; x <= x2; x += 8) c.lineTo(x, 28 + Math.sin(x * 0.06 + t * 0.07) * 4);
      paint(c, null, 3, place === "praia" ? "#d9f6ff" : "#7fc9c4");
    }
  }

  function ground(c, place, x, y, w, depth) {
    const look = LOOK[place];
    box(c, x, y, w, depth, 0, look.body);
    c.save();
    c.beginPath();
    c.rect(x, y, w, depth);
    c.clip();
    if (place === "castelo") {
      for (let row = 0; row < depth / 28; row++) {
        seg(c, look.line, 2, [x, y + 28 * row + 14, x + w, y + 28 * row + 14]);
        for (let k = x - (row % 2) * 24; k < x + w; k += 48) seg(c, look.line, 2, [k, y + 28 * row - 14, k, y + 28 * row + 14]);
      }
    } else {
      for (let k = x; k < x + w; k += 34) {
        oval(c, k + noise(k) * 20, y + 26 + noise(k + 1) * 60, 4 + noise(k + 2) * 4, 3, look.line);
      }
    }
    c.restore();
    box(c, x, y, w, 12, 3, look.top, 2);
    if (place === "floresta") {
      for (let k = x + 6; k < x + w - 6; k += 17) poly(c, look.top, [k, y + 9, k + 4, y + 17 + noise(k) * 6, k + 9, y + 9]);
    }
    c.lineWidth = 2;
    c.strokeStyle = INK;
    c.strokeRect(x, y, w, depth);
  }

  function ledge(c, place, x, y, w) {
    const look = LOOK[place];
    box(c, x, y, w, 17, 7, look.ledge, 2.5);
    box(c, x + 3, y + 2, w - 6, 5, 3, look.ledgeTop);
    for (let k = x + 20; k < x + w - 8; k += 30) seg(c, "rgba(42,33,64,0.35)", 2, [k, y + 9, k, y + 14]);
  }

  // the tall obstacle: castle tower, giant tree trunk or rock; tunnel leaves a hole for the dog
  function wall(c, place, x, y, w, h, tunnel) {
    const body = { castelo: "#6b6f95", floresta: "#96633a", praia: "#a98d78" }[place];
    const dark = { castelo: "#4c4f70", floresta: "#6c4326", praia: "#7d6252" }[place];
    box(c, x, y, w, h, place === "castelo" ? 2 : 14, body, 3);
    if (place === "castelo") {
      for (let row = y + 26; row < y + h; row += 26) seg(c, dark, 2, [x + 3, row, x + w - 3, row]);
      for (let row = 0; row * 26 < h - 10; row++) {
        for (let k = x + 20 + (row % 2) * 22; k < x + w - 8; k += 44) seg(c, dark, 2, [k, y + row * 26 + 3, k, y + row * 26 + Math.min(23, h - row * 26 - 3)]);
      }
      for (let k = x; k < x + w - 10; k += 32) box(c, k + 4, y - 9, 20, 11, 2, body, 2.5);
    } else if (place === "floresta") {
      for (let k = x + 18; k < x + w - 10; k += 27) seg(c, dark, 3, [k, y + 12, k + (noise(k) - 0.5) * 16, y + h - 8]);
      oval(c, x + w / 2, y + 5, w / 2 - 3, 9, "#d3a468", 2.5);
      oval(c, x + w / 2, y + 5, w / 4, 4, null, 2, dark);
      oval(c, x - 4, y + 4, 16, 10, "#58b05a", 2);
    } else {
      for (let i = 0; i < 9; i++) oval(c, x + 18 + noise(i) * (w - 36), y + 16 + noise(i + 9) * (h - 32), 12, 8, i % 2 ? dark : "#bfa48d");
    }
    if (tunnel) {
      c.beginPath();
      c.roundRect(x - 3, y + h, w + 6, -y - h, 8);
      paint(c, "#241a2e", 0);
      seg(c, dark, 7, [x - 3, y + h, x + w + 3, y + h]);
      for (const side of [x + 9, x + w - 9]) paw(c, side, y + h - 14);
    }
  }

  function paw(c, x, y) {
    oval(c, x, y + 3, 5.5, 4.5, "#fff3dc", 1.6);
    for (const [dx, dy] of [[-6, -3], [-2, -6], [3, -6], [7, -3]]) oval(c, x + dx, y + dy, 2.2, 2.6, "#fff3dc", 1.2);
  }

  // arch above a barrier, so it cannot be jumped over
  function arch(c, place, x, y, w, h) {
    const body = { castelo: "#54587c", floresta: "#3f7a4f", praia: "#8b7363" }[place];
    box(c, x, y, w, h, [0, 0, 18, 18], body, 3);
    if (place === "floresta") {
      for (let i = 0; i < 26; i++) oval(c, x + 12 + noise(i) * (w - 24), y + 16 + noise(i + 40) * (h - 30), 15, 11, i % 2 ? "#4f9e62" : "#336641");
    } else {
      for (let row = y + 34; row < y + h - 6; row += 34) seg(c, "rgba(42,33,64,0.35)", 2.5, [x + 4, row, x + w - 4, row]);
    }
  }

  function barrier(c, place, x, y, w, h, hp) {
    if (place === "floresta") {
      box(c, x, y, w, h, 9, "#5d3b6e", 3);
      for (let k = 8; k < h - 6; k += 16) {
        seg(c, "#9c6fb0", 5, [x + 3, y + k, x + w - 3, y + k + 10]);
        poly(c, "#e6c9f0", [x - 1, y + k + 2, x - 10, y + k + 6, x, y + k + 9]);
        poly(c, "#e6c9f0", [x + w + 1, y + k + 4, x + w + 10, y + k + 10, x + w, y + k + 12]);
      }
    } else if (place === "praia") {
      for (let k = 0; k < h; k += 26) box(c, x - 4 + (k % 52 ? 5 : 0), y + k, w + 6, Math.min(24, h - k), 9, "#b47b45", 2.5);
    } else {
      box(c, x, y, w, h, 5, "#8d8fa6", 3);
      seg(c, INK, 2, [x + 6, y + h * 0.3, x + 20, y + h * 0.42, x + 12, y + h * 0.58]);
      seg(c, INK, 2, [x + w - 4, y + h * 0.66, x + w - 18, y + h * 0.78, x + w - 10, y + h * 0.95]);
    }
    for (let k = 0; k < 3 - hp; k++) seg(c, "#fff3c4", 3, [x + 4, y + 20 + k * 36, x + w - 4, y + 44 + k * 36]);
  }

  function target(c, x, y, done, t) {
    seg(c, "#7a4a21", 4, [x, y - 34, x, y - 16]);
    if (!done) glow(c, x, y, 34, "255,255,255", 0.45 + Math.sin(t * 0.1) * 0.2);
    for (const [r, color] of [[17, "#fff"], [12, done ? "#4cc46a" : "#e8474f"], [7, "#fff"], [3, done ? "#4cc46a" : "#e8474f"]]) oval(c, x, y, r, r, color, r === 17 ? 2.5 : 0);
  }

  function crate(c, x, y, w, h) {
    box(c, x, y, w, h, 5, "#c28a4e", 3);
    box(c, x + 8, y + 8, w - 16, h - 16, 2, "#d9a566", 2);
    seg(c, "#8a5a2b", 5, [x + 10, y + h - 10, x + w - 10, y + 10]);
  }

  function bridge(c, x, y, w) {
    for (let k = x; k < x + w; k += 27) box(c, k, y, Math.min(25, x + w - k), 14, 4, "#c28a4e", 2);
    seg(c, "#7a4a21", 3, [x, y - 26, x + w / 2, y - 8, x + w, y - 26]);
    seg(c, "#7a4a21", 4, [x + 2, y, x + 2, y - 28]);
    seg(c, "#7a4a21", 4, [x + w - 2, y, x + w - 2, y - 28]);
  }

  function shroom(c, x, y, squash) {
    const drop = squash ? 5 : 0;
    box(c, x + 16, y + 6 + drop, 18, -y - 6 - drop, 4, "#f4e4c8", 2.5);
    c.beginPath();
    c.ellipse(x + 25, y + 13 + drop, 34, 18 - drop, 0, Math.PI, TAU);
    c.closePath();
    paint(c, "#e8474f", 2.5);
    for (const [dx, dy, r] of [[10, 6, 4.5], [27, 1, 5.5], [43, 7, 3.5]]) oval(c, x + dx, y + dy + drop, r, r * 0.7, "#fff");
  }

  function raft(c, x, y, w) {
    box(c, x, y, w, 15, 7, "#a86f3d", 2.5);
    for (let k = x + w / 5; k < x + w; k += w / 5) seg(c, "#6c4326", 2.5, [k, y + 2, k, y + 13]);
    seg(c, "#e9d8b4", 4, [x + 6, y + 8, x + w - 6, y + 8]);
  }

  function lift(c, x, y, w) {
    seg(c, "#3d3f5c", 3, [x + 8, y, x + w / 2, y - 62, x + w - 8, y]);
    seg(c, "#3d3f5c", 3, [x + w / 2, y - 62, x + w / 2, y - 420]);
    box(c, x, y, w, 15, 5, "#c28a4e", 2.5);
    box(c, x + 3, y + 2, w - 6, 4, 2, "#e0b078");
  }

  function stone(c, x, y, w, life, t) {
    c.globalAlpha = life < 70 && t % 10 < 5 ? 0.45 : 1;
    glow(c, x + w / 2, y + 8, w * 0.75, "130,230,255", 0.6);
    box(c, x, y, w, 17, 8, "#8ce9ff", 2.5, "#3b4aa8");
    box(c, x + 5, y + 3, w - 10, 4, 2, "#e8fcff");
    for (let k = 1; k < 3; k++) star(c, x + (w * k) / 3, y + 11, 3.6, "#fff", 0);
    c.globalAlpha = 1;
  }

  function flag(c, x, on, t) {
    seg(c, INK, 5, [x, 0, x, -62]);
    seg(c, "#dfe3ee", 2.5, [x, 0, x, -62]);
    const wave = on ? Math.sin(t * 0.12) * 3 : 0;
    poly(c, on ? "#ffc62b" : "#b9b7c9", [x, -62, x + 28, -55 + wave, x, -44], 2.5);
    oval(c, x, -65, 4, 4, "#ffd93d", 2);
  }

  function pebble(c, x, y) {
    oval(c, x, y, 6, 5.5, "#aab3c5", 2);
    oval(c, x - 2, y - 2, 1.8, 1.5, "#eef1f7");
  }

  /* ---------- pictures for the menu and the story ---------- */

  function fit(canvas, width, height) {
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    const cssW = canvas.clientWidth || width;
    const cssH = canvas.clientHeight || height;
    canvas.width = Math.round(cssW * ratio);
    canvas.height = Math.round(cssH * ratio);
    const c = canvas.getContext("2d");
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { c, w: cssW, h: cssH };
  }

  function placeIcon(c, place) {
    const g = c.createLinearGradient(0, -74, 0, 0);
    g.addColorStop(0, LOOK[place].sky[0]);
    g.addColorStop(1, LOOK[place].sky[2]);
    box(c, -40, -74, 80, 74, 0, g);
    if (place === "castelo") {
      oval(c, 24, -60, 8, 8, "#fdf3c4");
      box(c, -22, -40, 44, 34, 0, "#a3a8c6", 2.5);
      for (const x of [-32, 18]) {
        box(c, x, -52, 14, 46, 0, "#b9bdd6", 2.5);
        poly(c, "#e8474f", [x - 3, -52, x + 7, -68, x + 17, -52], 2.5);
      }
      c.beginPath();
      c.roundRect(-8, -26, 16, 20, [8, 8, 0, 0]);
      paint(c, "#5b3a78", 2.5);
    } else if (place === "floresta") {
      for (const [x, s] of [[-22, 0.8], [22, 0.9], [0, 1.15]]) {
        box(c, x - 3, -16, 6, 12, 0, "#7b5a3d", 2);
        poly(c, "#3f9a63", [x, -12 - 52 * s, x - 18 * s, -14, x + 18 * s, -14], 2.5);
      }
    } else {
      box(c, -40, -30, 80, 24, 0, "#2aa7d6");
      oval(c, 24, -60, 9, 9, "#ffe566");
      seg(c, "#8a5a35", 6, [-12, -6, -10, -30, -2, -50]);
      for (const [dx, dy] of [[-24, 2], [-14, -16], [8, -18], [22, -2]]) seg(c, "#2f9e5b", 6, [-2, -50, -2 + dx * 0.6, -50 + dy - 6, -2 + dx, -50 + dy + 4]);
    }
    box(c, -40, -8, 80, 8, 0, LOOK[place].top, 2);
  }

  // small square picture for a choice card
  function icon(canvas, kind, value) {
    const { c, w, h } = fit(canvas, 72, 72);
    const unit = Math.min(w, h) / 80;
    c.clearRect(0, 0, w, h);
    c.translate(w / 2, h / 2);
    c.scale(unit, unit);
    c.beginPath();
    c.arc(0, 0, 39, 0, TAU);
    c.save();
    c.clip();
    if (kind === "lugar") {
      c.translate(0, 39);
      c.scale(1.05, 1.05);
      placeIcon(c, value);
    } else {
      box(c, -40, -40, 80, 80, 0, kind === "personagem" ? "#ffe4ad" : "#d6ecff");
      if (kind === "personagem") {
        oval(c, 0, 32, 30, 7, "rgba(42,33,64,0.18)");
        hero(c, value, value === "cachorro" ? -4 : -2, 31, 1, {});
      } else {
        c.scale(1.55, 1.55);
        if (value === "chave") key(c, 0, 0);
        else if (value === "mapa") map(c, 0, 0);
        else parcel(c, 0, 3, false);
      }
    }
    c.restore();
    c.beginPath();
    c.arc(0, 0, 38.5, 0, TAU);
    paint(c, null, 2.5);
  }

  // wide illustration with whatever has been chosen so far
  function scene(canvas, config) {
    const { c, w, h } = fit(canvas, 640, 220);
    // tall pictures grow upwards; nothing is ever cut at the sides
    const unit = Math.min(h / 190, w / 300);
    const width = w / unit;
    const height = h / unit;
    c.scale(unit, unit);
    const place = config.lugar || "floresta";
    const floor = height - 30;
    sky(c, place, width, height, 40, floor, 30);
    c.translate(0, floor);
    ground(c, place, -4, 0, width + 8, 40);
    const middle = width / 2;
    // until a character is picked, all three wait in line
    const waiting = config.acontecimento
      ? [["crianca", -122, 1], ["mago", -76, 1], ["cachorro", -20, 1]]
      : [["crianca", -118, 1.2], ["mago", -62, 1.2], ["cachorro", 4, 1.2]];
    const cast = config.personagem ? [[config.personagem, -46, 1.45]] : waiting;
    for (const [kind, x, size] of cast) {
      c.save();
      c.translate(middle + x - (config.acontecimento || config.personagem ? 0 : -60), 0);
      c.scale(size, size);
      oval(c, 0, 1, 24, 4, "rgba(42,33,64,0.25)");
      hero(c, kind, 0, 0, 1, { t: 4 });
      c.restore();
    }
    if (config.acontecimento) {
      c.save();
      c.translate(middle + 52, -46);
      c.scale(1.6, 1.6);
      if (config.acontecimento === "chave") key(c, 0, 0);
      else if (config.acontecimento === "mapa") map(c, 0, 0);
      else parcel(c, 0, 8, false);
      c.restore();
    }
    if (!config.personagem && !config.acontecimento) {
      for (const [x, y, r] of [[-70, -88, 13], [0, -112, 17], [72, -84, 11]]) star(c, middle + x, y, r, "#ffd93d");
    }
    if (config.lugar === null) {
      c.fillStyle = "rgba(255,255,255,0.14)";
      c.fillRect(-4, -floor, width + 8, height);
    }
  }

  return {
    INK, LOOK, path, poly, seg, oval, box, glow, star, noise,
    hero, guard, key, map, cross, parcel, starItem, door, spot,
    sky, abyss, ground, ledge, wall, arch, barrier, target, crate, bridge, shroom, raft, lift, stone, flag, pebble, paw,
    fit, icon, scene,
  };
})();
