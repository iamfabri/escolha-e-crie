const state = {
  personagem: null,
  lugar: null,
  acontecimento: null,
};

const LANG_KEY = "escolha-e-crie-lang";

function readLanguage() {
  const asked = new URLSearchParams(location.search).get("lang");
  if (asked === "pt" || asked === "en") {
    saveLanguage(asked);
    history.replaceState(history.state, "", location.pathname + location.hash);
    return asked;
  }
  try {
    return localStorage.getItem(LANG_KEY) === "en" ? "en" : "pt";
  } catch {
    return "pt";
  }
}

function saveLanguage(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // storage blocked: the choice lasts until the page is closed
  }
}

let currentLang = readLanguage();
let lastStoryIndices = null;
let storyConfig = null;

const UI_TEXT = {
  pt: {
    htmlLang: "pt-BR",
    locale: "pt_BR",
    otherLocale: "en_US",
    homeUrl: "https://iamfabri.com/pt-br/",
    pageTitle: "Escolha e Crie — Gerador de Histórias",
    description: "Escolha personagem, lugar e acontecimento, monte a sua história e jogue a aventura que você criou.",
    shareTitle: "Escolha e Crie",
    badge: "Jogo de Histórias",
    mainTitle: "Escolha e Crie",
    subtitle: "Pequenas escolhas podem gerar grandes histórias!",
    q1: "Quem é o personagem?",
    q2: "Onde a história acontece?",
    q3: "O que acontece?",
    opt_crianca: "Criança",
    opt_mago: "Mago",
    opt_cachorro: "Cachorro",
    opt_castelo: "Castelo",
    opt_floresta: "Floresta",
    opt_praia: "Praia",
    opt_chave: "Encontrou uma chave",
    opt_mapa: "Achou um mapa",
    opt_caixa: "Recebeu uma caixa misteriosa",
    powers: {
      crianca: "No jogo: estilingue, que acerta alvos e guardiões de longe.",
      mago: "No jogo: magia, que cria pedras para subir e desfaz obstáculos.",
      cachorro: "No jogo: latido, investida no ar e passagem por buracos.",
    },
    missing: { personagem: "o personagem", lugar: "o lugar", acontecimento: "o acontecimento" },
    needs: (list) => `Falta escolher ${list}.`,
    and: " e ",
    readyText: "Tudo pronto!",
    btnSortear: "🎲 Sortear tudo",
    btnGerar: "✨ Criar História",
    btnJogar: "🎮 Jogar esta história!",
    btnOutra: "🔄 Gerar outra variação",
    btnCopiar: "📋 Copiar história",
    btnCopiado: "✅ Copiada!",
    btnEscolhas: "✏️ Mudar as escolhas",
    copyFailed: "Não foi possível copiar automaticamente. Selecione o texto da história para copiar.",
    ariaChoices: "Escolhas da história",
    ariaStory: "Sua história",
    ariaLang: "Idioma",
    ariaScene: "Ilustração das escolhas feitas",
  },
  en: {
    htmlLang: "en",
    locale: "en_US",
    otherLocale: "pt_BR",
    homeUrl: "https://iamfabri.com/",
    pageTitle: "Choose & Create — Story Generator",
    description: "Pick a character, a place and an event, build your story and play the adventure you created.",
    shareTitle: "Choose & Create",
    badge: "Story Game",
    mainTitle: "Choose & Create",
    subtitle: "Small choices can spark big stories!",
    q1: "Who is the character?",
    q2: "Where does the story happen?",
    q3: "What happens?",
    opt_crianca: "Kid",
    opt_mago: "Wizard",
    opt_cachorro: "Dog",
    opt_castelo: "Castle",
    opt_floresta: "Forest",
    opt_praia: "Beach",
    opt_chave: "Found a key",
    opt_mapa: "Found a map",
    opt_caixa: "Received a mystery box",
    powers: {
      crianca: "In the game: a slingshot that hits targets and guardians from far off.",
      mago: "In the game: magic that makes stones to climb and undoes obstacles.",
      cachorro: "In the game: a bark, a dash in the air and a way through holes.",
    },
    missing: { personagem: "the character", lugar: "the place", acontecimento: "the event" },
    needs: (list) => `Still to choose: ${list}.`,
    and: " and ",
    readyText: "All set!",
    btnSortear: "🎲 Randomize all",
    btnGerar: "✨ Create Story",
    btnJogar: "🎮 Play this story!",
    btnOutra: "🔄 New variation",
    btnCopiar: "📋 Copy story",
    btnCopiado: "✅ Copied!",
    btnEscolhas: "✏️ Change the choices",
    copyFailed: "Could not copy automatically. Please select the story text to copy it.",
    ariaChoices: "Story choices",
    ariaStory: "Your story",
    ariaLang: "Language",
    ariaScene: "Picture of the choices made",
  },
};

