(() => {
  const gameSection = document.getElementById("game-section");
  const gameTitleEl = document.getElementById("game-title");
  const gameObjectiveEl = document.getElementById("game-objective");
  const btnReiniciar = document.getElementById("btn-reiniciar");
  const btnFecharJogo = document.getElementById("btn-fechar-jogo");
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const W = canvas.width;
  const H = canvas.height;
  const GROUND_Y = 310;

  let currentLang = "pt";

  const GAME_TEXT = {
    pt: {
      defaultTitle: "Aventura Interativa",
      attackLabel: "Ataque",
      winTitle: "🎉 Aventura Concluída!",
      winSub: "Você completou a história! Clique no jogo para jogar novamente.",
      loseTitle: "💫 Quase lá!",
      loseSub: "Os guardiões te alcançaram. Clique no jogo para tentar de novo!",
      objChaveDone: "Objetivo: 🗝️ Chave pega! Vá até a porta 🚪 à direita!",
      objChaveWait: "Objetivo: Pegue a chave 🗝️ no alto e chegue à porta 🚪.",
      objMapaDone: "Objetivo: 🗺️ Mapa encontrado! Vá até o ❌ brilhante!",
      objMapaWait: "Objetivo: Pegue o mapa 🗺️ e siga até o ❌ do tesouro.",
      objCaixaDone: "Objetivo: Guardiões afastados! Abra a caixa misteriosa 📦 no alto!",
      objCaixaWait: (d) => `Objetivo: Afaste os guardiões (${d}/3) com cliques e abra a caixa 📦.`,
    },
    en: {
      defaultTitle: "Interactive Adventure",
      attackLabel: "Attack",
      winTitle: "🎉 Adventure Complete!",
      winSub: "You finished the story! Click the game to play again.",
      loseTitle: "💫 Almost there!",
      loseSub: "The guardians caught you. Click the game to try again!",
      objChaveDone: "Goal: 🗝️ Key collected! Head to the door 🚪 on the right!",
      objChaveWait: "Goal: Grab the key 🗝️ up high and reach the door 🚪.",
      objMapaDone: "Goal: 🗺️ Map found! Head to the glowing ❌!",
      objMapaWait: "Goal: Grab the map 🗺️ and reach the treasure ❌.",
      objCaixaDone: "Goal: Guardians cleared! Open the mystery box 📦 up high!",
      objCaixaWait: (d) => `Goal: Clear the guardians (${d}/3) by clicking and open the box 📦.`,
    },
  };

  const THEMES = {
    castelo: {
      skyTop: "#24273a",
      skyBottom: "#494d64",
      ground: "#5b5f73",
      groundTop: "#7a7f99",
      platform: "#8d6e63",
      platformBorder: "#5d4037",
      enemyColor: "#9d4edd",
    },
    floresta: {
      skyTop: "#90e0ef",
      skyBottom: "#d8f3dc",
      ground: "#6b4f35",
      groundTop: "#40916c",
      platform: "#8d5b4c",
      platformBorder: "#582f0e",
      enemyColor: "#5a189a",
    },
    praia: {
      skyTop: "#48cae4",
      skyBottom: "#caf0f8",
      ground: "#e9c46a",
      groundTop: "#f4d58d",
      platform: "#d4a373",
      platformBorder: "#bc6c25",
      enemyColor: "#e76f51",
    },
  };

  const HEROES = {
    crianca: {
      emoji: "🧒",
      attackColor: "#f59e0b",
      attackRadius: 6,
      attackSpeed: 8.5,
      attackName: { pt: "Estilingue", en: "Slingshot" },
    },
    mago: {
      emoji: "🧙",
      attackColor: "#8b5cf6",
      attackRadius: 8,
      attackSpeed: 7.5,
      attackName: { pt: "Feitiço", en: "Magic Spell" },
    },
    cachorro: {
      emoji: "🐶",
      attackColor: "#ec4899",
      attackRadius: 10,
      attackSpeed: 9.5,
      attackName: { pt: "Latido Sônico", en: "Sonic Bark" },
    },
  };

  const PLATFORMS = [
    { x: 130, y: 245, w: 125, h: 16 },
    { x: 300, y: 185, w: 135, h: 16 },
    { x: 485, y: 235, w: 120, h: 16 },
    { x: 595, y: 155, w: 125, h: 16 },
  ];

  const keys = {};
  let animId = null;
  let activeConfig = null;
  let gameState = null;

  function isGameOpen() {
    return !gameSection.classList.contains("hidden");
  }

  function createGameState(config) {
    return {
      config: { ...config },
      status: "playing",
      player: {
        x: 42,
        y: GROUND_Y - 40,
        w: 34,
        h: 40,
        vx: 0,
        vy: 0,
        facing: 1,
        onGround: false,
        hearts: 3,
        invuln: 0,
        cooldown: 0,
      },
      projectiles: [],
      particles: [],
      enemies: [
        { x: 240, y: GROUND_Y - 34, w: 32, h: 34, minX: 190, maxX: 430, speed: 1.5, dir: 1, hp: 2, flash: 0, alive: true },
        { x: 340, y: 185 - 34, w: 32, h: 34, minX: 300, maxX: 403, speed: 1.2, dir: -1, hp: 2, flash: 0, alive: true },
        { x: 540, y: GROUND_Y - 34, w: 32, h: 34, minX: 490, maxX: 660, speed: 1.7, dir: 1, hp: 2, flash: 0, alive: true },
      ],
      itemCollected: false,
      tick: 0,
    };
  }

  function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3.5;
      gameState.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 24 + Math.random() * 16,
        color,
        size: 3 + Math.random() * 3,
      });
    }
  }

  function updateObjectiveText() {
    if (!gameState) return;
    const t = GAME_TEXT[currentLang];
    const ac = gameState.config.acontecimento;
    const defeated = gameState.enemies.filter((e) => !e.alive).length;

    if (ac === "chave") {
      gameObjectiveEl.textContent = gameState.itemCollected ? t.objChaveDone : t.objChaveWait;
    } else if (ac === "mapa") {
      gameObjectiveEl.textContent = gameState.itemCollected ? t.objMapaDone : t.objMapaWait;
    } else {
      gameObjectiveEl.textContent = defeated >= 3 ? t.objCaixaDone : t.objCaixaWait(defeated);
    }
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  function update() {
    const s = gameState;
    s.tick += 1;

    s.particles = s.particles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 1;
      return p.life > 0;
    });

    if (s.status !== "playing") return;

    const p = s.player;
    const moveLeft = keys.KeyA || keys.ArrowLeft;
    const moveRight = keys.KeyD || keys.ArrowRight;
    const jumpPressed = keys.Space || keys.KeyW || keys.ArrowUp;
    const running = keys.ShiftLeft || keys.ShiftRight;

    const speed = running ? 5.2 : 3.4;

    if (moveLeft && !moveRight) {
      p.vx = -speed;
      p.facing = -1;
    } else if (moveRight && !moveLeft) {
      p.vx = speed;
      p.facing = 1;
    } else {
      p.vx *= 0.72;
      if (Math.abs(p.vx) < 0.2) p.vx = 0;
    }

    if (running && Math.abs(p.vx) > 3.5 && p.onGround && s.tick % 5 === 0) {
      spawnParticles(p.x + p.w / 2, p.y + p.h, "#ffffffaa", 2);
    }

    if (jumpPressed && p.onGround) {
      p.vy = -10.8;
      p.onGround = false;
    }

    p.vy += 0.52;
    if (p.vy > 12) p.vy = 12;

    p.x += p.vx;
    if (p.x < 0) p.x = 0;
    if (p.x + p.w > W) p.x = W - p.w;

    const prevBottom = p.y + p.h;
    p.y += p.vy;
    p.onGround = false;

    if (p.y + p.h >= GROUND_Y) {
      p.y = GROUND_Y - p.h;
      p.vy = 0;
      p.onGround = true;
    } else if (p.vy >= 0) {
      for (const plat of PLATFORMS) {
        const horizMatch = p.x + p.w > plat.x + 4 && p.x < plat.x + plat.w - 4;
        if (horizMatch && prevBottom <= plat.y + 4 && p.y + p.h >= plat.y) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
          break;
        }
      }
    }

    if (p.invuln > 0) p.invuln -= 1;
    if (p.cooldown > 0) p.cooldown -= 1;

    s.projectiles = s.projectiles.filter((proj) => {
      proj.x += proj.vx;
      proj.y += proj.vy;
      if (proj.x < -20 || proj.x > W + 20 || proj.y < -20 || proj.y > H + 20) {
        return false;
      }

      for (const enemy of s.enemies) {
        if (!enemy.alive) continue;
        const box = {
          x: proj.x - proj.r,
          y: proj.y - proj.r,
          w: proj.r * 2,
          h: proj.r * 2,
        };
        if (rectsOverlap(box, enemy)) {
          enemy.hp -= 1;
          enemy.flash = 10;
          spawnParticles(proj.x, proj.y, proj.color, 8);
          if (enemy.hp <= 0) {
            enemy.alive = false;
            spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, "#ffd166", 16);
            updateObjectiveText();
          }
          return false;
        }
      }
      return true;
    });

    for (const enemy of s.enemies) {
      if (!enemy.alive) continue;
      enemy.x += enemy.speed * enemy.dir;
      if (enemy.x <= enemy.minX) {
        enemy.x = enemy.minX;
        enemy.dir = 1;
      } else if (enemy.x >= enemy.maxX) {
        enemy.x = enemy.maxX;
        enemy.dir = -1;
      }
      if (enemy.flash > 0) enemy.flash -= 1;

      if (p.invuln === 0 && rectsOverlap(p, enemy)) {
        p.hearts -= 1;
        p.invuln = 60;
        p.vy = -6.5;
        p.vx = p.x < enemy.x ? -5 : 5;
        spawnParticles(p.x + p.w / 2, p.y + p.h / 2, "#ef4444", 12);
        if (p.hearts <= 0) {
          s.status = "lost";
        }
      }
    }

    const ac = s.config.acontecimento;
    if (ac === "chave") {
      const keyBox = { x: 350, y: 145, w: 32, h: 32 };
      const doorBox = { x: 695, y: GROUND_Y - 54, w: 42, h: 54 };
      if (!s.itemCollected && rectsOverlap(p, keyBox)) {
        s.itemCollected = true;
        spawnParticles(366, 160, "#facc15", 16);
        updateObjectiveText();
      }
      if (s.itemCollected && rectsOverlap(p, doorBox)) {
        s.status = "won";
        spawnParticles(716, GROUND_Y - 30, "#4ade80", 28);
      }
    } else if (ac === "mapa") {
      const mapBox = { x: 175, y: 205, w: 32, h: 32 };
      const xBox = { x: 642, y: 115, w: 34, h: 34 };
      if (!s.itemCollected && rectsOverlap(p, mapBox)) {
        s.itemCollected = true;
        spawnParticles(191, 221, "#38bdf8", 16);
        updateObjectiveText();
      }
      if (s.itemCollected && rectsOverlap(p, xBox)) {
        s.status = "won";
        spawnParticles(659, 132, "#facc15", 28);
      }
    } else if (ac === "caixa") {
      const defeated = s.enemies.filter((e) => !e.alive).length;
      const chestBox = { x: 640, y: 112, w: 38, h: 38 };
      if (defeated >= 3 && rectsOverlap(p, chestBox)) {
        s.status = "won";
        spawnParticles(659, 130, "#f472b6", 28);
      }
    }
  }

  function drawBackground(theme) {
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, theme.skyTop);
    grad.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, GROUND_Y);

    const lugar = gameState.config.lugar;
    if (lugar === "castelo") {
      ctx.fillStyle = "#fef3c7";
      ctx.beginPath();
      ctx.arc(650, 62, 26, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(60, 140, 90, 170);
      ctx.fillRect(220, 180, 120, 130);
      ctx.fillRect(520, 120, 110, 190);
    } else if (lugar === "floresta") {
      ctx.fillStyle = "rgba(45, 106, 79, 0.25)";
      [80, 210, 390, 560, 690].forEach((tx, idx) => {
        const th = 90 + (idx % 2) * 35;
        ctx.beginPath();
        ctx.moveTo(tx, GROUND_Y - th);
        ctx.lineTo(tx - 45, GROUND_Y);
        ctx.lineTo(tx + 45, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      });
    } else {
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(105, 65, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(0, 150, 199, 0.35)";
      ctx.fillRect(0, GROUND_Y - 34, W, 34);
    }

    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = theme.groundTop;
    ctx.fillRect(0, GROUND_Y, W, 10);

    for (const plat of PLATFORMS) {
      ctx.fillStyle = theme.platform;
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.strokeStyle = theme.platformBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
    }
  }

  function drawObjectiveEntities() {
    const s = gameState;
    const ac = s.config.acontecimento;
    const bob = Math.sin(s.tick * 0.08) * 4;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (ac === "chave") {
      if (!s.itemCollected) {
        ctx.font = "28px Segoe UI Emoji, sans-serif";
        ctx.fillText("🗝️", 366, 160 + bob);
      }
      ctx.fillStyle = s.itemCollected ? "#4ade80" : "#94a3b8";
      ctx.fillRect(695, GROUND_Y - 54, 42, 54);
      ctx.font = "28px Segoe UI Emoji, sans-serif";
      ctx.fillText("🚪", 716, GROUND_Y - 26);
    } else if (ac === "mapa") {
      if (!s.itemCollected) {
        ctx.font = "28px Segoe UI Emoji, sans-serif";
        ctx.fillText("🗺️", 191, 220 + bob);
      } else {
        ctx.font = "28px Segoe UI Emoji, sans-serif";
        ctx.fillText("❌", 659, 130 + bob);
      }
    } else {
      const defeated = s.enemies.filter((e) => !e.alive).length;
      if (defeated >= 3) {
        ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
        ctx.beginPath();
        ctx.arc(659, 131, 24 + bob * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = "30px Segoe UI Emoji, sans-serif";
      ctx.fillText("📦", 659, 131 + (defeated >= 3 ? bob : 0));
      if (defeated < 3) {
        ctx.font = "16px Segoe UI Emoji, sans-serif";
        ctx.fillText("🔒", 674, 118);
      }
    }
  }

  function draw() {
    const s = gameState;
    const t = GAME_TEXT[currentLang];
    const theme = THEMES[s.config.lugar];
    const hero = HEROES[s.config.personagem];

    drawBackground(theme);
    drawObjectiveEntities();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const enemy of s.enemies) {
      if (!enemy.alive) continue;
      ctx.fillStyle = enemy.flash > 0 ? "#ffffff" : theme.enemyColor;
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "22px Segoe UI Emoji, sans-serif";
      ctx.fillText("👻", enemy.x + enemy.w / 2, enemy.y + enemy.h / 2 + 1);
    }

    for (const proj of s.projectiles) {
      ctx.fillStyle = proj.color;
      ctx.beginPath();
      ctx.arc(proj.x, proj.y, proj.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const p = s.player;
    if (p.invuln % 6 < 4) {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      ctx.scale(p.facing, 1);
      ctx.font = "32px Segoe UI Emoji, sans-serif";
      ctx.fillText(hero.emoji, 0, 2);
      ctx.restore();
    }

    for (const part of s.particles) {
      ctx.fillStyle = part.color;
      ctx.fillRect(part.x, part.y, part.size, part.size);
    }

    ctx.textAlign = "left";
    ctx.font = "18px Segoe UI Emoji, sans-serif";
    const heartsStr = "❤️".repeat(Math.max(0, p.hearts)) + "🤍".repeat(Math.max(0, 3 - p.hearts));
    ctx.fillText(heartsStr, 14, 24);

    ctx.textAlign = "right";
    ctx.font = "bold 13px Segoe UI, sans-serif";
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(W - 185, 10, 172, 26);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${t.attackLabel}: ${hero.attackName[currentLang]}`, W - 20, 24);

    if (s.status !== "playing") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
      ctx.fillRect(0, 0, W, H);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 30px Segoe UI, sans-serif";
      ctx.fillText(s.status === "won" ? t.winTitle : t.loseTitle, W / 2, H / 2 - 22);

      ctx.font = "16px Segoe UI, sans-serif";
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(s.status === "won" ? t.winSub : t.loseSub, W / 2, H / 2 + 18);
    }
  }

  function loop() {
    update();
    draw();
    animId = requestAnimationFrame(loop);
  }

  function startOrRestart(config, title, lang = currentLang) {
    if (animId) cancelAnimationFrame(animId);
    currentLang = lang;
    activeConfig = { ...config };
    gameTitleEl.textContent = title || GAME_TEXT[currentLang].defaultTitle;
    gameState = createGameState(activeConfig);
    updateObjectiveText();
    gameSection.classList.remove("hidden");
    gameSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
    animId = requestAnimationFrame(loop);
  }

  canvas.addEventListener("mousedown", (e) => {
    if (!gameState) return;
    if (gameState.status !== "playing") {
      startOrRestart(activeConfig, gameTitleEl.textContent, currentLang);
      return;
    }

    const p = gameState.player;
    if (p.cooldown > 0) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const targetX = (e.clientX - rect.left) * scaleX;
    const targetY = (e.clientY - rect.top) * scaleY;

    const originX = p.x + p.w / 2;
    const originY = p.y + p.h / 2;
    const dx = targetX - originX;
    const dy = targetY - originY;
    const dist = Math.hypot(dx, dy) || 1;

    p.facing = dx >= 0 ? 1 : -1;
    const hero = HEROES[gameState.config.personagem];

    gameState.projectiles.push({
      x: originX,
      y: originY,
      vx: (dx / dist) * hero.attackSpeed,
      vy: (dy / dist) * hero.attackSpeed,
      r: hero.attackRadius,
      color: hero.attackColor,
    });

    p.cooldown = 14;
  });

  window.addEventListener("keydown", (e) => {
    if (!isGameOpen()) return;
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  btnReiniciar.addEventListener("click", () => {
    if (activeConfig) {
      startOrRestart(activeConfig, gameTitleEl.textContent, currentLang);
    }
  });

  btnFecharJogo.addEventListener("click", () => {
    if (animId) cancelAnimationFrame(animId);
    animId = null;
    gameSection.classList.add("hidden");
  });

  window.startStoryGame = startOrRestart;
  window.updateGameIfOpen = (config, title, lang = currentLang) => {
    if (isGameOpen()) {
      startOrRestart(config, title, lang);
    }
  };
  window.setGameLanguage = (lang, title) => {
    currentLang = lang;
    if (isGameOpen()) {
      gameTitleEl.textContent = title || GAME_TEXT[currentLang].defaultTitle;
      updateObjectiveText();
    }
  };
})();
