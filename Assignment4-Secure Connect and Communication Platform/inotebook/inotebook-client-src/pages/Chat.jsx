import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { Send } from "lucide-react";

const SOCKET_URL = "http://localhost:3000";

const ROOMS = [
  { id: "general", blurb: "Everyone, everything" },
  { id: "random", blurb: "Off-topic" },
  { id: "tech", blurb: "Code and tools" },
];

// Real-time chat with Socket.IO. The login cookie authenticates the socket.
function Chat({ user }) {
  const [room, setRoom] = useState("general");
  const [messages, setMessages] = useState([]);
  const [people, setPeople] = useState([]);
  const [typers, setTypers] = useState([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("connecting");
  const socketRef = useRef(null);
  const roomRef = useRef(room);
  const endRef = useRef(null);
  const typingTimer = useRef(null);
  const myName = user.username || user.name;

  roomRef.current = room;

  useEffect(() => {
    const socket = io(SOCKET_URL, { withCredentials: true });
    socketRef.current = socket;

    socket.on("connect", () => {
      setStatus("online");
      socket.emit("joinRoom", roomRef.current);
    });
    socket.on("connect_error", (e) => setStatus(e.message));
    socket.on("disconnect", () => setStatus("reconnecting"));
    socket.on("history", (d) => d.room === roomRef.current && setMessages(d.messages));
    socket.on("message", (m) => m.room === roomRef.current && setMessages((prev) => [...prev, m]));
    socket.on("presence", (d) => d.room === roomRef.current && setPeople(d.users));
    socket.on("typing", ({ username, isTyping }) =>
      setTypers((t) => (isTyping ? [...new Set([...t, username])] : t.filter((u) => u !== username)))
    );
    return () => socket.disconnect();
  }, []);

  // Switch rooms
  useEffect(() => {
    setMessages([]);
    setTypers([]);
    if (socketRef.current?.connected) socketRef.current.emit("joinRoom", room);
  }, [room]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleType(e) {
    setText(e.target.value);
    socketRef.current.emit("typing", { room, isTyping: true });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socketRef.current.emit("typing", { room, isTyping: false }), 1200);
  }

  function handleSend(e) {
    e.preventDefault();
    if (!text.trim()) return;
    socketRef.current.emit("chatMessage", { room, text });
    socketRef.current.emit("typing", { room, isTyping: false });
    setText("");
  }

  const online = status === "online";

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold">Chat rooms</h1>

      <div className="grid gap-4 lg:grid-cols-[220px_1fr]" style={{ height: "calc(100vh - 12rem)", minHeight: 460 }}>
        {/* Rooms + who is online */}
        <aside className="overflow-y-auto rounded-2xl border border-line bg-card p-4">
          <h2 className="mb-2 text-sm font-semibold text-muted">Rooms</h2>
          <div className="space-y-1">
            {ROOMS.map((r) => (
              <button
                key={r.id}
                onClick={() => setRoom(r.id)}
                className={`block w-full rounded-xl px-3 py-2 text-left transition ${
                  room === r.id ? "bg-accent/10 text-accent" : "text-ink hover:bg-page"
                }`}
              >
                <span className="block text-sm font-medium">#{r.id}</span>
                <span className="block text-xs text-muted">{r.blurb}</span>
              </button>
            ))}
          </div>

          <h2 className="mb-2 mt-5 text-sm font-semibold text-muted">Here now ({people.length})</h2>
          <ul className="space-y-1.5 text-sm">
            {people.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                {p}
                {p === myName && <span className="text-muted">(you)</span>}
              </li>
            ))}
          </ul>
        </aside>

        {/* Conversation */}
        <section className="flex min-h-0 flex-col rounded-2xl border border-line bg-card">
          <header className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 className="font-display text-lg font-semibold">#{room}</h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                online ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-500"
              }`}
            >
              {online ? "Connected" : status === "connecting" ? "Connecting..." : status}
            </span>
          </header>

          <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-4" aria-live="polite">
            {messages.length === 0 && (
              <p className="m-auto text-sm text-muted">No messages here yet. Say hello.</p>
            )}
            {messages.map((m) => {
              const mine = m.username === myName;
              return (
                <div
                  key={m._id}
                  className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${
                    mine ? "self-end bg-accent text-on-accent" : "self-start bg-page"
                  }`}
                >
                  <p className="mb-0.5 text-xs font-semibold opacity-80">
                    {mine ? "You" : m.username}{" "}
                    <span className="font-normal">
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </p>
                  <p className="break-words">{m.text}</p>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>

          <p className="h-5 px-5 text-xs text-muted">
            {typers.length > 0 && `${typers.join(", ")} ${typers.length > 1 ? "are" : "is"} typing...`}
          </p>
          <form onSubmit={handleSend} className="flex gap-3 border-t border-line p-4">
            <input
              value={text}
              onChange={handleType}
              maxLength={1000}
              className="input"
              placeholder={`Message #${room}`}
              aria-label="Message"
            />
            <button type="submit" disabled={!online} className="btn-primary">
              <Send size={16} /> Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Chat;