const STORY_CONTENT = {
  pt: {
    personagem: {
      crianca: {
        rotulo: "🧒 Criança",
        sujeito: "uma criança muito curiosa",
        artigo: "a pequena exploradora",
        pronome: "ela",
        acaoTipica: "guardou o achado na mochila e decidiu investigar",
      },
      mago: {
        rotulo: "🧙 Mago",
        sujeito: "um mago distraído",
        artigo: "o velho feiticeiro",
        pronome: "ele",
        acaoTipica: "ajustou o chapéu pontudo e murmurou um feitiço de proteção",
      },
      cachorro: {
        rotulo: "🐶 Cachorro",
        sujeito: "um cachorro farejador",
        artigo: "o cãozinho corajoso",
        pronome: "ele",
        acaoTipica: "abanou o rabo animado e deu três latidos de descoberta",
      },
    },
    lugar: {
      castelo: {
        rotulo: "🏰 Castelo",
        noLugar: "no alto de um castelo antigo",
        doLugar: "do Castelo",
        clima: "onde os corredores de pedra ecoavam segredos esquecidos",
        detalhe: "atrás de uma tapeçaria empoeirada",
      },
      floresta: {
        rotulo: "🌲 Floresta",
        noLugar: "no coração de uma floresta encantada",
        doLugar: "da Floresta",
        clima: "onde as árvores pareciam sussurrar histórias ao vento",
        detalhe: "entre as raízes de um carvalho gigante",
      },
      praia: {
        rotulo: "🏖️ Praia",
        noLugar: "em uma praia quase deserta",
        doLugar: "da Praia",
        clima: "enquanto as ondas desenhavam linhas brilhantes na areia",
        detalhe: "perto de rochas cobertas por conchas coloridas",
      },
    },
    acontecimento: {
      chave: {
        rotulo: "🗝️ Encontrou uma chave",
        tituloObjeto: "a Chave",
        descoberta: "encontrou uma chave dourada que brilhava mesmo na sombra",
        enigma: "A chave tinha um símbolo gravado que começou a pulsar suavemente, apontando para uma porta escondida que ninguém havia notado antes.",
      },
      mapa: {
        rotulo: "🗺️ Achou um mapa",
        tituloObjeto: "o Mapa",
        descoberta: "achou um mapa enrolado, desenhado com tinta que mudava de cor sozinha",
        enigma: "Assim que o papel foi aberto, uma trilha pontilhada surgiu diante dos seus olhos, indicando três passos para um lugar secreto.",
      },
      caixa: {
        rotulo: "📦 Recebeu uma caixa misteriosa",
        tituloObjeto: "a Caixa Misteriosa",
        descoberta: "recebeu uma caixa misteriosa sem remetente, amarrada com um laço prateado",
        enigma: "De dentro da caixa vinha um som suave, como risadas distantes e sininhos tocando em ritmo de aventura.",
      },
    },
    reveses: [
      "No meio do caminho, uma névoa colorida apareceu de repente e tentou confundir a direção. Foi preciso observar os detalhes com calma para não se perder.",
      "De súbito, um guardião inesperado — uma coruja falante com óculos redondos — surgiu fazendo uma charada antes de liberar a passagem.",
      "Antes que pudesse comemorar, o vento soprou forte e quase levou tudo embora, exigindo um salto rápido e muita criatividade.",
      "Logo adiante, havia um pequeno obstáculo brilhante que só se abria para quem demonstrasse gentileza e coragem.",
    ],
    desfechos: [
      "No fim, o segredo revelou uma lembrança mágica e um novo amigo para todas as próximas aventuras.",
      "Quando o mistério se resolveu, o lugar inteiro ficou mais iluminado, provando que pequenas escolhas realmente criam grandes histórias.",
      "E assim, com o coração cheio de alegria, descobriu que o maior tesouro não era o objeto, mas a coragem de seguir até o final.",
      "Depois daquele dia, ninguém mais duvidou de que qualquer passeio comum pode virar uma lenda inesquecível.",
    ],
    titulos: [
      (p, l, a) => `O Segredo d${a.tituloObjeto.slice(0, 1).toLowerCase() === "a" ? "a" : "o"} ${a.tituloObjeto.slice(2)} ${l.doLugar}`,
      (p, l, a) => `${capitalize(p.artigo)} e ${a.tituloObjeto}`,
      (p, l, a) => `Uma Aventura ${l.doLugar}: ${capitalize(a.tituloObjeto)}`,
      (p, l, a) => `O Mistério ${l.doLugar}`,
    ],
    buildParagraphs: (p, l, a, reves, desfecho) => [
      `Era uma vez ${p.sujeito} que estava ${l.noLugar}, ${l.clima}.`,
      `Enquanto explorava ${l.detalhe}, ${p.artigo} ${a.descoberta}. Sem pensar duas vezes, ${p.pronome} ${p.acaoTipica}.`,
      `${a.enigma} ${reves}`,
      desfecho,
    ],
  },
  en: {
    personagem: {
      crianca: {
        rotulo: "🧒 Kid",
        sujeito: "a very curious kid",
        artigo: "the young explorer",
        pronome: "they",
        acaoTipica: "tucked the discovery into a backpack and decided to investigate",
      },
      mago: {
        rotulo: "🧙 Wizard",
        sujeito: "an absent-minded wizard",
        artigo: "the old sorcerer",
        pronome: "he",
        acaoTipica: "adjusted his pointy hat and whispered a protection spell",
      },
      cachorro: {
        rotulo: "🐶 Dog",
        sujeito: "a clever sniffer dog",
        artigo: "the brave pup",
        pronome: "he",
        acaoTipica: "wagged his tail excitedly and let out three discovery barks",
      },
    },
    lugar: {
      castelo: {
        rotulo: "🏰 Castle",
        noLugar: "at the top of an ancient castle",
        doLugar: "Castle",
        emTitulo: "in the Castle",
        clima: "where stone hallways echoed with forgotten secrets",
        detalhe: "behind a dusty tapestry",
      },
      floresta: {
        rotulo: "🌲 Forest",
        noLugar: "deep inside an enchanted forest",
        doLugar: "Forest",
        emTitulo: "in the Forest",
        clima: "where the trees seemed to whisper stories in the wind",
        detalhe: "between the roots of a giant oak tree",
      },
      praia: {
        rotulo: "🏖️ Beach",
        noLugar: "on a quiet, sunlit beach",
        doLugar: "Beach",
        emTitulo: "at the Beach",
        clima: "while gentle waves drew shining lines across the sand",
        detalhe: "near rocks covered in colorful seashells",
      },
    },
    acontecimento: {
      chave: {
        rotulo: "🗝️ Found a key",
        tituloObjeto: "the Key",
        descoberta: "found a golden key that glowed even in the shadows",
        enigma: "The key had an engraved symbol that began to pulse softly, pointing toward a hidden door nobody had noticed before.",
      },
      mapa: {
        rotulo: "🗺️ Found a map",
        tituloObjeto: "the Map",
        descoberta: "found a rolled-up map drawn with ink that changed colors on its own",
        enigma: "As soon as the paper opened, a dotted trail appeared on it, marking three steps to a secret spot.",
      },
      caixa: {
        rotulo: "📦 Received a mystery box",
        tituloObjeto: "the Mystery Box",
        descoberta: "received a mystery box with no sender, tied with a silver ribbon",
        enigma: "From inside the box came a gentle sound, like distant laughter and tiny bells ringing in an adventurous rhythm.",
      },
    },
    reveses: [
      "Along the way, a colorful mist suddenly rolled in and tried to blur the path. It took calm observation to avoid getting lost.",
      "Suddenly, an unexpected guardian — a talking owl wearing round glasses — appeared with a riddle before letting anyone pass.",
      "Before there was time to celebrate, a strong gust of wind nearly blew everything away, calling for a quick leap and plenty of creativity.",
      "Just ahead stood a shimmering little barrier that would only open for someone who showed kindness and courage.",
    ],
    desfechos: [
      "In the end, the secret revealed a magical memory and a new friend for every adventure to come.",
      "Once the mystery was solved, the whole place grew brighter, proving that small choices truly spark big stories.",
      "And so, with a heart full of joy, came the discovery that the greatest treasure wasn't the object itself, but the courage to see it through.",
      "After that day, nobody ever doubted that an ordinary walk can turn into an unforgettable legend.",
    ],
    titulos: [
      (p, l, a) => `The Secret of ${a.tituloObjeto} ${l.emTitulo}`,
      (p, l, a) => `${capitalize(p.artigo)} and ${a.tituloObjeto}`,
      (p, l, a) => `A ${l.doLugar} Adventure: ${capitalize(a.tituloObjeto)}`,
      (p, l, a) => `The ${l.doLugar} Mystery`,
    ],
    buildParagraphs: (p, l, a, reves, desfecho) => [
      `Once upon a time, there was ${p.sujeito} ${l.noLugar}, ${l.clima}.`,
      `While exploring ${l.detalhe}, ${p.artigo} ${a.descoberta}. Without hesitation, ${p.pronome} ${p.acaoTipica}.`,
      `${a.enigma} ${reves}`,
      desfecho,
    ],
  },
};

