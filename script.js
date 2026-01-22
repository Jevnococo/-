const ipInput = document.getElementById("ip");
const portInput = document.getElementById("port");
const pathInput = document.getElementById("path");
const connectButton = document.getElementById("connect");
const disconnectButton = document.getElementById("disconnect");
const statusLabel = document.getElementById("status");
const messages = document.getElementById("messages");
const messageInput = document.getElementById("message");
const sendButton = document.getElementById("send");

let socket = null;

function addMessage(text, type = "incoming") {
  const message = document.createElement("div");
  message.className = `message ${type}`;
  message.textContent = text;
  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;
}

function setStatus(text, tone = "info") {
  statusLabel.textContent = text;
  statusLabel.dataset.tone = tone;
}

function getSocketUrl() {
  const ip = ipInput.value.trim();
  const port = portInput.value.trim();
  const path = pathInput.value.trim() || "/";
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `ws://${ip}:${port}${normalizedPath}`;
}

function updateControls(isConnected) {
  connectButton.disabled = isConnected;
  disconnectButton.disabled = !isConnected;
  sendButton.disabled = !isConnected;
  messageInput.disabled = !isConnected;
}

connectButton.addEventListener("click", () => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    return;
  }

  const url = getSocketUrl();
  setStatus(`正在连接 ${url} ...`);
  addMessage(`尝试连接 ${url}`, "system");

  try {
    socket = new WebSocket(url);
  } catch (error) {
    addMessage(`连接失败：${error.message}`, "system");
    setStatus("连接失败", "error");
    return;
  }

  socket.addEventListener("open", () => {
    setStatus("已连接", "success");
    addMessage("连接成功，可以开始聊天。", "system");
    updateControls(true);
  });

  socket.addEventListener("message", (event) => {
    addMessage(event.data, "incoming");
  });

  socket.addEventListener("close", () => {
    setStatus("连接已断开", "warning");
    addMessage("连接已断开。", "system");
    updateControls(false);
  });

  socket.addEventListener("error", () => {
    setStatus("连接出错", "error");
    addMessage("发生错误，请检查地址与服务端状态。", "system");
  });
});

disconnectButton.addEventListener("click", () => {
  if (socket) {
    socket.close();
  }
});

sendButton.addEventListener("click", () => {
  const text = messageInput.value.trim();
  if (!text || !socket || socket.readyState !== WebSocket.OPEN) {
    return;
  }
  socket.send(text);
  addMessage(text, "outgoing");
  messageInput.value = "";
  messageInput.focus();
});

messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendButton.click();
  }
});

updateControls(false);
