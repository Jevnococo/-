import os
import queue
import socket
import threading
import tkinter as tk
from tkinter import messagebox, scrolledtext

DELIMITER = b"<|EOT|>"

DEFAULT_HOST = os.getenv("CHAT_HOST", "127.0.0.1")
DEFAULT_PORT = int(os.getenv("CHAT_PORT", "5000"))


class ChatClientApp:
    def __init__(self, root):
        self.root = root
        self.root.title("RAG Chat Client")

        self.chat_display = scrolledtext.ScrolledText(
            root, wrap=tk.WORD, state=tk.DISABLED, height=20, width=80
        )
        self.chat_display.grid(row=0, column=0, columnspan=3, padx=10, pady=10)

        self.input_var = tk.StringVar()
        self.input_entry = tk.Entry(root, textvariable=self.input_var, width=70)
        self.input_entry.grid(row=1, column=0, padx=10, pady=(0, 10), sticky="we")
        self.input_entry.bind("<Return>", self.on_send)

        self.send_button = tk.Button(root, text="发送", command=self.on_send)
        self.send_button.grid(row=1, column=1, padx=(0, 10), pady=(0, 10))

        self.status_label = tk.Label(root, text="未连接", anchor="w")
        self.status_label.grid(row=2, column=0, columnspan=2, padx=10, pady=(0, 10), sticky="w")

        self.host_var = tk.StringVar(value=DEFAULT_HOST)
        self.port_var = tk.IntVar(value=DEFAULT_PORT)
        self.connect_button = tk.Button(root, text="连接", command=self.connect)
        self.connect_button.grid(row=1, column=2, padx=(0, 10), pady=(0, 10))

        self.socket = None
        self.receiver_thread = None
        self.stop_event = threading.Event()
        self.receive_queue = queue.Queue()

        self.root.protocol("WM_DELETE_WINDOW", self.on_close)
        self.root.after(100, self.process_queue)

    def connect(self):
        if self.socket:
            messagebox.showinfo("提示", "已经连接")
            return

        host = self.host_var.get().strip() or DEFAULT_HOST
        port = self.port_var.get() or DEFAULT_PORT

        try:
            self.socket = socket.create_connection((host, port), timeout=10)
        except OSError as exc:
            self.socket = None
            messagebox.showerror("连接失败", f"无法连接 {host}:{port}\n{exc}")
            self.status_label.config(text="连接失败")
            return

        self.status_label.config(text=f"已连接: {host}:{port}")
        self.append_message("系统", f"已连接到 {host}:{port}")
        self.stop_event.clear()
        self.receiver_thread = threading.Thread(target=self.receive_loop, daemon=True)
        self.receiver_thread.start()

    def on_send(self, event=None):
        text = self.input_var.get().strip()
        if not text:
            return
        if not self.socket:
            messagebox.showwarning("未连接", "请先连接服务器")
            return

        self.append_message("你", text)
        self.input_var.set("")

        try:
            self.socket.sendall(text.encode("utf-8"))
        except OSError as exc:
            self.append_message("系统", f"发送失败: {exc}")
            self.close_socket()

    def receive_loop(self):
        buffer = b""
        tail_size = len(DELIMITER) - 1

        while not self.stop_event.is_set():
            try:
                data = self.socket.recv(4096)
            except OSError:
                break

            if not data:
                break

            buffer += data
            while True:
                if DELIMITER in buffer:
                    chunk, buffer = buffer.split(DELIMITER, 1)
                    if chunk:
                        self.receive_queue.put(chunk.decode("utf-8", errors="ignore"))
                    self.receive_queue.put("\n")
                else:
                    break

            if DELIMITER not in buffer and len(buffer) > tail_size:
                emit_bytes = buffer[:-tail_size]
                buffer = buffer[-tail_size:]
                self.receive_queue.put(emit_bytes.decode("utf-8", errors="ignore"))

        if buffer:
            self.receive_queue.put(buffer.decode("utf-8", errors="ignore"))
        self.receive_queue.put("\n[连接已关闭]\n")
        self.close_socket()

    def process_queue(self):
        while not self.receive_queue.empty():
            chunk = self.receive_queue.get()
            self.append_message("助手", chunk, append=True)
        self.root.after(100, self.process_queue)

    def append_message(self, sender, message, append=False):
        self.chat_display.configure(state=tk.NORMAL)
        if append:
            self.chat_display.insert(tk.END, message)
        else:
            self.chat_display.insert(tk.END, f"{sender}: {message}\n")
        self.chat_display.configure(state=tk.DISABLED)
        self.chat_display.see(tk.END)

    def close_socket(self):
        if self.socket:
            try:
                self.socket.shutdown(socket.SHUT_RDWR)
            except OSError:
                pass
            try:
                self.socket.close()
            except OSError:
                pass
        self.socket = None
        self.status_label.config(text="未连接")

    def on_close(self):
        self.stop_event.set()
        self.close_socket()
        self.root.destroy()


if __name__ == "__main__":
    root = tk.Tk()
    app = ChatClientApp(root)
    root.mainloop()
