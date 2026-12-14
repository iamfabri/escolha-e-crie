const state = {
  personagem: null,
  lugar: null,
  acontecimento: null,
};

const DATA = {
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
      descoberta: "achou um mapa enrolado com tinta que mudava de cor sozinha",
      enigma: "Assim que o papel foi aberto, uma trilha pontilhada surgiu diante dos seus olhos, indicando três passos para um lugar secreto.",
    },
    caixa: {
      rotulo: "📦 Recebeu uma caixa misteriosa",
      tituloObjeto: "a Caixa Misteriosa",
      descoberta: "recebeu uma caixa misteriosa sem remetente, amarrada com um laço prateado",
      enigma: "De dentro da caixa vinha um som suave, como risadas distantes e sininhos tocando em ritmo de aventura.",
    },
  },
};

const REVESES = [
  "No meio do caminho, uma névoa colorida apareceu de repente e tentou confundir a direção. Foi preciso observar os detalhes com calma para não se perder.",
  "De súbito, um guardião inesperado — uma coruja falante com óculos redondos — surgiu fazendo uma charada antes de liberar a passagem.",
  "Antes que pudesse comemorar, o vento soprou forte e quase levou tudo embora, exigindo um salto rápido e muita criatividade.",
  "Logo adiante, havia um pequeno obstáculo brilhante que só se abria para quem demonstrasse gentileza e coragem.",
];

const DESFECHOS = [
  "No fim, o segredo revelou uma lembrança mágica e um novo amigo para todas as próximas aventuras.",
  "Quando o mistério se resolveu, o lugar inteiro ficou mais iluminado, provando que pequenas escolhas realmente criam grandes histórias.",
  "E assim, com o coração cheio de alegria, descobriu que o maior tesouro não era o objeto, mas a coragem de seguir até o final.",
  "Depois daquele dia, ninguém mais duvidou de que qualquer passeio comum pode virar uma lenda inesquecível.",
];

const TITULOS = [
  (p, l, a) => `O Segredo d${a.tituloObjeto.slice(0, 1).toLowerCase() === "a" ? "a" : "o"} ${a.tituloObjeto.slice(2)} ${l.doLugar}`,
  (p, l, a) => `${p.artigo.charAt(0).toUpperCase() + p.artigo.slice(1)} e ${a.tituloObjeto}`,
  (p, l, a) => `Uma Aventura ${l.doLugar}: ${a.tituloObjeto}`,
  (p, l, a) => `O Mistério ${l.doLugar}`,
];

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function generateStory(personagemKey, lugarKey, acontecimentoKey) {
  const p = DATA.personagem[personagemKey];
  const l = DATA.lugar[lugarKey];
  const a = DATA.acontecimento[acontecimentoKey];

  const title = pickRandom(TITULOS)(p, l, a);
  const reves = pickRandom(REVESES);
  const desfecho = pickRandom(DESFECHOS);

  const paragrafos = [
    `Era uma vez ${p.sujeito} que estava ${l.noLugar}, ${l.clima}.`,
    `Enquanto explorava ${l.detalhe}, ${p.artigo} ${a.descoberta}. Sem pensar duas vezes, ${p.pronome} ${p.acaoTipica}.`,
    `${a.enigma} ${reves}`,
    desfecho,
  ];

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
const storySection = document.getElementById("story-section");
const storyTags = document.getElementById("story-tags");
const storyTitle = document.getElementById("story-title");
const storyBody = document.getElementById("story-body");

function updateUI() {
  optionButtons.forEach((btn) => {
    const category = btn.closest(".options").dataset.category;
    btn.classList.toggle("selected", state[category] === btn.dataset.value);
  });

  const ready = Boolean(state.personagem && state.lugar && state.acontecimento);
  btnGerar.disabled = !ready;
}

function renderStory() {
  if (!state.personagem || !state.lugar || !state.acontecimento) return;

  const { title, paragrafos, tags } = generateStory(
    state.personagem,
    state.lugar,
    state.acontecimento
  );

  storyTags.innerHTML = tags.map((tag) => `<span class="tag">${tag}</span>`).join("");
  storyTitle.textContent = title;
  storyBody.innerHTML = paragrafos.map((text) => `<p>${text}</p>`).join("");

  storySection.classList.remove("hidden");
  storySection.scrollIntoView({ behavior: "smooth", block: "nearest" });

  if (window.updateGameIfOpen) {
    window.updateGameIfOpen(state, title);
  }
}

optionButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const category = btn.closest(".options").dataset.category;
    state[category] = btn.dataset.value;
    updateUI();
  });
});

btnGerar.addEventListener("click", renderStory);
btnOutra.addEventListener("click", renderStory);

btnJogar.addEventListener("click", () => {
  if (window.startStoryGame) {
    window.startStoryGame(state, storyTitle.textContent);
  }
});

btnSortear.addEventListener("click", () => {
  state.personagem = pickRandom(Object.keys(DATA.personagem));
  state.lugar = pickRandom(Object.keys(DATA.lugar));
  state.acontecimento = pickRandom(Object.keys(DATA.acontecimento));
  updateUI();
  renderStory();
});

btnCopiar.addEventListener("click", async () => {
  const texto = `${storyTitle.textContent}\n\n${Array.from(storyBody.querySelectorAll("p"))
    .map((p) => p.textContent)
    .join("\n\n")}`;

  try {
    await navigator.clipboard.writeText(texto);
    const original = btnCopiar.textContent;
    btnCopiar.textContent = "✅ Copiada!";
    setTimeout(() => {
      btnCopiar.textContent = original;
    }, 1800);
  } catch {
    alert("Não foi possível copiar automaticamente. Selecione o texto da história para copiar.");
  }
});
