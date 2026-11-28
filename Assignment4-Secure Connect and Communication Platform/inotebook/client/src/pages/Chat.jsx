import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { getToken } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const ROOMS = [
  { id: 'general', blurb: 'Everyone, everything' },
  { id: 'random', blurb: 'Off-topic' },
  { id: 'tech', blurb: 'Code and tools' },
];

export default function Chat() {
  const { user } = useAuth();
  const [room, setRoom] = useState('general');
  const [messages, setMessages] = useState([]);
  const [people, setPeople] = useState([]);
  const [typers, setTypers] = useState([]);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('connecting');
  const socketRef = useRef(null);
  const roomRef = useRef(room);
  const endRef = useRef(null);
  const typingTimer = useRef(null);

  roomRef.current = room;

  // One socket for the lifetime of the page, authenticated with the JWT
  useEffect(() => {
    const socket = io({ auth: { token: getToken() } });
    socketRef.current = socket;

    socket.on('connect', () => { setStatus('online'); socket.emit('joinRoom', roomRef.current); });
    socket.on('connect_error', (e) => setStatus(e.message));
    socket.on('disconnect', () => setStatus('reconnecting'));
    socket.on('history', (d) => d.room === roomRef.current && setMessages(d.messages));
    socket.on('message', (m) => m.room === roomRef.current && setMessages((prev) => [...prev, m]));
    socket.on('presence', (d) => d.room === roomRef.current && setPeople(d.users));
    socket.on('typing', ({ username, isTyping }) =>
      setTypers((t) => (isTyping ? [...new Set([...t, username])] : t.filter((u) => u !== username)))
    );
    return () => socket.disconnect();
  }, []);

  // Switch rooms
  useEffect(() => {
    setMessages([]); setTypers([]);
    socketRef.current?.connected && socketRef.current.emit('joinRoom', room);
  }, [room]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  function onType(e) {
    setText(e.target.value);
    socketRef.current.emit('typing', { room, isTyping: true });
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socketRef.current.emit('typing', { room, isTyping: false }), 1200);
  }

  function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    socketRef.current.emit('chatMessage', { room, text });
    socketRef.current.emit('typing', { room, isTyping: false });
    setText('');
  }

  return (
    <div className="chat">
      <aside className="sticker sky rooms">
        <div className="chrome"><i /><i /><i /></div>
        <h2 className="hand">Rooms</h2>
        {ROOMS.map((r) => (
          <button key={r.id} className={r.id === room ? 'room active' : 'room'} onClick={() => setRoom(r.id)}>
            <strong>#{r.id}</strong>
            <span>{r.blurb}</span>
          </button>
        ))}
        <h2 className="hand">Here now ({people.length})</h2>
        <ul className="people">
          {people.map((p) => <li key={p}><i className="live" />{p}{p === user.username && ' (you)'}</li>)}
        </ul>
      </aside>

      <section className="sticker white thread">
        <header>
          <h1 className="hand">#{room}</h1>
          <span className={`pill ${status === 'online' ? 'good' : 'bad'}`}>
            {status === 'online' ? 'Connected' : status === 'connecting' ? 'Connecting…' : status}
          </span>
        </header>

        <div className="log" aria-live="polite">
          {messages.length === 0 && <p className="muted center">No messages here yet. Say hello.</p>}
          {messages.map((m) => (
            <div key={m._id} className={m.username === user.username ? 'bubble mine' : 'bubble'}>
              <div className="who">{m.username === user.username ? 'You' : m.username}
                <time> {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>
              </div>
              <p>{m.text}</p>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="typing">{typers.length > 0 && `${typers.join(', ')} ${typers.length > 1 ? 'are' : 'is'} typing…`}</div>
        <form className="send" onSubmit={send}>
          <input value={text} onChange={onType} placeholder={`Message #${room}`} maxLength={1000} aria-label="Message" />
          <button className="btn primary" disabled={status !== 'online'}>Send</button>
        </form>
      </section>
    </div>
  );
}
