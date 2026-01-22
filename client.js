const net = require("net");
const readline = require("readline");

const args = process.argv.slice(2);
const options = {
  host: "127.0.0.1",
  port: 9000,
  name: "匿名",
};

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === "--host" && args[i + 1]) {
    options.host = args[i + 1];
    i += 1;
  } else if (arg === "--port" && args[i + 1]) {
    options.port = Number(args[i + 1]);
    i += 1;
  } else if (arg === "--name" && args[i + 1]) {
    options.name = args[i + 1];
    i += 1;
  }
}

const socket = net.createConnection({ host: options.host, port: options.port }, () => {
  console.log(`已连接到 ${options.host}:${options.port}，输入内容开始聊天。`);
});

socket.setEncoding("utf8");

socket.on("data", (data) => {
  process.stdout.write(`\n${data.trim()}\n> `);
});

socket.on("close", () => {
  console.log("连接已断开。");
  process.exit(0);
});

socket.on("error", (error) => {
  console.error(`连接错误：${error.message}`);
  process.exit(1);
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "> ",
});

rl.prompt();

rl.on("line", (line) => {
  const message = line.trim();
  if (!message) {
    rl.prompt();
    return;
  }
  socket.write(`${options.name}: ${message}\n`);
  rl.prompt();
});

rl.on("SIGINT", () => {
  rl.close();
  socket.end();
});