function scrollStyle() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function randomIndex(list) {
  return Math.floor(Math.random() * list.length);
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// a new variation always brings a different obstacle and a different ending
function otherIndex(list, previous) {
  if (previous === undefined) return randomIndex(list);
  return (previous + 1 + randomIndex(list.slice(1))) % list.length;
}

function generateStory(personagemKey, lugarKey, acontecimentoKey, indices = null) {
  const content = STORY_CONTENT[currentLang];
  const p = content.personagem[personagemKey];
  const l = content.lugar[lugarKey];
  const a = content.acontecimento[acontecimentoKey];

  const chosen = indices || {
    titleIdx: randomIndex(content.titulos),
    revesIdx: otherIndex(content.reveses, lastStoryIndices?.revesIdx),
    desfechoIdx: otherIndex(content.desfechos, lastStoryIndices?.desfechoIdx),
  };

  lastStoryIndices = chosen;

  const title = content.titulos[chosen.titleIdx](p, l, a);
  const reves = content.reveses[chosen.revesIdx];
  const desfecho = content.desfechos[chosen.desfechoIdx];
  const paragrafos = content.buildParagraphs(p, l, a, reves, desfecho);

  return {
    title,
    paragrafos,
    tags: [p.rotulo, l.rotulo, a.rotulo],
  };
}

const optionButtons = document.querySelectorAll(".option-card");
const btnGerar = document.getElementById("btn-gerar");
const btnSortear = document.getElementById("btn-sortear");
const btnOutra = document.getElementById("btn-outra");
const btnCopiar = document.getElementById("btn-copiar");
const btnJogar = document.getElementById("btn-jogar");
const btnEscolhas = document.getElementById("btn-escolhas");
const langButtons = document.querySelectorAll("[data-lang]");
const choicesPanel = document.getElementById("choices");
const storySection = document.getElementById("story-section");
const storyTags = document.getElementById("story-tags");
const storyTitle = document.getElementById("story-title");
const storyBody = document.getElementById("story-body");
const copyStatus = document.getElementById("copy-status");
const pickStatus = document.getElementById("pick-status");
const powerNote = document.getElementById("power-note");
const previewCanvas = document.getElementById("preview-canvas");
const storyCanvas = document.getElementById("story-canvas");

function drawPictures() {
  optionButtons.forEach((btn) => {
    const category = btn.closest(".options").dataset.category;
    ART.icon(btn.querySelector("canvas"), category, btn.dataset.value);
  });
  ART.scene(previewCanvas, state);
  if (!storySection.classList.contains("hidden")) ART.scene(storyCanvas, storyConfig);
}

function setMeta(selector, value) {
  const tag = document.querySelector(selector);
  if (tag) tag.setAttribute("content", value);
}

function applyLanguageUI() {
  const t = UI_TEXT[currentLang];
  document.documentElement.lang = t.htmlLang;
  document.title = t.pageTitle;
  setMeta('meta[name="description"]', t.description);
  setMeta('meta[property="og:title"]', t.shareTitle);
  setMeta('meta[property="og:description"]', t.description);
  setMeta('meta[property="og:locale"]', t.locale);
  setMeta('meta[property="og:locale:alternate"]', t.otherLocale);
  document.getElementById("home-link").href = t.homeUrl;
  const privacy = document.getElementById("privacy-link");
  privacy.href = t.homeUrl + "privacy/";
  privacy.textContent = currentLang === "pt" ? "Privacidade" : "Privacy";
  const contact = document.getElementById("contact-link");
  contact.href = t.homeUrl + "contact/";
  contact.textContent = currentLang === "pt" ? "Contato" : "Contact";

  langButtons.forEach((btn) => btn.setAttribute("aria-pressed", btn.dataset.lang === currentLang));

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (t[key]) {
      el.textContent = t[key];
    }
  });

  document.querySelectorAll("[data-i18n-label]").forEach((el) => {
    el.setAttribute("aria-label", t[el.dataset.i18nLabel]);
  });
  copyStatus.textContent = "";
}

