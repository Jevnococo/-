# RAG Chat Client

A simple Tkinter chat client that connects to the socket-based RAG server defined in your Python snippet.

## Usage

1. Start the server.
2. Run the client:

```bash
python chat_client.py
```

The client reads host/port from environment variables:

- `CHAT_HOST` (default: `127.0.0.1`)
- `CHAT_PORT` (default: `5000`)

Click **连接** to connect, type a message, and click **发送** (or press Enter) to chat.
