# Secure Connect and Communication Platform

Node.js + Express backend (JWT, bcrypt, dotenv, Socket.IO, EventEmitter, MongoDB) with a React (Vite) frontend.

## Folder layout
```
secure-connect/
├── server/                    Node.js backend (same structure as the lecture project)
│   ├── index.js               Entry point (Express + Socket.IO)
│   ├── config/db.js           MongoDB connection
│   ├── controllers/           userController, notesController, adminController
│   ├── middlewares/           isAuthorized (JWT), isLoggedIn, authorize (RBAC), logger
│   ├── models/                user, note, message, data (lecture sample notes)
│   ├── routes/                userRoutes, noteRoutes, adminRoutes
│   ├── events/appEvents.js    EventEmitter listeners
│   ├── socket/chat.js         Real-time chat (rooms, typing, presence)
│   └── seed.js                npm run seed -- you@example.com
├── client/                    React planner-style UI (Vite)
└── inotebook-client-src/      Files to drop into the lecture's iNotebook UI
```

## Run it
You need Node 18+ and MongoDB running locally (or a MongoDB Atlas URI in `.env`).

**Terminal 1: backend**
```
cd server
npm install
npm start          # http://localhost:3000
```
Edit `server/.env` first: set `JWT_SECRET` and `MONGO_URI`.

**Terminal 2: frontend**
```
cd client
npm install
npm run dev        # http://localhost:5173
```

## Make an admin
Set `ADMIN_EMAIL` in `server/.env`, then sign up with that exact email. That account gets the `admin` role and sees the Admin page.

## API
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/signup | public |
| POST | /api/auth/login | public (returns JWT + sets cookie) |
| POST | /api/auth/logout | public |
| GET | /api/auth/me | token |
| GET/POST | /api/notes | token |
| PUT/DELETE | /api/notes/:id | token, owner only |
| GET | /api/admin/users | admin |
| DELETE | /api/admin/users/:id | admin |
| GET | /api/admin/activity | admin |

## Test in Postman (matches the screenshots)
1. `POST /api/auth/signup` → 201 `User registered`
2. `POST /api/auth/login` → copy the token
3. `GET /api/notes` with no token → 403 `No token provided`
4. Add header `Authorization: Bearer <token>` (or the `token` cookie) → 200
5. `POST /api/notes` → 201 with `_id, title, content, owner, createdAt, updatedAt`

## Socket.IO events
Client → server: `joinRoom`, `chatMessage`, `typing`
Server → client: `history`, `message`, `presence`, `typing`
