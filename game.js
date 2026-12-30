/* Screen side of the mini-game: drawing, keyboard, mouse, touch and the menus.
   The rules are in engine.js. */
(() => {
  const root = document.getElementById("game");
  const titleEl = document.getElementById("game-title");
  const objectiveEl = document.getElementById("game-objective");
  const heartsEl = document.getElementById("game-hearts");
  const starsEl = document.getElementById("game-stars");
  const stage = document.getElementById("game-stage");
  const canvas = document.getElementById("game-canvas");
  const toastEl = document.getElementById("game-toast");
  const screenEl = document.getElementById("game-screen");
  const touchEl = document.getElementById("game-touch");
  const powerLabel = document.getElementById("power-label");
  const powerIcon = document.getElementById("power-icon");
  const btnLang = document.getElementById("game-lang");
  const btnPause = document.getElementById("game-pause");
  const btnClose = document.getElementById("game-close");
  const ctx = canvas.getContext("2d");

  const STEP = 1000 / 60;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarse = window.matchMedia("(pointer: coarse)");

  const TEXT = {
    pt: {
      langButton: "EN",
      langCode: "en",
      langLabel: "EN – switch to English",
      pause: "Pausar",
      close: "Fechar o jogo",
      canvas: "Fase do minijogo",
      left: "Andar para a esquerda",
      right: "Andar para a direita",
      jump: "Pular",
      hearts: (n) => `Vidas: ${n} de 3`,
      stars: (n, total) => `Estrelas: ${n} de ${total}`,
      power: {
        crianca: { name: "Estilingue", button: "Atirar", about: "Acerte alvos para baixar pontes e derrubar caixas. Duas pedrinhas afastam um guardião, mesmo de longe." },
        mago: { name: "Magia", button: "Magia", about: "Crie pedras mágicas para subir e atravessar (são duas, e voltam quando você pisa no chão). Perto de um guardião, lança um feitiço." },
        cachorro: { name: "Latido e investida", button: "Latir", air: "Investida", about: "No chão, o latido espanta guardiões e quebra barreiras. No ar, a investida leva você muito mais longe. E você cabe em buracos baixos." },
      },
      goal: {
        chave: "Pegue a chave e leve até a porta, no fim da fase.",
        mapa: "Junte os 3 pedaços do mapa e siga até o X do tesouro.",
        caixa: "Afaste 3 guardiões para destrancar a caixa misteriosa, no fim da fase.",
      },
      objKey: "Pegue a chave",
      objDoor: "Chave na mão! Vá até a porta",
      objPieces: (n) => `Pedaços do mapa: ${n}/3`,
      objSpot: "Mapa completo! Vá até o X",
      objGuards: (n) => `Guardiões afastados: ${n}/3`,
      objBox: "Caixa destrancada! Vá até ela",
      locked: {
        chave: "A porta está trancada: falta a chave. Volte e procure no alto ou nos cantos.",
        mapa: "Ainda faltam pedaços do mapa. Siga a seta.",
        caixa: "A caixa está trancada: afaste 3 guardiões. Siga a seta.",
      },
      powerKeys: "aperte X ou clique",
      powerTouch: (name) => `toque em ${name}`,
      intro: "Seu poder",
      mission: "Missão",
      howKeys: "← → ou A D: andar · Espaço: pular · X ou clique: poder · Shift: correr · P: pausa",
      howTouch: "Setas para andar, ▲ para pular e o botão amarelo para o poder. Também dá para tocar na tela para mirar.",
      start: "▶ Começar",
      back: "Voltar à história",
      paused: "Jogo pausado",
      resume: "▶ Continuar",
      restart: "Recomeçar a fase",
      choose: "Criar outra história",
      loseTitle: "💫 Quase lá!",
      loseSub: "Acabaram os corações. Você pode continuar da última bandeira, sem perder o que já pegou.",
      fromFlag: "▶ Continuar da bandeira",
      winTitle: "🎉 Aventura Concluída!",
      winSub: "Você completou a história!",
      winTime: (time) => `Tempo: ${time}`,
      winStars: (n, total) => (n === total ? "Todas as estrelas!" : `Estrelas: ${n}/${total}. Dá para achar todas?`),
      again: "Jogar de novo",
      hint: {
        move: { keys: "Ande com ← → (ou A e D) e pule com Espaço.", touch: "Use as setas para andar e ▲ para pular." },
        guard: {
          crianca: (k) => `Um guardião! Atire com o estilingue: ${k}. Dois acertos bastam.`,
          mago: (k) => `Um guardião! Chegue perto e lance um feitiço: ${k}.`,
          cachorro: (k) => `Um guardião! Chegue perto e lata: ${k}.`,
        },
        chasm: {
          crianca: (k) => `Longe demais para pular. Acerte o alvo e a ponte aparece: ${k}.`,
          mago: (k) => `Longe demais! Pule e, no ar, crie uma pedra: ${k}. Depois pule de novo, de cima dela.`,
          cachorro: (k) => `Longe demais! Pule e, lá no alto, faça a investida: ${k}.`,
        },
        wall: {
          crianca: (k) => `Alto demais! Acerte o alvo para derrubar caixas e subir nelas: ${k}.`,
          mago: (k) => `Alto demais! Crie um degrau mágico: ${k}. Suba nele e pule de novo.`,
          cachorro: () => "Alto demais... mas há um buraco com pegadas. Passe por baixo!",
        },
        barrier: {
          crianca: (k) => `Caminho fechado. Três pedrinhas quebram a barreira: ${k}.`,
          mago: (k) => `Caminho fechado. Um feitiço desfaz a barreira: ${k}.`,
          cachorro: (k) => `Caminho fechado. Um latido bem de perto derruba a barreira: ${k}.`,
        },
        lift: "Suba no elevador e espere ele levar você ao alto.",
        raft: "Pule na jangada e deixe o mar levar você.",
        shroom: "O cogumelo faz você pular bem alto!",
        spikes: { castelo: "Espinhos de ferro: pule por cima!", floresta: "Espinheiros: pule por cima!", praia: "Ouriços: pule por cima!" },
        float: { castelo: "Pedras flutuantes: espere chegarem perto e pule.", floresta: "Cipós que balançam: espere a hora certa e pule.", praia: "" },
        empty: "Sem pedras mágicas: pise no chão para recuperar.",
        flag: "Bandeira salva!",
      },
    },
    en: {
      langButton: "PT",
      langCode: "pt-BR",
      langLabel: "PT – mudar para português",
      pause: "Pause",
      close: "Close the game",
      canvas: "Mini-game level",
      left: "Move left",
      right: "Move right",
      jump: "Jump",
      hearts: (n) => `Lives: ${n} of 3`,
      stars: (n, total) => `Stars: ${n} of ${total}`,
      power: {
        crianca: { name: "Slingshot", button: "Shoot", about: "Hit targets to lower bridges and drop crates. Two pebbles chase a guardian away, even from far off." },
        mago: { name: "Magic", button: "Magic", about: "Make magic stones to climb and cross (two of them, back when you touch the ground). Near a guardian, it casts a spell." },
        cachorro: { name: "Bark and dash", button: "Bark", air: "Dash", about: "On the ground, barking scares guardians and breaks barriers. In the air, the dash carries you much further. And you fit in low holes." },
      },
      goal: {
        chave: "Get the key and take it to the door at the end of the level.",
        mapa: "Collect the 3 map pieces and go to the treasure X.",
        caixa: "Chase away 3 guardians to unlock the mystery box at the end of the level.",
      },
      objKey: "Get the key",
      objDoor: "Key in hand! Go to the door",
      objPieces: (n) => `Map pieces: ${n}/3`,
      objSpot: "Map complete! Go to the X",
      objGuards: (n) => `Guardians chased away: ${n}/3`,
      objBox: "Box unlocked! Go to it",
      locked: {
        chave: "The door is locked: you need the key. Go back and look up high and in corners.",
        mapa: "Some map pieces are still missing. Follow the arrow.",
        caixa: "The box is locked: chase away 3 guardians. Follow the arrow.",
      },
      powerKeys: "press X or click",
      powerTouch: (name) => `tap ${name}`,
      intro: "Your power",
      mission: "Mission",
      howKeys: "← → or A D: move · Space: jump · X or click: power · Shift: run · P: pause",
      howTouch: "Arrows to move, ▲ to jump and the yellow button for your power. You can also tap the screen to aim.",
      start: "▶ Start",
      back: "Back to the story",
      paused: "Game paused",
      resume: "▶ Resume",
      restart: "Restart the level",
      choose: "Create another story",
      loseTitle: "💫 Almost there!",
      loseSub: "No hearts left. You can carry on from the last flag and keep what you collected.",
      fromFlag: "▶ Continue from the flag",
      winTitle: "🎉 Adventure Complete!",
      winSub: "You finished the story!",
      winTime: (time) => `Time: ${time}`,
      winStars: (n, total) => (n === total ? "All the stars!" : `Stars: ${n}/${total}. Can you find them all?`),
      again: "Play again",
      hint: {
        move: { keys: "Move with ← → (or A and D) and jump with Space.", touch: "Use the arrows to move and ▲ to jump." },
        guard: {
          crianca: (k) => `A guardian! Shoot with the slingshot: ${k}. Two hits are enough.`,
          mago: (k) => `A guardian! Get close and cast a spell: ${k}.`,
          cachorro: (k) => `A guardian! Get close and bark: ${k}.`,
        },
        chasm: {
          crianca: (k) => `Too far to jump. Hit the target and a bridge appears: ${k}.`,
          mago: (k) => `Too far! Jump and, in the air, make a stone: ${k}. Then jump again from it.`,
          cachorro: (k) => `Too far! Jump and, up high, dash: ${k}.`,
        },
        wall: {
          crianca: (k) => `Too high! Hit the target to drop crates and climb on them: ${k}.`,
          mago: (k) => `Too high! Make a magic step: ${k}. Climb on it and jump again.`,
          cachorro: () => "Too high... but there is a hole with paw prints. Go under it!",
        },
        barrier: {
          crianca: (k) => `The way is closed. Three pebbles break the barrier: ${k}.`,
          mago: (k) => `The way is closed. A spell undoes the barrier: ${k}.`,
          cachorro: (k) => `The way is closed. A bark up close knocks the barrier down: ${k}.`,
        },
        lift: "Get on the lift and let it take you up.",
        raft: "Jump on the raft and let the sea carry you.",
        shroom: "The mushroom makes you jump really high!",
        spikes: { castelo: "Iron spikes: jump over them!", floresta: "Thorn bushes: jump over them!", praia: "Sea urchins: jump over them!" },
        float: { castelo: "Floating stones: wait until they come close, then jump.", floresta: "Swinging vines: wait for the right moment and jump.", praia: "" },
        empty: "No magic stones left: touch the ground to get them back.",
        flag: "Flag saved!",
      },
    },
  };

  const ICONS = {
    crianca: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.5 8.8 10a4 4 0 0 0 1.7 1.7V14h3v-2.3a4 4 0 0 0 1.7-1.7L19 2.500l-2.700-1L13.800 8a2 2 0 0 1-3.600 0L7.700 1.500zM10.500 15h3v8h-3z"/></svg>',
    mago: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.5 2.7 6.6 7.1.5-5.4 4.6 1.700 6.900L12 16.300 5.900 20.100l1.700-6.900-5.400-4.600 7.100-.500z"/></svg>',
    cachorro: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h4l6-5v18l-6-5H3zm13.200-.6a6.500 6.500 0 0 1 0 9.2l-1.6-1.6a4.200 4.200 0 0 0 0-6zm3.200-3.2a11 11 0 0 1 0 15.6l-1.6-1.6a8.700 8.700 0 0 0 0-12.400z"/></svg>',
    dash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4.5 12 12l-9 7.5v-4.600L6.500 12 3 9.100zm9 0L21 12l-9 7.500v-4.600L15.500 12 12 9.100z"/></svg>',
  };

  let lang = "pt";
  let config = null;
  let getTitle = () => "";
  let onExit = null;
  let state = null;
  let screen = null; // null while playing, or "intro", "pause", "lost", "won"
  let screenSince = 0;
  let animId = null;
  let lastTime = 0;
  let pending = 0;
  let view = { w: 760, h: 430, ground: 340, scale: 1 };
  let cam = { x: 0, y: 0 };
  let particles = [];
  let rings = [];
  let beams = [];
  let toast = null;
  let squash = 0;
  let shake = 0;
  let touchSeen = false;
  let airLabel = null;
  const held = {};
  const latch = {};
  let aim = null;

  const t = () => TEXT[lang];
  const usingTouch = () => touchSeen || coarse.matches;
  const isOpen = () => !root.hidden;

  /* ---------- heads-up display ---------- */

  function objective() {
    const event = config.acontecimento;
    if (event === "chave") return ENGINE.ready(state) ? t().objDoor : t().objKey;
    if (event === "mapa") return ENGINE.ready(state) ? t().objSpot : t().objPieces(ENGINE.count(state, "piece"));
    return ENGINE.ready(state) ? t().objBox : t().objGuards(Math.min(3, ENGINE.cleared(state)));
  }

  function updateHud() {
    if (!state) return;
    const goalText = objective();
    if (objectiveEl.textContent !== goalText) objectiveEl.textContent = goalText;
    heartsEl.textContent = "❤️".repeat(Math.max(0, state.hearts)) + "🤍".repeat(3 - Math.max(0, state.hearts));
    heartsEl.setAttribute("aria-label", t().hearts(Math.max(0, state.hearts)));
    const [stars, total] = starCount();
    starsEl.textContent = "★".repeat(stars) + "☆".repeat(total - stars);
    starsEl.setAttribute("aria-label", t().stars(stars, total));
  }

  // [collected, how many the level has]
  const starCount = () => [ENGINE.count(state, "star"), state.level.items.filter((item) => item.type === "star").length];

  function updatePowerButton(force) {
    if (!state) return;
    const hero = config.personagem;
    const air = hero === "cachorro" && !state.p.onGround;
    if (!force && air === airLabel) return;
    airLabel = air;
    powerLabel.textContent = air ? t().power[hero].air : t().power[hero].button;
    powerIcon.innerHTML = ICONS[air ? "dash" : hero];
  }

  function applyTexts() {
    btnLang.textContent = `🌐 ${t().langButton}`;
    btnLang.setAttribute("aria-label", t().langLabel);
    btnLang.lang = t().langCode;
    btnPause.setAttribute("aria-label", t().pause);
    btnClose.setAttribute("aria-label", t().close);
    canvas.setAttribute("aria-label", t().canvas);
    for (const [key, name] of [["left", t().left], ["right", t().right], ["jump", t().jump]]) {
      touchEl.querySelector(`[data-k="${key}"]`).setAttribute("aria-label", name);
    }
    titleEl.textContent = getTitle();
    updatePowerButton(true);
    updateHud();
    if (toast) showToast(toast.id);
    if (screen) showScreen(screen, true);
  }

  function hintText(id) {
    const hints = t().hint;
    const power = t().power[config.personagem];
    const key = usingTouch() ? t().powerTouch(id === "chasm" && power.air ? power.air : power.button) : t().powerKeys;
    if (id === "move") return usingTouch() ? hints.move.touch : hints.move.keys;
    if (id === "locked") return t().locked[config.acontecimento];
    if (id === "spikes" || id === "float") return hints[id][config.lugar];
    const entry = hints[id];
    if (typeof entry === "string") return entry;
    return entry[config.personagem](key);
  }

  function showToast(id, frames = 420) {
    const text = hintText(id);
    if (!text) return;
    toast = { id, left: frames };
    toastEl.textContent = text;
  }

  function hideToast() {
    toast = null;
    toastEl.textContent = "";
  }

  /* ---------- menus over the game ---------- */

  const formatTime = (frames) => {
    const seconds = Math.round(frames / 60);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  };

  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function showScreen(name, redraw = false) {
    const focused = [...screenEl.querySelectorAll("button")].indexOf(document.activeElement);
    screen = name;
    btnPause.setAttribute("aria-pressed", name === "pause");
    if (!redraw) screenSince = performance.now();
    releaseAll();
    const card = element("div", "game-card");
    const buttons = element("div", "game-card-actions");
    const action = (label, run, main) => {
      const button = element("button", main ? "btn btn-play" : "btn btn-secondary", label);
      button.type = "button";
      button.addEventListener("click", (event) => {
        // a key or finger still held from playing must not skip the menu
        if (event.detail !== 0 && performance.now() - screenSince < 350) return;
        run();
      });
      buttons.append(button);
      return button;
    };
    const hero = config.personagem;
    let main;

    if (name === "intro") {
      card.append(element("h3", "", getTitle()));
      const row = element("div", "game-power");
      const portrait = element("canvas", "game-portrait");
      portrait.setAttribute("aria-hidden", "true");
      const about = element("div");
      about.append(element("strong", "", `${t().intro}: ${t().power[hero].name}`), element("p", "", t().power[hero].about));
      row.append(portrait, about);
      card.append(row);
      const mission = element("p", "game-mission");
      mission.append(element("strong", "", `${t().mission}: `), t().goal[config.acontecimento]);
      card.append(mission, element("p", "game-how", usingTouch() ? t().howTouch : t().howKeys));
      main = action(t().start, play, true);
      action(t().back, close);
      card.append(buttons);
      screenEl.replaceChildren(card);
      ART.icon(portrait, "personagem", hero);
    } else {
      if (name === "pause") {
        card.append(element("h3", "", t().paused), element("p", "game-mission", objective()), element("p", "game-how", usingTouch() ? t().howTouch : t().howKeys));
        main = action(t().resume, play, true);
        action(t().restart, restart);
        action(t().back, close);
      } else if (name === "lost") {
        card.append(element("h3", "", t().loseTitle), element("p", "", t().loseSub));
        main = action(t().fromFlag, () => {
          ENGINE.resume(state);
          snapCamera();
          updateHud();
          play();
        }, true);
        action(t().restart, restart);
        action(t().back, close);
      } else {
        const [stars, total] = starCount();
        const big = element("p", "game-win-stars", "★".repeat(stars) + "☆".repeat(total - stars));
        big.setAttribute("aria-hidden", "true");
        card.append(element("h3", "", t().winTitle), element("p", "", t().winSub), big, element("p", "game-mission", t().winStars(stars, total)), element("p", "game-time", t().winTime(formatTime(state.t))));
        main = action(t().again, restart, true);
        action(t().back, close);
        action(t().choose, () => close("choices"));
      }
      card.append(buttons);
      screenEl.replaceChildren(card);
    }
    screenEl.hidden = false;
    root.classList.remove("playing");
    if (!redraw) main.focus({ preventScroll: true });
    else if (focused >= 0) screenEl.querySelectorAll("button")[focused].focus({ preventScroll: true });
    else if (!root.contains(document.activeElement)) main.focus({ preventScroll: true });
    screenEl.scrollTop = 0;
  }

  function play() {
    screen = null;
    btnPause.setAttribute("aria-pressed", "false");
    screenEl.hidden = true;
    screenEl.replaceChildren();
    root.classList.add("playing");
    releaseAll();
    canvas.focus({ preventScroll: true });
    lastTime = performance.now();
    pending = 0;
  }

  function reset() {
    state = ENGINE.create(config);
    particles = [];
    rings = [];
    beams = [];
    squash = 0;
    shake = 0;
    airLabel = null;
    hideToast();
    snapCamera();
    updateHud();
    updatePowerButton(true);
  }

  function restart() {
    reset();
    play();
  }

  /* ---------- reacting to the rules ---------- */

  function burst(x, y, color, count) {
    if (calm.matches) count = Math.ceil(count / 4);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3.6;
      particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.2, life: 24 + Math.random() * 20, color, size: 3 + Math.random() * 3.5 });
    }
  }

  function react(event) {
    const { k, x, y } = event;
    if (k === "jump") burst(x, y, "rgba(255,255,255,0.75)", 4);
    else if (k === "shot") burst(x, y, "#dfe3ee", 3);
    else if (k === "hit" || k === "crack") burst(x, y, "#fff3c4", 8);
    else if (k === "break") burst(x, y, "#d9c2a0", 26);
    else if (k === "poof") burst(x, y, "#e9d5ff", 22);
    else if (k === "open") {
      burst(x, y, "#7ee08f", 22);
      rings.push({ x, y, r: 10, max: 90, color: "126,224,143" });
    } else if (k === "bark") rings.push({ x, y, r: 16, max: 135, color: "255,214,90" });
    else if (k === "dash") burst(x, y, "#ffffff", 12);
    else if (k === "stone") burst(x, y, "#8ce9ff", 12);
    else if (k === "spell") {
      beams.push({ x, y, tx: event.tx, ty: event.ty, life: 14 });
      burst(event.tx, event.ty, "#8ce9ff", 18);
    } else if (k === "bounce") {
      squash = 12;
      burst(x, y, "#ffffff", 8);
    } else if (k === "take") {
      burst(x, y, "#ffd93d", 20);
      rings.push({ x, y, r: 8, max: 60, color: "255,217,61" });
    } else if (k === "hurt") {
      burst(x, y, "#ef4444", 16);
      shake = calm.matches ? 0 : 14;
      updateHud();
    } else if (k === "respawn") snapCamera();
    else if (k === "flag") {
      burst(x + 10, y, "#ffc62b", 18);
      showToast("flag", 110);
    } else if (k === "goal") updateHud();
    else if (k === "hint") showToast(event.id);
    else if (k === "locked") showToast("locked", 260);
    else if (k === "empty") showToast("empty", 160);
    else if (k === "win") {
      for (const color of ["#ffd93d", "#4cc46a", "#e8474f", "#5bc0eb"]) burst(x, y - 30, color, 22);
    }
  }

  function input() {
    const down = (k) => Boolean(held[k] || latch[k]);
    const result = { left: down("left"), right: down("right"), jump: down("jump"), power: down("power"), run: Boolean(held.run), aim };
    for (const k in latch) delete latch[k];
    aim = null;
    return result;
  }

  let endTimer = 0;

  function update() {
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.09;
      p.life -= 1;
    }
    particles = particles.filter((p) => p.life > 0);
    for (const r of rings) r.r += 7;
    rings = rings.filter((r) => r.r < r.max);
    for (const b of beams) b.life -= 1;
    beams = beams.filter((b) => b.life > 0);
    if (squash) squash -= 1;
    if (shake) shake -= 1;

    if (screen) return;
    if (state.status !== "playing") {
      endTimer -= 1;
      if (endTimer <= 0) {
        hideToast();
        showScreen(state.status);
      }
      return;
    }
    ENGINE.step(state, input());
    state.fx.forEach(react);
    if (state.status !== "playing") endTimer = 45;
    if (toast && --toast.left <= 0) hideToast();
    updatePowerButton();
    followCamera(0.12);
  }

  /* ---------- camera and drawing ---------- */

  function resize() {
    if (!isOpen()) return;
    const cssW = stage.clientWidth;
    const cssH = stage.clientHeight;
    if (!cssW || !cssH) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(cssW * ratio);
    canvas.height = Math.round(cssH * ratio);
    let h = 440;
    let w = (h * cssW) / cssH;
    if (w < 460) {
      w = 460;
      h = (w * cssH) / cssW;
    }
    const scale = canvas.width / w;
    // room under the ground: more on tall screens, and above the buttons that float over the game
    let below = Math.max(72, h > 560 ? h * 0.2 : h * 0.16);
    if (usingTouch() && cssW > cssH) below = Math.max(below, (92 * w) / cssW);
    view = { w, h, ground: h - Math.min(below, h * 0.34), scale };
    if (state) snapCamera();
  }

  function cameraTarget() {
    const p = state.p;
    const lead = p.facing > 0 ? 0.38 : 0.62;
    const max = state.level.width - view.w;
    const x = max <= 0 ? max / 2 : Math.max(0, Math.min(max, p.x + p.w / 2 - view.w * lead));
    const y = Math.min(0, p.y + view.ground - Math.max(130, view.h * 0.3));
    return { x, y };
  }

  function followCamera(ease) {
    const target = cameraTarget();
    cam.x += (target.x - cam.x) * ease;
    cam.y += (target.y - cam.y) * ease;
  }

  function snapCamera() {
    if (state) cam = cameraTarget();
  }

  function dashedBox(x, y, w, h) {
    ctx.setLineDash([9, 7]);
    ART.box(ctx, x, y, w, h, 6, "rgba(255,255,255,0.12)", 2.5, "rgba(255,255,255,0.85)");
    ctx.setLineDash([]);
  }

  function nextObjective() {
    const level = state.level;
    const event = config.acontecimento;
    if (ENGINE.ready(state)) return { x: level.goal.x, y: -40 };
    if (event === "caixa") {
      const here = state.p.x;
      const alive = state.guards.filter((g) => !g.gone).sort((a, b) => Math.abs(a.x - here) - Math.abs(b.x - here));
      return alive[0] ? { x: alive[0].x, y: -20 } : null;
    }
    const type = event === "chave" ? "key" : "piece";
    return level.items.find((item, i) => item.type === type && !state.taken[i]) || null;
  }

  function drawArrow() {
    const target = nextObjective();
    if (!target) return;
    const sx = target.x - cam.x;
    if (sx > 20 && sx < view.w - 20) return;
    const side = sx <= 20 ? -1 : 1;
    const x = (side < 0 ? 42 : view.w - 42) + Math.sin(state.t * 0.12) * 4 * side;
    const y = Math.max(90, Math.min(view.ground - 60, target.y + view.ground - cam.y));
    ART.poly(ctx, "#ffc62b", [x + 18 * side, y - 13, x + 37 * side, y, x + 18 * side, y + 13], 3);
    ART.oval(ctx, x, y, 24, 24, "#fff6e3", 3.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.clip();
    drawGoalIcon();
    ctx.restore();
  }

  // a small picture of what the arrow points at, centred on 0,0
  function drawGoalIcon() {
    const event = config.acontecimento;
    const ready = ENGINE.ready(state);
    if (event === "chave") {
      if (ready) {
        ctx.scale(0.45, 0.45);
        ART.door(ctx, 0, 38, true);
      } else ART.key(ctx, -2, 2);
    } else if (event === "mapa") {
      if (ready) ART.cross(ctx, 0, 0, 10, 6);
      else ART.map(ctx, 0, 0);
    } else if (ready) {
      ctx.scale(0.8, 0.8);
      ART.parcel(ctx, 0, 2, true);
    } else {
      ART.guard(ctx, config.lugar, 0, 17, state.t, 1);
    }
  }

  function drawWorld() {
    const level = state.level;
    const place = config.lugar;
    const now = state.t;
    const from = cam.x - 120;
    const to = cam.x + view.w + 120;
    const seen = (x, w = 0) => x + w > from && x < to;
    const depth = view.h - view.ground + Math.abs(cam.y) + 60;

    const grounds = level.solids.filter((s) => s.y === 0 && !s.hidden);
    for (let i = 0; i + 1 < grounds.length; i++) {
      const gapFrom = grounds[i].x + grounds[i].w;
      const gapTo = grounds[i + 1].x;
      if (seen(gapFrom, gapTo - gapFrom)) ART.abyss(ctx, place, gapFrom, gapTo, Math.max(depth, 140), now);
    }

    level.arches.forEach((a) => seen(a.x, a.w) && ART.arch(ctx, place, a.x, a.y, a.w, a.h));
    for (const g of grounds) {
      if (!seen(g.x, g.w)) continue;
      const left = Math.max(g.x, from - 40);
      const right = Math.min(g.x + g.w, to + 40);
      ART.ground(ctx, place, left, 0, right - left, Math.max(depth, 120));
    }
    level.walls.forEach((w) => seen(w.x, w.w) && ART.wall(ctx, place, w.x, w.y, w.w, w.h, w.tunnel));

    for (const b of level.bridges) {
      if (!seen(b.x, b.w)) continue;
      if (state.open[b.id]) ART.bridge(ctx, b.x, b.y, b.w);
      else dashedBox(b.x, b.y, b.w, b.h);
    }
    for (const c of level.crates) {
      if (!seen(c.x, c.w)) continue;
      if (state.open[c.id]) ART.crate(ctx, c.x, c.y, c.w, c.h);
      else dashedBox(c.x, c.y, c.w, c.h);
    }

    for (const sp of level.spikes) {
      if (!seen(sp.x, sp.w)) continue;
      for (let x = sp.x; x < sp.x + sp.w - 4; x += 16) {
        if (place === "praia") {
          for (let a = -2.8; a < -0.2; a += 0.42) ART.seg(ctx, "#3b1f52", 2.4, [x + 8, -5, x + 8 + Math.cos(a) * 15, -5 + Math.sin(a) * 15]);
          ART.oval(ctx, x + 8, -5, 7, 6, "#5d3b80", 2);
        } else if (place === "floresta") {
          ART.poly(ctx, "#8a2f4f", [x, 0, x + 3, -10, x, -13, x + 6, -11, x + 8, -19, x + 11, -11, x + 17, -14, x + 13, -8, x + 16, 0], 2);
        } else {
          ART.poly(ctx, "#dfe3ee", [x, 0, x + 8, -18, x + 16, 0], 2.2);
        }
      }
    }

    level.ledges.forEach((l) => seen(l.x, l.w) && ART.ledge(ctx, place, l.x, l.y, l.w));
    level.movers.forEach((m) => {
      const at = ENGINE.moverAt(m, now);
      if (!seen(at.x, at.w)) return;
      if (m.look === "raft") ART.raft(ctx, at.x, at.y, at.w);
      else if (m.look === "lift") ART.lift(ctx, at.x, at.y, at.w);
      else if (m.look === "vine") {
        ART.seg(ctx, "#3f7a4f", 4, [at.x + 12, at.y, at.x + at.w / 2, at.y - 330, at.x + at.w - 12, at.y]);
        ART.ledge(ctx, place, at.x, at.y, at.w);
      } else {
        ART.glow(ctx, at.x + at.w / 2, at.y + 22, 46, "170,140,255", 0.55);
        ART.ledge(ctx, place, at.x, at.y, at.w);
      }
    });
    level.shrooms.forEach((s) => seen(s.x, s.w) && ART.shroom(ctx, s.x, s.y, squash > 0));
    level.flags.forEach((x) => seen(x, 40) && ART.flag(ctx, x, state.checkpoint >= x, now));
    level.targets.forEach((tg) => seen(tg.x - 30, 60) && ART.target(ctx, tg.x, tg.y, Boolean(state.open[tg.id]), now));
    level.barriers.forEach((b, i) => state.barriers[i] > 0 && seen(b.x, b.w) && ART.barrier(ctx, place, b.x, b.y, b.w, b.h, state.barriers[i]));

    const goal = level.goal;
    if (seen(goal.x - 60, 120)) {
      const open = ENGINE.ready(state);
      if (config.acontecimento === "chave") ART.door(ctx, goal.x, 0, open);
      else if (config.acontecimento === "mapa") ART.spot(ctx, goal.x, 0, open, now);
      else ART.parcel(ctx, goal.x, -18, open);
    }

    const bob = Math.sin(now * 0.08) * 4;
    level.items.forEach((item, i) => {
      if (state.taken[i] || !seen(item.x - 30, 60)) return;
      if (item.type === "star") ART.starItem(ctx, item.x, item.y + bob, now);
      else if (item.type === "key") ART.key(ctx, item.x, item.y + bob);
      else ART.map(ctx, item.x, item.y + bob);
    });

    for (const g of state.guards) {
      if (!seen(g.x - 30, 60)) continue;
      if (g.gone) {
        if (g.gone < 30) {
          ctx.globalAlpha = 1 - g.gone / 30;
          ART.guard(ctx, place, g.x, -g.gone * 2.5, now, g.dir);
          ctx.globalAlpha = 1;
        }
        continue;
      }
      ART.guard(ctx, place, g.x, 0, now, g.dir);
      if (g.flash > 0 || g.hp < 2) {
        ART.box(ctx, g.x - 14, -52, 28, 7, 3, "#fff", 2);
        ART.box(ctx, g.x - 13, -51, 13 * g.hp, 5, 2, "#ef4444");
      }
    }

    for (const st of state.stones) ART.stone(ctx, st.x, st.y, st.w, st.life, now);
    for (const shot of state.shots) ART.pebble(ctx, shot.x, shot.y);

    const p = state.p;
    const feet = p.y + p.h;
    if (p.invuln % 10 < 6) {
      const moving = p.onGround && Math.abs(p.vx) > 0.5;
      if (p.dash > 0) {
        ctx.globalAlpha = 0.35;
        ART.hero(ctx, config.personagem, p.x + p.w / 2 - p.facing * 30, feet, p.facing, { air: true, t: now });
        ctx.globalAlpha = 1;
      }
      ART.hero(ctx, config.personagem, p.x + p.w / 2, feet, p.facing, {
        swing: moving ? Math.sin(now * 0.35) : 0,
        air: !p.onGround,
        power: p.using > 0,
        t: now,
      });
    }
    if (config.personagem === "mago") {
      for (let i = 0; i < 2; i++) ART.star(ctx, p.x + p.w / 2 - 9 + i * 18, p.y - 34, 5.5, i < p.charges ? "#8ce9ff" : "rgba(255,255,255,0.3)", 1.5);
    }

    for (const b of beams) {
      ART.seg(ctx, "rgba(140,233,255,0.55)", b.life, [b.x, b.y, b.tx, b.ty]);
      ART.seg(ctx, "#fff", b.life * 0.35, [b.x, b.y, b.tx, b.ty]);
    }
    for (const r of rings) {
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.lineWidth = 5;
      ctx.strokeStyle = `rgba(${r.color},${Math.max(0, 1 - r.r / r.max)})`;
      ctx.stroke();
    }
    for (const part of particles) {
      ctx.fillStyle = part.color;
      ctx.fillRect(part.x, part.y, part.size, part.size);
    }
  }

  function draw() {
    if (!canvas.width) return;
    ctx.setTransform(view.scale, 0, 0, view.scale, 0, 0);
    ART.sky(ctx, config.lugar, view.w, view.h, cam.x, view.ground - cam.y * 0.6, state.t);
    ctx.save();
    const dx = shake ? Math.sin(shake * 2.3) * shake * 0.35 : 0;
    ctx.translate(-cam.x + dx, view.ground - cam.y);
    drawWorld();
    ctx.restore();
    drawArrow();
  }

  // fixed 60 steps per second, whatever the screen refresh rate
  function loop(now) {
    pending = Math.min(pending + (now - lastTime), STEP * 5);
    lastTime = now;
    while (pending >= STEP - 1) {
      update();
      pending -= STEP;
      if (!isOpen()) return;
    }
    draw();
    animId = requestAnimationFrame(loop);
  }

  /* ---------- opening and closing ---------- */

  function open(options) {
    config = { ...options.config };
    getTitle = options.title;
    onExit = options.onExit;
    lang = options.lang;
    root.hidden = false;
    document.documentElement.classList.add("game-open");
    if (!history.state || !history.state.game) history.pushState({ game: true }, "");
    reset();
    resize();
    applyTexts();
    showScreen("intro");
    lastTime = performance.now();
    pending = STEP;
    cancelAnimationFrame(animId);
    animId = requestAnimationFrame(loop);
  }

  function shut(where) {
    if (!isOpen()) return;
    cancelAnimationFrame(animId);
    animId = null;
    root.hidden = true;
    screen = null;
    releaseAll();
    hideToast();
    document.documentElement.classList.remove("game-open");
    if (onExit) onExit(where);
  }

  function close(where) {
    shut(typeof where === "string" ? where : "story");
    if (history.state && history.state.game) history.back();
  }

  window.addEventListener("popstate", () => shut("story"));
  // a reload while playing must not leave the "inside the game" history entry behind
  if (history.state && history.state.game) history.back();

  /* ---------- controls ---------- */

  const KEYS = {
    ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
    Space: "jump", ArrowUp: "jump", KeyW: "jump",
    KeyX: "power", KeyJ: "power", KeyK: "power", KeyE: "power",
    ShiftLeft: "run", ShiftRight: "run",
  };
  const downCodes = new Set();

  function releaseAll() {
    for (const k in held) delete held[k];
    for (const k in latch) delete latch[k];
    downCodes.clear();
    aim = null;
    pointers.clear();
    paintButtons();
  }

  window.addEventListener("keydown", (e) => {
    if (!isOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "Escape" || e.code === "KeyP") {
      e.preventDefault();
      if (e.repeat) return;
      if (!screen && state.status === "playing") showScreen("pause");
      else if (screen === "pause") play();
      else if (e.code === "Escape") close();
      return;
    }
    if (e.code === "Tab") {
      // keep the focus inside the game while it is open
      const items = [...root.querySelectorAll("button")].filter((b) => b.offsetParent && getComputedStyle(b).visibility !== "hidden");
      const index = items.indexOf(document.activeElement);
      e.preventDefault();
      if (items.length) items[(index + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
      return;
    }
    if (screen) {
      // a key still held from playing must not press the menu button that just got the focus
      if (e.repeat && (e.code === "Space" || e.code === "Enter")) e.preventDefault();
      return;
    }
    const action = KEYS[e.code];
    if (!action) return;
    e.preventDefault();
    if (e.repeat) return;
    downCodes.add(e.code);
    held[action] = true;
    latch[action] = true;
  });

  window.addEventListener("keyup", (e) => {
    const action = KEYS[e.code];
    if (!action || !downCodes.delete(e.code)) return;
    // another key for the same action may still be down (A and left arrow, for instance)
    held[action] = [...downCodes].some((code) => KEYS[code] === action);
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (screen || !state) return;
    e.preventDefault();
    canvas.focus({ preventScroll: true });
    const rect = canvas.getBoundingClientRect();
    aim = {
      x: ((e.clientX - rect.left) / rect.width) * view.w + cam.x,
      y: ((e.clientY - rect.top) / rect.height) * view.h - view.ground + cam.y,
    };
  });

  const pointers = new Map();

  function paintButtons() {
    const active = new Set(pointers.values());
    for (const button of touchEl.querySelectorAll("[data-k]")) button.classList.toggle("down", active.has(button.dataset.k));
  }

  function syncTouch() {
    const active = new Set(pointers.values());
    for (const k of ["left", "right", "jump", "power"]) held[k] = active.has(k);
    paintButtons();
  }

  function buttonAt(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const button = el && el.closest("#game-touch [data-k]");
    return button ? button.dataset.k : null;
  }

  touchEl.addEventListener("pointerdown", (e) => {
    const k = buttonAt(e);
    if (!k || screen) return;
    e.preventDefault();
    if (touchEl.hasPointerCapture && !touchEl.hasPointerCapture(e.pointerId)) touchEl.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, k);
    latch[k] = true;
    syncTouch();
  });

  // sliding a thumb from one arrow to the other changes direction without lifting it
  touchEl.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    const k = buttonAt(e);
    const before = pointers.get(e.pointerId);
    if (k && k !== before && (k === "left" || k === "right") && (before === "left" || before === "right")) {
      pointers.set(e.pointerId, k);
      syncTouch();
    }
  });

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    touchEl.addEventListener(type, (e) => {
      if (pointers.delete(e.pointerId)) syncTouch();
    });
  }

  // screen readers and keyboards press the on-screen buttons without a pointer
  touchEl.addEventListener("click", (e) => {
    const button = e.target.closest("[data-k]");
    if (button && e.detail === 0 && !screen) latch[button.dataset.k] = true;
  });

  root.addEventListener("contextmenu", (e) => e.preventDefault());

  window.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" || touchSeen) return;
    const before = usingTouch();
    touchSeen = true;
    document.documentElement.classList.add("touch");
    resize();
    if (isOpen() && !before) applyTexts();
  }, true);

  window.addEventListener("blur", () => {
    releaseAll();
    if (isOpen() && !screen && state.status === "playing") showScreen("pause");
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && isOpen() && !screen && state.status === "playing") showScreen("pause");
  });

  btnLang.addEventListener("click", () => {
    window.setLanguage(lang === "pt" ? "en" : "pt");
    if (!screen) canvas.focus({ preventScroll: true });
  });
  btnPause.addEventListener("click", () => {
    if (screen === "pause") play();
    else if (!screen && state.status === "playing") showScreen("pause");
  });
  btnClose.addEventListener("click", () => close());
  toastEl.addEventListener("click", hideToast);

  new ResizeObserver(resize).observe(stage);

  window.StoryGame = {
    open,
    close,
    setLanguage(next) {
      lang = next;
      if (isOpen()) applyTexts();
    },
  };
})();
