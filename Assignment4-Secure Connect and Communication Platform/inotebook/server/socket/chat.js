const jwt = require('jsonwebtoken');
const Message = require('../models/message');
const appEvents = require('../events/appEvents');
const { parseCookies } = require('../middlewares/isAuthorized');

const ROOMS = ['general', 'random', 'tech'];

module.exports = function initChat(io) {
  // Authenticate every socket connection with the same JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || parseCookies(socket.handshake.headers.cookie).token;
    if (!token) return next(new Error('No token provided'));
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch {
      next(new Error('Invalid or expired token'));
    }
  });

  const usersIn = (room) => {
    const ids = io.sockets.adapter.rooms.get(room) || [];
    return [...new Set([...ids].map((id) => io.sockets.sockets.get(id)?.user.username))];
  };
  const broadcastPresence = (room) => io.to(room).emit('presence', { room, users: usersIn(room) });

  io.on('connection', (socket) => {
    const { username } = socket.user;
    console.log(`User connected: ${socket.id} (${username})`);

    socket.on('joinRoom', async (room) => {
      if (!ROOMS.includes(room)) return;
      ROOMS.forEach((r) => {
        if (socket.rooms.has(r)) {
          socket.leave(r);
          broadcastPresence(r);
        }
      });
      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);
      appEvents.emit('chat:joined', { username, room });

      const history = await Message.find({ room }).sort({ createdAt: -1 }).limit(50);
      socket.emit('history', { room, messages: history.reverse() });
      broadcastPresence(room);
    });

    socket.on('chatMessage', async ({ room, text }) => {
      if (!socket.rooms.has(room) || !text?.trim()) return;
      const msg = await Message.create({ room, username, text: text.trim().slice(0, 1000) });
      console.log(`[${room}] ${username}: ${msg.text}`);
      io.to(room).emit('message', msg);
    });

    socket.on('typing', ({ room, isTyping }) => {
      socket.to(room).emit('typing', { username, isTyping });
    });

    socket.on('disconnecting', () => {
      console.log(`User disconnected: ${socket.id}`);
      // presence is recalculated after the socket has left its rooms
      setImmediate(() => ROOMS.forEach(broadcastPresence));
    });
  });
};
