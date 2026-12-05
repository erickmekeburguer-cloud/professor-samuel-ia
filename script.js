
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

function showPage(page) {
    homePage.classList.add("hidden");
    chatPage.classList.add("hidden");
    otherPage.classList.add("hidden");

    if (page === "home") {
        homePage.classList.remove("hidden");
        pageTitle.textContent = "Início";
        return;
    }

    if (page === "programacao" || page === "idiomas") {
        chatPage.classList.remove("hidden");
        pageTitle.textContent =
            page === "programacao" ? "Programação" : "Idiomas";
        return;
    }

    otherPage.classList.remove("hidden");

    const pages = {
        avaliacao: ["Exercícios e avaliações", "Pratique seus conhecimentos com a inteligência artificial."],
        progresso: ["Meu progresso", "Seu acompanhamento de aprendizado."],
        aulas: ["Minhas aulas", "Organize seus estudos."]
    };

    const data = pages[page] || ["Área educacional", "Em desenvolvimento."];
    document.getElementById("otherTitle").textContent = data[0];
    document.getElementById("otherDescription").textContent = data[1];
    pageTitle.textContent = data[0];
}

function openProfessor(type) {
    currentProfessor = type;
    history = [];

    const isProgramming = type === "programacao";

    document.getElementById("teacherName").textContent =
        isProgramming ? "Professor de Programação" : "Professor de Idiomas";

    document.getElementById("teacherDescription").textContent =
        isProgramming
            ? "Seu mentor particular de tecnologia."
            : "Seu professor particular de idiomas.";

    document.getElementById("subject").placeholder =
        isProgramming
            ? "Assunto: Python, JavaScript, HTML..."
            : "Assunto: Inglês, Espanhol, Francês...";

    document.getElementById("subject").value = "";

    messages.innerHTML = "";

    addMessage(
        "assistant",
        isProgramming
            ? "Olá! Sou seu Professor de Programação. Vamos aprender juntos! Qual tecnologia deseja estudar?"
            : "Olá! Sou seu Professor de Idiomas. Qual idioma você gostaria de aprender?"
    );

    showPage(type);

    document.getElementById("sidebar").classList.remove("open");
}

function addMessage(role, text) {
    const message = document.createElement("div");
    message.className = `message ${role}`;

    if (role === "assistant") {
        const avatar = document.createElement("div");
        avatar.className = "message-avatar";
        avatar.textContent = "✦";
        message.appendChild(avatar);
    }

    const content = document.createElement("div");
    content.className = "message-content";
    content.textContent = text;

    message.appendChild(content);
    messages.appendChild(message);

    messages.scrollTop = messages.scrollHeight;

    return content;
}

async function sendMessage(text) {
    if (!text.trim()) return;

    const userText = text.trim();

    addMessage("user", userText);
    input.value = "";

    const level = document.getElementById("level").value;
    const subject = document.getElementById("subject").value;

    const previousHistory = history.slice(-20);

    history.push({
        role: "user",
        content: userText
    });

    const loading = addMessage("assistant", "Professor está preparando sua resposta...");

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
            throw new Error(data.erro || "Erro ao consultar o professor.");
        }

        loading.textContent = data.resposta;

        history.push({
            role: "model",
            content: data.resposta
        });

    } catch (error) {
        loading.textContent =
            "Não consegui conectar ao professor neste momento. " +
            error.message +
            " Tente novamente.";

        history.pop();

        console.error(error);

    } finally {
        sendButton.disabled = false;
        input.focus();
        messages.scrollTop = messages.scrollHeight;
    }
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await sendMessage(input.value);
});

document.querySelectorAll(".menu-item").forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.page;

        document.querySelectorAll(".menu-item").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        if (page === "programacao" || page === "idiomas") {
            openProfessor(page);
        } else {
            showPage(page);
        }

        document.getElementById("sidebar").classList.remove("open");
    });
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
        "Nova conversa iniciada! O que vamos aprender hoje?"
    );
});

document.getElementById("mobileMenu").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
});

// Verificação inicial da API
async function checkAPI() {
    try {
        const response = await fetch(API_URL + "/health");
        const data = await response.json();

        console.log("Professor Samuel IA conectado:", data);

    } catch (error) {
        console.error("API indisponível:", error);
    }
}

checkAPI();
