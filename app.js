const loginView = document.querySelector("#loginView");
const chatView = document.querySelector("#chatView");
const loginForm = document.querySelector("#loginForm");
const messageForm = document.querySelector("#messageForm");
const nameInput = document.querySelector("#nameInput");
const roomInput = document.querySelector("#roomInput");
const messageInput = document.querySelector("#messageInput");
const messagesList = document.querySelector("#messages");
const statusPill = document.querySelector("#statusPill");
const roomLabel = document.querySelector("#roomLabel");
const logoutButton = document.querySelector("#logoutButton");
const notice = document.querySelector("#notice");

const PROFILE_KEY = "aile-mesaj-profile";
const clientId = crypto.randomUUID();
let profile = loadProfile();
let lastSeenId = "";
let pollingTimer;

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

if (profile) {
  showChat();
} else {
  const remembered = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
  if (remembered?.name) nameInput.value = remembered.name;
  if (remembered?.room) roomInput.value = remembered.room;
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = clean(nameInput.value);
  const room = clean(roomInput.value).toLowerCase();
  if (!name || !room) return;
  profile = { name, room };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  showChat();
});

logoutButton.addEventListener("click", () => {
  localStorage.removeItem(PROFILE_KEY);
  profile = null;
  lastSeenId = "";
  clearInterval(pollingTimer);
  messagesList.replaceChildren();
  chatView.classList.add("is-hidden");
  loginView.classList.remove("is-hidden");
});

messageForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = clean(messageInput.value);
  if (!text || !profile) return;
  messageInput.value = "";
  await postMessage(text);
});

function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
  } catch {
    return null;
  }
}

function clean(value) {
  return value.trim().replace(/\s+/g, " ");
}

function showChat() {
  loginView.classList.add("is-hidden");
  chatView.classList.remove("is-hidden");
  roomLabel.textContent = profile.room;
  messageInput.focus();
  fetchMessages();
  clearInterval(pollingTimer);
  pollingTimer = setInterval(fetchMessages, 2200);
}

async function fetchMessages() {
  if (!profile) return;
  try {
    setStatus("Bağlanıyor");
    const response = await fetch(`/api/messages?room=${encodeURIComponent(profile.room)}&after=${encodeURIComponent(lastSeenId)}`);
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Mesajlar alınamadı.");
    hideNotice();
    renderMessages(payload.messages || []);
    setStatus("Online", "is-online");
  } catch (error) {
    setStatus("Hata", "is-error");
    showNotice(error.message);
  }
}

async function postMessage(text) {
  try {
    const response = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room: profile.room, name: profile.name, text, clientId }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Mesaj gönderilemedi.");
    hideNotice();
    renderMessages([payload.message], false);
    setStatus("Online", "is-online");
  } catch (error) {
    messageInput.value = text;
    setStatus("Hata", "is-error");
    showNotice(error.message);
  }
}

function renderMessages(messages, updateCursor = true) {
  let changed = false;
  for (const message of messages) {
    if (!message?.id || document.querySelector(`[data-id="${CSS.escape(message.id)}"]`)) continue;
    const item = document.createElement("li");
    item.className = `message${message.clientId === clientId || message.name === profile.name ? " is-mine" : ""}`;
    item.dataset.id = message.id;

    const meta = document.createElement("div");
    meta.className = "message-meta";
    meta.textContent = `${message.name} · ${formatTime(message.createdAt)}`;

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = message.text;

    item.append(meta, bubble);
    messagesList.append(item);
    if (updateCursor) lastSeenId = message.id;
    changed = true;
  }
  if (changed) messagesList.scrollTop = messagesList.scrollHeight;
}

function formatTime(value) {
  return new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function setStatus(text, state = "") {
  statusPill.className = `status-pill ${state}`.trim();
  statusPill.textContent = text;
}

function showNotice(text) {
  notice.textContent = text;
  notice.classList.remove("is-hidden");
}

function hideNotice() {
  notice.classList.add("is-hidden");
}
