
const API_URL = "https://professor-samuel-ia-api.onrender.com";

let currentProfessor = "programacao";
let history = [];

const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("userMessage");
const sendButton = document.getElementById("sendButton");

const homePage = document.getElementById("homePage");
const chatPage = document.getElementById("chatPage");
const otherPage = document.getElementById("otherPage");

function updateMenu(page) {
  document.querySelectorAll(".menu-item").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });
}

function showPage(page) {
  homePage.classList.add("hidden");
  chatPage.classList.add("hidden");
  otherPage.classList.add("hidden");

  if (page === "home") {
    homePage.classList.remove("hidden");
    document.getElementById("pageTitle").textContent = "Início";
    updateMenu("home");
    return;
  }

  if (page === "programacao" || page === "idiomas") {
    chatPage.classList.remove("hidden");
    document.getElementById("pageTitle").textContent =
      page === "programacao" ? "Programação" : "Idiomas";
    updateMenu(page);
    return;
  }

  const pages = {
    avaliacao: [
      "Exercícios e avaliações",
      "Pratique seus conhecimentos com o Crânio."
    ],
    progresso: [
      "Meu progresso",
      "Acompanhe sua evolução nos estudos."
    ],
    aulas: [
      "Minhas aulas",
      "Organize seus estudos e suas próximas aulas."
    ]
  };

  const data = pages[page] || ["Área educacional", "Em desenvolvimento."];

  document.getElementById("otherTitle").textContent = data[0];
  document.getElementById("otherDescription").textContent = data[1];
  document.getElementById("pageTitle").textContent = data[0];

  otherPage.classList.remove("hidden");
  updateMenu(page);
}

function openProfessor(type) {
  currentProfessor = type;
  history = [];

  const programming = type === "programacao";

  document.getElementById("teacherName").textContent =
    programming ? "Crânio · Programação" : "Crânio · Idiomas";

  document.getElementById("teacherDescription").textContent =
    programming
      ? "Vamos aprender programação com calma, passo a passo."
      : "Vamos aprender idiomas com frases, pronúncia e tradução.";

  document.getElementById("subject").placeholder =
    programming
      ? "Ex.: Python, HTML, JavaScript..."
      : "Ex.: Inglês, Espanhol, Francês...";

  document.getElementById("subject").value = "";
  document.getElementById("level").value = "iniciante";
  messages.innerHTML = "";

  addMessage(
    "assistant",
    programming
      ? "Olá! Eu sou o Crânio, professor de programação da Samuel Tech IA! 🧠💻\n\nVamos aprender juntos, sem pressa. Vou explicar os conceitos com exemplos, mostrar os códigos linha por linha e preparar exercícios para você praticar.\n\nO que vamos estudar hoje?"
      : "Olá! Eu sou o Crânio, professor de idiomas da Samuel Tech IA! 🌎\n\nVamos aprender uma frase de cada vez. Vou apresentar a frase, a pronúncia aproximada e o significado em português.\n\nQual idioma você gostaria de aprender?"
  );

  showPage(type);
  document.getElementById("sidebar").classList.remove("open");
  input.focus();
}

function addMessage(role, text) {
  const message = document.createElement("div");
  message.className = `message ${role}`;

  if (role === "assistant") {
    const avatar = document.createElement("img");
    avatar.className = "message-avatar";
    avatar.src = "https://i.postimg.cc/yxPcxTCp/b6dbfd49-c696-45f2-a548-9a210be4a4a7.jpg";
    avatar.alt = "Crânio";
    message.appendChild(avatar);
  }

  const stack = document.createElement("div");
  stack.className = "message-stack";

  const author = document.createElement("span");
  author.className = "message-author";
  author.textContent = role === "assistant" ? "CRÂNIO" : "VOCÊ";

  if (role === "assistant") {
    const label = document.createElement("i");
    label.textContent = "PROFESSOR";
    author.appendChild(label);
  }

  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;

  stack.appendChild(author);
  stack.appendChild(content);
  message.appendChild(stack);

  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;

  return content;
}

async function sendMessage(text) {
  if (!text || !text.trim() || sendButton.disabled) return;

  const userText = text.trim();

  addMessage("user", userText);
  input.value = "";

  const level = document.getElementById("level").value;
  const subject = document.getElementById("subject").value.trim();

  const previousHistory = history.slice(-20);

  history.push({
    role: "user",
    content: userText
  });

  const loading = addMessage(
    "assistant",
    "🧠 O Crânio está preparando sua explicação..."
  );

  sendButton.disabled = true;

  try {
    const endpoint = currentProfessor === "programacao"
      ? "/professor/programacao"
      : "/professor/idiomas";

    const response = await fetch(API_URL + endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        mensagem: userText,
        historico: previousHistory,
        contexto: {
          nivel: level,
          assunto: subject || "Livre",
          dificuldade: level
        }
      })
    });

    const data = await response.json();

    if (!response.ok || !data.sucesso) {
      throw new Error(data.erro || "Erro ao consultar o Crânio.");
    }

    loading.textContent = data.resposta;

    history.push({
      role: "model",
      content: data.resposta
    });

  } catch (error) {
    loading.textContent =
      "Não consegui consultar o professor neste momento.\n\n" +
      error.message +
      "\nTente novamente em alguns instantes.";

    history.pop();
    console.error("Erro Crânio IA:", error);

  } finally {
    sendButton.disabled = false;
    input.focus();
    messages.scrollTop = messages.scrollHeight;
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  await sendMessage(input.value);
});

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

document.querySelectorAll(".menu-item").forEach(button => {
  button.addEventListener("click", () => {
    const page = button.dataset.page;

    if (page === "programacao" || page === "idiomas") {
      openProfessor(page);
    } else {
      showPage(page);
    }

    document.getElementById("sidebar").classList.remove("open");
  });
});

document.getElementById("brandHome").addEventListener("click", event => {
  event.preventDefault();
  showPage("home");
});

document.getElementById("mobileMenu").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

document.querySelectorAll(".suggestions button").forEach(button => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.prompt);
  });
});

document.getElementById("newChat").addEventListener("click", () => {
  history = [];
  messages.innerHTML = "";

  addMessage(
    "assistant",
    "Nova conversa iniciada! 🚀\n\nSou o Crânio, seu professor da Samuel Tech IA. O que vamos aprender agora?"
  );
});

async function checkAPI() {
  const status = document.getElementById("apiStatus");

  try {
    const response = await fetch(API_URL + "/health");

    if (!response.ok) {
      throw new Error("API indisponível");
    }

    const data = await response.json();

    status.innerHTML = "<i></i> API conectada";
    status.classList.remove("offline");

    console.log("Crânio IA conectado:", data);

  } catch (error) {
    status.innerHTML = "<i></i> API indisponível";
    status.classList.add("offline");

    console.error("Erro de conexão:", error);
  }
}

checkAPI();
