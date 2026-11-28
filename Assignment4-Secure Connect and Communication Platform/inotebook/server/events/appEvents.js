// Event-driven features using Node.js EventEmitter.
// Routes and sockets only *emit* events; listeners below react to them.
const EventEmitter = require('events');

class AppEvents extends EventEmitter {}
const appEvents = new AppEvents();

// In-memory activity feed (latest 50) shown on the admin page
const activity = [];
function record(type, detail) {
  activity.unshift({ type, detail, at: new Date().toISOString() });
  if (activity.length > 50) activity.pop();
}

appEvents.on('user:registered', (u) => {
  console.log(`[event] user registered: ${u.username}`);
  record('user:registered', `${u.username} created an account`);
});
appEvents.on('user:login', (u) => {
  console.log(`[event] user login: ${u.username}`);
  record('user:login', `${u.username} signed in`);
});
appEvents.on('note:created', (n) => {
  console.log(`[event] note created: "${n.title}"`);
  record('note:created', `Note "${n.title}" was created`);
});
appEvents.on('chat:joined', ({ username, room }) => {
  console.log(`[event] ${username} joined room ${room}`);
  record('chat:joined', `${username} joined #${room}`);
});

appEvents.getActivity = () => activity;

module.exports = appEvents;
