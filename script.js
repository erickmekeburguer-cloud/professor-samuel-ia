
const API_URL = "https://professor-samuel-ia-api.onrender.com";

let currentProfessor = "programacao";
let history = [];

const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("userMessage");
const sendButton = document.getElementById("sendButton");

const pageTitle = document.getElementById("pageTitle");
const homePage = document.getElementById("homePage");
const chatPage = document.getElementById("chatPage");
const otherPage = document.getElementById("otherPage");

function updateActiveMenu(page) {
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
    pageTitle.textContent = "Visão geral";
    updateActiveMenu("home");
    return;
  }

  if (page === "programacao" || page === "idiomas") {
    chatPage.classList.remove("hidden");
    pageTitle.textContent = page === "programacao" ? "Programação" : "Idiomas";
    updateActiveMenu(page);
    return;
  }

  otherPage.classList.remove("hidden");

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
  pageTitle.textContent = data[0];

  updateActiveMenu(page);
}

function openProfessor(type) {
  currentProfessor = type;
  history = [];

  const isProgramming = type === "programacao";

  document.getElementById("teacherName").textContent =
    isProgramming ? "Crânio · Programação" : "Crânio · Idiomas";

  document.getElementById("teacherDescription").textContent =
    isProgramming
      ? "Vamos aprender programação com calma, passo a passo."
      : "Vamos aprender novos idiomas com exemplos e pronúncia.";

  document.getElementById("subject").placeholder =
    isProgramming
      ? "Ex.: Python, HTML, JavaScript..."
      : "Ex.: Inglês, Espanhol, Francês...";

  document.getElementById("subject").value = "";
  document.getElementById("level").value = "iniciante";

  messages.innerHTML = "";

  addMessage(
    "assistant",
    isProgramming
      ? "Olá! Eu sou o Crânio, professor de programação da Samuel Tech IA. 👨‍💻\n\nVamos aprender com tranquilidade. Posso ensinar desde o absoluto zero, explicar os códigos linha por linha e passar exercícios para você praticar.\n\nQual assunto vamos estudar primeiro?"
      : "Olá! Eu sou o Crânio, professor de idiomas da Samuel Tech IA. 🌎\n\nVamos aprender uma frase de cada vez! Vou apresentar a frase em outro idioma, a pronúncia aproximada e o significado em português.\n\nQual idioma você quer aprender?"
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
    avatar.src = "assets/cranio.webp";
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
    "O Crânio está preparando sua explicação... 🧠"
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
      throw new Error(
        data.erro || "Não foi possível consultar o Crânio."
      );
    }

    loading.textContent = data.resposta;

    history.push({
      role: "model",
      content: data.resposta
    });

  } catch (error) {
    loading.textContent =
      "Não consegui consultar o professor agora.\n\n" +
      error.message +
      "\n\nTente novamente em alguns instantes.";

    history.pop();

    console.error("Erro ao conversar com o Crânio:", error);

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

// Enter envia a mensagem. Shift + Enter cria uma nova linha.
input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

// Navegação lateral.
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

// Clique na marca retorna ao início.
document.querySelector(".brand").addEventListener("click", event => {
  event.preventDefault();
  showPage("home");
  document.getElementById("sidebar").classList.remove("open");
});

// Botões de sugestões.
document.querySelectorAll(".suggestions button").forEach(button => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.prompt);
  });
});

// Nova conversa.
document.getElementById("newChat").addEventListener("click", () => {
  history = [];
  messages.innerHTML = "";

  addMessage(
    "assistant",
    "Nova conversa iniciada! 😊\n\nSou o Crânio, seu professor da Samuel Tech IA. O que vamos aprender agora?"
  );
});

// Menu para celular.
document.getElementById("mobileMenu").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});

// Verifica se a API está respondendo.
async function checkAPI() {
  const status = document.getElementById("apiStatus");

  try {
    const response = await fetch(API_URL + "/health");
    if (!response.ok) throw new Error("API indisponível");

    const data = await response.json();

    status.innerHTML = "<i></i> API conectada";
    status.classList.remove("offline");

    console.log("Crânio conectado à API:", data);

  } catch (error) {
    status.innerHTML = "<i></i> API indisponível";
    status.classList.add("offline");

    console.error("Erro de conexão com a API:", error);
  }
}

checkAPI();
