# Using the iNotebook (Tailwind) frontend with the Secure Connect backend

1. Backend: `cd server && npm install && npm start` (runs on http://localhost:3000).
   Set `MONGO_URI` and `JWT_SECRET` in `server/.env` first.
2. Frontend: in your iNotebook project run `npm install socket.io-client`.
3. Copy these files into your `src/`:
   - App.jsx
   - components/Sidebar.jsx
   - pages/Chat.jsx
4. Apply the 5 one-line fixes listed in the chat reply to NoteModal.jsx, NoteCard.jsx, Dashboard.jsx and AllNotes.jsx.
5. `npm run dev` and open http://localhost:5173 (must match CLIENT_ORIGIN in server/.env).
