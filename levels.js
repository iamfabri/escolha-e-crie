/* One level per place; the character decides which helpers it has and the story event
   decides what has to be done. Ground line is y = 0, negative numbers go up. */
const LEVELS = (() => {
  const DEPTH = 260;
  const WALL_W = 150;
  const WALL_H = 160;
  const TUNNEL = 36;

  function builder(hero, event) {
    const level = {
      width: 0,
      solids: [], walls: [], arches: [], ledges: [], movers: [], shrooms: [],
      targets: [], bridges: [], crates: [], barriers: [], guards: [], spikes: [], flags: [],
      items: [], hints: [], signs: [], goal: null,
    };

    const api = {
      level,
      ground(from, to) {
        level.solids.push({ x: from, y: 0, w: to - from, h: DEPTH });
      },
      ledge(x, y, w) {
        level.ledges.push({ x, y, w });
      },
      // thorns, iron spikes or sea urchins: jump over them
      spikes(x, w) {
        level.spikes.push({ x, w });
      },
      // a platform that goes back and forth: dx/dy is how far, period in frames
      mover(x, y, w, dx, dy, period, look) {
        level.movers.push({ x, y, w, dx, dy, period, look });
      },
      flag(x) {
        level.flags.push(x);
      },
      hint(x, id) {
        level.hints.push({ x, id });
      },
      guard(min, max, speed) {
        level.guards.push({ x: min, min, max, speed });
      },
      star(x, y) {
        level.items.push({ type: "star", x, y });
      },
      // the key, or one of the three pieces of the map
      clue(kind, x, y) {
        if (event === "chave" && kind === "key") level.items.push({ type: "key", x, y });
        if (event === "mapa") level.items.push({ type: "piece", x, y });
      },
      // a gap too wide to jump: slingshot drops a bridge, the wizard builds steps, the dog dashes
      chasm(from, to) {
        level.hints.push({ x: from - 150, id: "chasm" });
        if (hero !== "crianca") return;
        const id = `bridge${from}`;
        level.targets.push({ x: (from + to) / 2, y: -150, id });
        level.bridges.push({ id, x: from, y: 0, w: to - from, h: 14 });
      },
      // a tall block: slingshot drops crates, the wizard makes a step, the dog goes under
      wall(x) {
        const tunnel = hero === "cachorro";
        level.walls.push({ x, y: -WALL_H, w: WALL_W, h: WALL_H, tunnel });
        level.solids.push({ x, y: -WALL_H, w: WALL_W, h: tunnel ? WALL_H - TUNNEL : WALL_H, hidden: true });
        level.hints.push({ x: x - 170, id: "wall" });
        if (hero === "crianca") {
          const id = `crate${x}`;
          level.targets.push({ x: x - 40, y: -215, id });
          level.crates.push({ id, x: x - 68, y: -68, w: 68, h: 68 });
          level.crates.push({ id, x: x + WALL_W, y: -68, w: 68, h: 68 });
        }
        return tunnel ? { x: x + WALL_W / 2, y: -18 } : { x: x + WALL_W / 2, y: -WALL_H - 28 };
      },
      // closes the way until the hero's power breaks it
      barrier(x) {
        level.arches.push({ x: x - 62, y: -460, w: 158, h: 330 });
        level.barriers.push({ x, y: -130, w: 34, h: 130 });
        level.hints.push({ x: x - 160, id: "barrier" });
      },
      goal(x, width) {
        level.goal = { x };
        level.width = width;
      },
    };
    return api;
  }

  const PLACES = {
    // night at the castle: moats, a lift up to the walls, a tower and floating stones
    castelo(b) {
      b.ground(0, 640);
      b.hint(0, "move");
      b.ledge(250, -76, 100);
      b.ledge(390, -150, 110);
      b.star(445, -186);
      b.hint(300, "guard");
      b.guard(400, 570, 1.2);
      b.chasm(640, 960);

      b.ground(960, 2480);
      b.flag(1010);
      b.guard(1110, 1300, 1.4);
      b.mover(1370, -6, 96, 0, -194, 320, "lift");
      b.hint(1250, "lift");
      b.ledge(1500, -200, 220);
      b.clue("piece", 1560, -232);
      b.star(1680, -232);
      const spot = b.wall(1870);
      b.clue("key", spot.x, spot.y);
      b.clue("piece", spot.x, spot.y);
      b.flag(2130);
      b.barrier(2300);
      b.flag(2400);
      b.chasm(2480, 2810);

      b.ground(2810, 3420);
      b.flag(2860);
      b.hint(2870, "spikes");
      b.spikes(2990, 64);
      b.spikes(3150, 80);
      b.guard(3270, 3370, 1.1);

      b.hint(3330, "float");
      b.mover(3436, -20, 112, 150, 0, 300, "stone");
      b.mover(3722, -20, 112, 148, 0, 260, "stone");
      b.star(3710, -130);

      b.ground(3980, 4560);
      b.flag(4030);
      b.guard(4130, 4330, 1.6);
      b.ledge(4180, -90, 100);
      b.ledge(4330, -170, 120);
      b.clue("piece", 4390, -204);
      b.chasm(4560, 4880);

      b.ground(4880, 5760);
      b.flag(4930);
      b.spikes(5070, 72);
      b.guard(5220, 5400, 1.7);
      b.ledge(5230, -96, 100);
      b.ledge(5340, -176, 90);
      b.star(5385, -212);
      b.goal(5580, 5760);
    },

    // the enchanted forest: mushrooms, a giant trunk, ravines and swinging vines
    floresta(b) {
      b.ground(0, 1180);
      b.hint(0, "move");
      b.level.shrooms.push({ x: 300, y: -26, w: 50 });
      b.hint(170, "shroom");
      b.ledge(390, -200, 190);
      b.clue("piece", 440, -234);
      b.star(545, -234);
      b.hint(330, "guard");
      b.guard(470, 640, 1.2);
      b.flag(690);
      const spot = b.wall(850);
      b.clue("key", spot.x, spot.y);
      b.clue("piece", spot.x, spot.y);
      b.flag(1100);
      b.chasm(1180, 1500);

      b.ground(1500, 2620);
      b.flag(1550);
      b.guard(1650, 1880, 1.5);
      b.level.shrooms.push({ x: 1960, y: -26, w: 50 });
      b.ledge(2050, -205, 120);
      b.ledge(2215, -262, 100);
      b.star(2265, -298);
      b.barrier(2430);
      b.flag(2550);
      b.chasm(2620, 2960);

      b.ground(2960, 3500);
      b.flag(3010);
      b.hint(3020, "spikes");
      b.spikes(3150, 70);
      b.ledge(3250, -90, 110);
      b.spikes(3330, 64);

      b.hint(3430, "float");
      b.mover(3515, -12, 105, 0, -100, 270, "vine");
      b.mover(3690, -110, 105, 0, 96, 230, "vine");
      b.mover(3865, -30, 105, 120, 0, 280, "vine");
      b.star(3742, -215);

      b.ground(4100, 4700);
      b.flag(4150);
      b.guard(4270, 4520, 1.7);
      b.ledge(4320, -100, 100);
      b.ledge(4470, -180, 120);
      b.clue("piece", 4530, -214);

      b.chasm(4700, 5000);
      b.ground(5000, 5280);
      b.flag(5030);
      b.guard(5130, 5210, 0.8);
      b.chasm(5280, 5580);

      b.ground(5580, 6100);
      b.flag(5620);
      b.star(5720, -96);
      b.goal(5920, 6100);
    },

    // the beach: rafts over the sea, a broken pier and a rocky headland
    praia(b) {
      b.ground(0, 560);
      b.hint(0, "move");
      b.ledge(250, -76, 90);
      b.ledge(370, -150, 90);
      b.star(415, -186);
      b.mover(572, -2, 128, 396, 0, 420, "raft");
      b.hint(420, "raft");
      b.clue("piece", 835, -82);

      b.ground(1100, 1640);
      b.flag(1150);
      b.hint(1140, "guard");
      b.guard(1270, 1500, 1.4);
      b.chasm(1640, 1960);

      b.ground(1960, 3600);
      b.flag(2010);
      const spot = b.wall(2200);
      b.clue("key", spot.x, spot.y);
      b.clue("piece", spot.x, spot.y);
      b.flag(2450);
      b.guard(2540, 2760, 1.5);
      b.ledge(2560, -92, 90);
      b.ledge(2690, -176, 110);
      b.star(2745, -212);
      b.barrier(2950);
      b.flag(3050);
      b.hint(3080, "spikes");
      b.spikes(3190, 66);
      b.ledge(3300, -92, 100);
      b.spikes(3420, 66);

      b.mover(3612, -4, 116, 210, 0, 320, "raft");
      b.mover(3958, -4, 116, 216, 0, 280, "raft");
      b.star(3945, -112);

      b.ground(4300, 4920);
      b.flag(4350);
      b.guard(4470, 4700, 1.7);
      b.ledge(4500, -90, 100);
      b.ledge(4650, -170, 120);
      b.clue("piece", 4710, -204);
      b.spikes(4790, 56);
      b.chasm(4920, 5240);

      b.ground(5240, 6040);
      b.flag(5290);
      b.guard(5420, 5640, 1.8);
      b.ledge(5450, -96, 100);
      b.ledge(5570, -176, 90);
      b.star(5615, -212);
      b.goal(5850, 6040);
    },
  };

  function build(config) {
    const api = builder(config.personagem, config.acontecimento);
    PLACES[config.lugar](api);
    return api.level;
  }

  return { build, WALL_H, TUNNEL };
})();
