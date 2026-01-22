const net = require("net");

const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT || 9000);
const clients = new Set();

const server = net.createServer((socket) => {
  socket.setEncoding("utf8");
  clients.add(socket);
  socket.write("已连接到 TCP 聊天服务器。\n");

  socket.on("data", (data) => {
    const message = data.toString().trim();
    if (!message) {
      return;
    }

    for (const client of clients) {
      if (client.destroyed) {
        continue;
      }
      client.write(`${message}\n`);
    }
  });

  socket.on("close", () => {
    clients.delete(socket);
  });

  socket.on("error", () => {
    clients.delete(socket);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`TCP chat server running at ${HOST}:${PORT}`);
});