function updateUI() {
  const t = UI_TEXT[currentLang];
  optionButtons.forEach((btn) => {
    const category = btn.closest(".options").dataset.category;
    const selected = state[category] === btn.dataset.value;
    btn.classList.toggle("selected", selected);
    btn.setAttribute("aria-pressed", selected);
  });

  const missing = Object.keys(state).filter((key) => !state[key]).map((key) => t.missing[key]);
  btnGerar.disabled = missing.length > 0;
  const last = missing.pop();
  pickStatus.textContent = last ? t.needs(missing.length ? missing.join(", ") + t.and + last : last) : t.readyText;
  powerNote.textContent = state.personagem ? t.powers[state.personagem] : "";
  ART.scene(previewCanvas, state);
}

function renderStory(reuseIndices = false) {
  if (!reuseIndices) {
    if (!state.personagem || !state.lugar || !state.acontecimento) return;
    storyConfig = { ...state };
  }

  const { title, paragrafos, tags } = generateStory(
    storyConfig.personagem,
    storyConfig.lugar,
    storyConfig.acontecimento,
    reuseIndices ? lastStoryIndices : null
  );

  storyTags.innerHTML = tags.map((tag) => `<span class="tag">${tag}</span>`).join("");
  storyTitle.textContent = title;
  storyBody.innerHTML = paragrafos.map((text) => `<p>${text}</p>`).join("");
  copyStatus.textContent = "";

  storySection.classList.remove("hidden");
  ART.scene(storyCanvas, storyConfig);
  if (!reuseIndices) {
    // removing the class and forcing a layout restarts the entrance animation
    storySection.classList.remove("fresh");
    void storySection.offsetWidth;
    storySection.classList.add("fresh");
    storySection.scrollIntoView({ behavior: scrollStyle(), block: "start" });
    storyTitle.focus({ preventScroll: true });
  }
}

optionButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const category = btn.closest(".options").dataset.category;
    state[category] = btn.dataset.value;
    updateUI();
  });
});

btnGerar.addEventListener("click", () => renderStory(false));
btnOutra.addEventListener("click", () => renderStory(false));

btnEscolhas.addEventListener("click", () => {
  choicesPanel.scrollIntoView({ behavior: scrollStyle(), block: "start" });
  choicesPanel.querySelector(".option-card.selected")?.focus({ preventScroll: true });
});

btnJogar.addEventListener("click", () => {
  window.StoryGame.open({
    config: storyConfig,
    lang: currentLang,
    title: () => storyTitle.textContent,
    onExit: (where) => {
      // wait for the browser to restore the page position before moving it
      setTimeout(() => {
        const toChoices = where === "choices";
        (toChoices ? choicesPanel : btnJogar).scrollIntoView({ block: toChoices ? "start" : "center" });
        (toChoices ? btnSortear : btnJogar).focus({ preventScroll: true });
      }, 60);
    },
  });
});

btnSortear.addEventListener("click", () => {
  const keysP = Object.keys(STORY_CONTENT[currentLang].personagem);
  const keysL = Object.keys(STORY_CONTENT[currentLang].lugar);
  const keysA = Object.keys(STORY_CONTENT[currentLang].acontecimento);

  state.personagem = keysP[randomIndex(keysP)];
  state.lugar = keysL[randomIndex(keysL)];
  state.acontecimento = keysA[randomIndex(keysA)];
  updateUI();
  renderStory(false);
});

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // older phones and pages opened from a file
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const done = document.execCommand("copy");
    area.remove();
    return done;
  }
}

btnCopiar.addEventListener("click", async () => {
  const texto = `${storyTitle.textContent}\n\n${Array.from(storyBody.querySelectorAll("p"))
    .map((p) => p.textContent)
    .join("\n\n")}`;

  const done = await copyText(texto);
  const t = UI_TEXT[currentLang];
  btnCopiar.focus({ preventScroll: true });
  if (!done) {
    copyStatus.textContent = t.copyFailed;
    return;
  }
  btnCopiar.textContent = t.btnCopiado;
  setTimeout(() => {
    btnCopiar.textContent = UI_TEXT[currentLang].btnCopiar;
  }, 1800);
});

function setLanguage(lang) {
  currentLang = lang;
  saveLanguage(lang);
  applyLanguageUI();
  updateUI();
  if (!storySection.classList.contains("hidden")) {
    renderStory(true);
  }
  window.StoryGame?.setLanguage(lang);
}
window.setLanguage = setLanguage;

langButtons.forEach((btn) => btn.addEventListener("click", () => setLanguage(btn.dataset.lang)));

let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(drawPictures, 120);
});

applyLanguageUI();
updateUI();
drawPictures();
