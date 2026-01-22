# 可指定 IP 与端口的聊天框

这是一个轻量级的 TCP 聊天示例，可让你通过指定 IP 与端口连接 TCP 服务端进行聊天。

## 使用方式

1. 启动 TCP 服务端：
   ```bash
   npm start
   ```
2. 新开一个终端，启动 TCP 客户端并指定 IP 与端口：
   ```bash
   npm run client -- --host 127.0.0.1 --port 9000 --name Alice
   ```
3. 另一个终端可再次启动客户端进行多人聊天。

## 文件说明

- `server.js`：TCP 聊天服务端。
- `client.js`：TCP 聊天客户端。
