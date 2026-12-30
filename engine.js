/* The rules of the mini-game, without any drawing. step() advances one frame (1/60 s).
   What happened in that frame is listed in state.fx for the screen to react to. */
const ENGINE = (() => {
  const GRAVITY = 0.55;
  const JUMP = 11;
  const BOUNCE = 15.5;
  const MAX_FALL = 12;
  const COYOTE = 7;
  const BUFFER = 9;
  const DASH_FRAMES = 18;
  const DASH_SPEED = 11;
  const BARK_RADIUS = 135;
  const STONE_LIFE = 260;
  const STONE_W = 70;
  const STONE_REACH = 220;
  const HEARTS = 3;

  const HEROES = {
    crianca: { w: 28, h: 44, walk: 3.7, run: 5 },
    mago: { w: 28, h: 46, walk: 3.6, run: 4.9 },
    cachorro: { w: 40, h: 30, walk: 4.3, run: 5.4 },
  };

  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const guardBox = (g) => ({ x: g.x - 14, y: -32, w: 28, h: 32 });

  function create(config) {
    const level = LEVELS.build(config);
    const hero = HEROES[config.personagem];
    return {
      config: { ...config },
      level,
      t: 0,
      status: "playing",
      hearts: HEARTS,
      checkpoint: 60,
      taken: level.items.map(() => false),
      guards: level.guards.map((g) => ({ ...g, dir: 1, hp: 2, gone: 0, flash: 0 })),
      barriers: level.barriers.map(() => 3),
      open: {},
      stones: [],
      shots: [],
      hinted: {},
      told: 0,
      fx: [],
      prev: { jump: false, power: false },
      p: {
        x: 60, y: -hero.h, w: hero.w, h: hero.h, vx: 0, vy: 0, facing: 1,
        onGround: true, support: "ground", coyote: 0, buffer: 0, charges: 2,
        dash: 0, canDash: true, cooldown: 0, invuln: 0, stagger: 0, using: 0, carry: 0,
      },
    };
  }

  function solids(s) {
    const list = s.level.solids.concat(s.level.arches);
    for (const c of s.level.crates) if (s.open[c.id]) list.push(c);
    s.level.barriers.forEach((b, i) => s.barriers[i] > 0 && list.push(b));
    return list;
  }

  // a hit target makes its crates and bridge appear; whoever is standing there ends up on top
  function openTarget(s, id) {
    s.open[id] = true;
    const p = s.p;
    for (const c of s.level.crates) {
      if (c.id !== id || !overlap(p, c)) continue;
      p.y = c.y - p.h;
      p.vy = 0;
    }
  }

  function moverAt(m, t) {
    const k = (1 - Math.cos((t / m.period) * Math.PI * 2)) / 2;
    return { x: m.x + m.dx * k, y: m.y + m.dy * k, w: m.w };
  }

  function count(s, type) {
    let n = 0;
    s.level.items.forEach((item, i) => {
      if (item.type === type && s.taken[i]) n += 1;
    });
    return n;
  }

  const cleared = (s) => s.guards.filter((g) => g.gone > 0).length;

  function ready(s) {
    const event = s.config.acontecimento;
    if (event === "chave") return count(s, "key") > 0;
    if (event === "mapa") return count(s, "piece") >= 3;
    return cleared(s) >= 3;
  }

  function dismiss(s, g) {
    if (g.gone) return;
    g.gone = 1;
    s.fx.push({ k: "poof", x: g.x, y: -18 });
    s.fx.push({ k: "goal" });
  }

  function hitBarrier(s, i, damage) {
    const b = s.level.barriers[i];
    s.barriers[i] = Math.max(0, s.barriers[i] - damage);
    s.fx.push({ k: s.barriers[i] ? "crack" : "break", x: b.x + 17, y: -65 });
  }

  /* ---------- powers ---------- */

  function visible(s, fromX, fromY, toX, toY) {
    const walls = solids(s);
    const steps = Math.ceil(Math.hypot(toX - fromX, toY - fromY) / 14);
    for (let i = 1; i < steps - 1; i++) {
      const x = fromX + ((toX - fromX) * i) / steps;
      const y = fromY + ((toY - fromY) * i) / steps;
      for (const w of walls) {
        if (x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h && !s.level.barriers.includes(w)) return false;
      }
    }
    return true;
  }

  // nearest thing worth shooting at: targets first, then guardians and barriers ahead
  function autoAim(s) {
    const p = s.p;
    const x = p.x + p.w / 2;
    const y = p.y + p.h / 2;
    let best = null;
    let bestScore = Infinity;
    const consider = (tx, ty, range, bonus) => {
      const dist = Math.hypot(tx - x, ty - y);
      const behind = (tx - x) * p.facing < -30;
      const score = dist + bonus + (behind ? 160 : 0);
      if (dist <= range && score < bestScore && visible(s, x, y, tx, ty)) {
        best = { x: tx, y: ty };
        bestScore = score;
      }
    };
    for (const t of s.level.targets) if (!s.open[t.id]) consider(t.x, t.y, 440, -200);
    for (const g of s.guards) if (!g.gone && (g.x - x) * p.facing > -60) consider(g.x, -18, 330, 0);
    s.level.barriers.forEach((b, i) => {
      if (s.barriers[i] > 0 && (b.x - x) * p.facing > 0) consider(b.x + 4, Math.min(-20, Math.max(y, -110)), 300, 40);
    });
    return best || { x: x + p.facing * 100, y };
  }

  function sling(s, aim) {
    const p = s.p;
    const x = p.x + p.w / 2;
    const y = p.y + p.h / 2;
    const target = aim || autoAim(s);
    const dx = target.x - x;
    const dy = target.y - y;
    const dist = Math.hypot(dx, dy) || 1;
    if (aim && Math.abs(dx) > 4) p.facing = dx > 0 ? 1 : -1;
    s.shots.push({ x, y, vx: (dx / dist) * 12, vy: (dy / dist) * 12, life: 48 });
    s.fx.push({ k: "shot", x, y });
    p.cooldown = 16;
    p.using = 12;
  }

  function spellTarget(s, aim) {
    const p = s.p;
    const x = p.x + p.w / 2;
    const feet = p.y + p.h;
    for (const g of s.guards) {
      if (g.gone) continue;
      const near = aim
        ? Math.hypot(aim.x - g.x, aim.y + 18) < 44 && Math.abs(g.x - x) < 280
        : p.onGround && Math.abs(feet) < 60 && (g.x - x) * p.facing > -24 && Math.abs(g.x - x) < 165;
      if (near) return { guard: g };
    }
    for (let i = 0; i < s.level.barriers.length; i++) {
      const b = s.level.barriers[i];
      if (!s.barriers[i]) continue;
      const gap = Math.max(b.x - (p.x + p.w), p.x - (b.x + b.w));
      const near = aim
        ? aim.x > b.x - 24 && aim.x < b.x + b.w + 24 && aim.y > b.y - 24 && gap < 260
        : gap < 130 && (b.x + 17 - x) * p.facing > 0 && feet > -140;
      if (near) return { barrier: i };
    }
    return null;
  }

  function conjure(s, aim) {
    const p = s.p;
    const spell = spellTarget(s, aim);
    const x = p.x + p.w / 2;
    if (spell) {
      p.cooldown = 24;
      p.using = 16;
      const to = spell.guard ? { x: spell.guard.x, y: -18 } : { x: s.level.barriers[spell.barrier].x + 17, y: -65 };
      s.fx.push({ k: "spell", x: x + p.facing * 16, y: p.y + 4, tx: to.x, ty: to.y });
      if (spell.guard) dismiss(s, spell.guard);
      else hitBarrier(s, spell.barrier, 3);
      return;
    }
    if (p.charges <= 0) {
      s.fx.push({ k: "empty", x, y: p.y });
      p.cooldown = 12;
      return;
    }
    let sx;
    let sy;
    if (aim) {
      // a tap too far away puts the stone as far as the magic reaches
      const cy = p.y + p.h / 2;
      const reach = Math.min(1, STONE_REACH / (Math.hypot(aim.x - x, aim.y - cy) || 1));
      sx = x + (aim.x - x) * reach - STONE_W / 2;
      sy = cy + (aim.y - cy) * reach;
    } else if (p.onGround) {
      sx = x + p.facing * 40 - STONE_W / 2;
      sy = p.y + p.h - 72;
      // keep the step outside walls so it can be climbed
      for (let i = 0; i < 24; i++) {
        const stone = { x: sx, y: sy, w: STONE_W, h: 17 };
        if (!solids(s).some((w) => overlap(stone, w))) break;
        sx -= p.facing * 4;
      }
    } else {
      sx = x - STONE_W / 2 + p.facing * 8;
      sy = p.y + p.h + 3;
      p.vy = Math.min(p.vy, 0);
    }
    s.stones.push({ x: sx, y: sy, w: STONE_W, life: STONE_LIFE });
    if (s.stones.length > 2) s.stones.shift();
    p.charges -= 1;
    p.cooldown = 14;
    p.using = 16;
    s.fx.push({ k: "stone", x: sx + STONE_W / 2, y: sy });
  }

  function barkOrDash(s, aim) {
    const p = s.p;
    if (aim && Math.abs(aim.x - (p.x + p.w / 2)) > 8) p.facing = aim.x > p.x + p.w / 2 ? 1 : -1;
    const x = p.x + p.w / 2;
    const y = p.y + p.h / 2;
    if (!p.onGround) {
      if (!p.canDash) return;
      p.canDash = false;
      p.dash = DASH_FRAMES;
      p.cooldown = 10;
      s.fx.push({ k: "dash", x, y });
      return;
    }
    p.cooldown = 34;
    p.using = 18;
    s.fx.push({ k: "bark", x: x + p.facing * 20, y });
    for (const g of s.guards) {
      if (!g.gone && Math.hypot(g.x - x, -18 - y) < BARK_RADIUS) dismiss(s, g);
    }
    s.level.barriers.forEach((b, i) => {
      const gap = Math.max(b.x - (p.x + p.w), p.x - (b.x + b.w));
      if (s.barriers[i] && gap < 90 && p.y + p.h > b.y) hitBarrier(s, i, 3);
    });
  }

  /* ---------- one frame ---------- */

  function hurt(s, fell) {
    const p = s.p;
    s.hearts -= 1;
    s.fx.push({ k: "hurt", x: p.x + p.w / 2, y: Math.min(p.y + p.h / 2, 0) });
    if (s.hearts <= 0) {
      s.status = "lost";
      return;
    }
    p.invuln = 90;
    if (fell) respawn(s);
  }

  function respawn(s) {
    const p = s.p;
    Object.assign(p, {
      x: s.checkpoint, y: -p.h, vx: 0, vy: 0, facing: 1, onGround: true, support: "ground",
      dash: 0, canDash: true, charges: 2, stagger: 0, buffer: 0, coyote: 0, carry: 0,
    });
    s.stones = [];
    s.shots = [];
    s.fx.push({ k: "respawn", x: p.x + p.w / 2, y: p.y + p.h / 2 });
  }

  // after losing every heart: continue from the last flag, keeping what was already done
  function resume(s) {
    s.hearts = HEARTS;
    s.status = "playing";
    s.p.invuln = 90;
    respawn(s);
  }

  function step(s, input) {
    s.fx = [];
    s.t += 1;
    if (s.status !== "playing") return;
    const p = s.p;
    const hero = HEROES[s.config.personagem];
    const jumpNow = input.jump && !s.prev.jump;
    const powerNow = (input.power && !s.prev.power) || Boolean(input.aim);
    s.prev = { jump: Boolean(input.jump), power: Boolean(input.power) };

    for (const g of s.guards) {
      if (g.gone) {
        g.gone += 1;
        continue;
      }
      g.x += g.speed * g.dir;
      if (g.x <= g.min) {
        g.x = g.min;
        g.dir = 1;
      } else if (g.x >= g.max) {
        g.x = g.max;
        g.dir = -1;
      }
      if (g.flash > 0) g.flash -= 1;
    }
    s.stones = s.stones.filter((st) => --st.life > 0);

    if (p.cooldown > 0) p.cooldown -= 1;
    if (p.invuln > 0) p.invuln -= 1;
    if (p.using > 0) p.using -= 1;
    if (jumpNow) p.buffer = BUFFER;
    else if (p.buffer > 0) p.buffer -= 1;
    p.coyote = p.onGround ? COYOTE : Math.max(0, p.coyote - 1);

    // ride along with a moving platform; the push is kept while jumping off it
    if (p.onGround) p.carry = 0;
    if (p.onGround && typeof p.support === "number") {
      const m = s.level.movers[p.support];
      const before = moverAt(m, s.t - 1);
      const now = moverAt(m, s.t);
      p.carry = now.x - before.x;
      p.y = now.y - p.h;
    }

    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (p.stagger > 0) {
      p.stagger -= 1;
    } else if (p.dash === 0) {
      if (dir) {
        p.vx = dir * (input.run ? hero.run : hero.walk);
        p.facing = dir;
      } else {
        p.vx *= 0.6;
        if (Math.abs(p.vx) < 0.3) p.vx = 0;
      }
    }

    if (p.buffer > 0 && p.coyote > 0 && p.stagger === 0) {
      p.vy = -JUMP;
      p.onGround = false;
      p.buffer = 0;
      p.coyote = 0;
      s.fx.push({ k: "jump", x: p.x + p.w / 2, y: p.y + p.h });
    }

    if (powerNow && p.cooldown === 0) {
      if (s.config.personagem === "crianca") sling(s, input.aim);
      else if (s.config.personagem === "mago") conjure(s, input.aim);
      else barkOrDash(s, input.aim);
    }

    if (p.dash > 0) {
      p.dash -= 1;
      p.vx = p.facing * DASH_SPEED;
      p.vy = 0;
      if (p.dash === 0) {
        p.vx = p.facing * hero.walk;
        p.vy = -4;
      }
    } else {
      p.vy = Math.min(p.vy + GRAVITY, MAX_FALL);
    }

    const blocks = solids(s);
    p.x += p.vx + p.carry;
    for (const w of blocks) {
      if (!overlap(p, w)) continue;
      if (p.x + p.w / 2 < w.x + w.w / 2) p.x = w.x - p.w;
      else p.x = w.x + w.w;
      p.dash = 0;
      p.carry = 0;
    }
    p.x = Math.max(0, Math.min(s.level.width - p.w, p.x));

    const feet = p.y + p.h;
    p.y += p.vy;
    p.onGround = false;
    p.support = null;
    for (const w of blocks) {
      if (!overlap(p, w)) continue;
      if (p.vy > 0 || feet <= w.y + 1) {
        p.y = w.y - p.h;
        p.onGround = true;
        p.support = "ground";
      } else {
        p.y = w.y + w.h;
      }
      p.vy = 0;
    }

    if (p.vy >= 0 && !p.onGround) {
      const land = (plat, support, rise) => {
        if (p.onGround) return;
        if (p.x + p.w <= plat.x + 2 || p.x >= plat.x + plat.w - 2) return;
        if (feet <= plat.y + 2 + rise && p.y + p.h >= plat.y) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
          p.support = support;
        }
      };
      for (const l of s.level.ledges) land(l, "ledge", 0);
      for (const b of s.level.bridges) if (s.open[b.id]) land(b, "ground", 0);
      s.stones.forEach((st) => land(st, "stone", 0));
      s.level.movers.forEach((m, i) => {
        const now = moverAt(m, s.t);
        land(now, i, Math.abs(now.y - moverAt(m, s.t - 1).y) + 2);
      });
      for (const sh of s.level.shrooms) {
        if (!p.onGround && p.vy > 0 && p.x + p.w > sh.x - 6 && p.x < sh.x + sh.w + 6 && feet <= sh.y + 8 && p.y + p.h >= sh.y) {
          p.y = sh.y - p.h;
          p.vy = -BOUNCE;
          p.canDash = true;
          p.charges = 2;
          s.fx.push({ k: "bounce", x: sh.x + sh.w / 2, y: sh.y });
        }
      }
    }

    if (p.onGround) {
      p.canDash = true;
      // magic steps only come back after standing on something that is not magic
      if (p.support !== "stone") p.charges = 2;
    }

    s.shots = s.shots.filter((shot) => {
      shot.x += shot.vx;
      shot.y += shot.vy;
      shot.life -= 1;
      const hit = { x: shot.x - 6, y: shot.y - 6, w: 12, h: 12 };
      for (const t of s.level.targets) {
        if (!s.open[t.id] && overlap(hit, { x: t.x - 18, y: t.y - 18, w: 36, h: 36 })) {
          openTarget(s, t.id);
          s.fx.push({ k: "open", x: t.x, y: t.y });
          return false;
        }
      }
      for (const g of s.guards) {
        if (!g.gone && overlap(hit, guardBox(g))) {
          g.hp -= 1;
          g.flash = 12;
          s.fx.push({ k: "hit", x: shot.x, y: shot.y });
          if (g.hp <= 0) dismiss(s, g);
          return false;
        }
      }
      for (let i = 0; i < s.level.barriers.length; i++) {
        if (s.barriers[i] && overlap(hit, s.level.barriers[i])) {
          hitBarrier(s, i, 1);
          return false;
        }
      }
      return shot.life > 0 && !blocks.some((w) => overlap(hit, w));
    });

    if (p.y + p.h > 76) {
      hurt(s, true);
      return;
    }

    if (p.invuln === 0) {
      for (const sp of s.level.spikes) {
        if (!overlap(p, { x: sp.x + 5, y: -13, w: sp.w - 10, h: 13 })) continue;
        p.vx = -p.facing * 4;
        p.vy = -8;
        p.stagger = 12;
        p.dash = 0;
        hurt(s, false);
        if (s.status !== "playing") return;
        break;
      }
    }

    if (p.invuln === 0) {
      for (const g of s.guards) {
        if (g.gone || !overlap(p, guardBox(g))) continue;
        p.vx = p.x + p.w / 2 < g.x ? -5.5 : 5.5;
        p.vy = -6.5;
        p.stagger = 14;
        p.dash = 0;
        hurt(s, false);
        if (s.status !== "playing") return;
        break;
      }
    }

    const reach = { x: p.x - 8, y: p.y - 8, w: p.w + 16, h: p.h + 16 };
    s.level.items.forEach((item, i) => {
      if (s.taken[i] || !overlap(reach, { x: item.x - 12, y: item.y - 12, w: 24, h: 24 })) return;
      s.taken[i] = true;
      s.fx.push({ k: "take", x: item.x, y: item.y, type: item.type });
      s.fx.push({ k: "goal" });
    });

    if (p.onGround && p.support === "ground") {
      for (const x of s.level.flags) {
        if (x > s.checkpoint && p.x > x - 20 && p.x < x + 60) {
          s.checkpoint = x;
          s.fx.push({ k: "flag", x, y: -50 });
        }
      }
    }

    for (const hint of s.level.hints) {
      if (!s.hinted[hint.id] && p.x >= hint.x) {
        s.hinted[hint.id] = true;
        s.fx.push({ k: "hint", id: hint.id });
      }
    }

    if (s.told > 0) s.told -= 1;
    const goal = s.level.goal;
    if (overlap(p, { x: goal.x - 18, y: -54, w: 36, h: 54 })) {
      if (ready(s)) {
        s.status = "won";
        s.fx.push({ k: "win", x: goal.x, y: -30 });
      } else if (s.told === 0) {
        s.told = 240;
        s.fx.push({ k: "locked" });
      }
    }
  }

  return { HEROES, create, step, resume, moverAt, count, cleared, ready };
})();
