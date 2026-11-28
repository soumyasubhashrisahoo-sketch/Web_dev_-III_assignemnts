const express = require("express");
const { getNotes, getNoteById, createNote, updateNote, deleteNote } = require("../controllers/notesController");
const { isAuthorized } = require("../middlewares/isAuthorized");

const router = express.Router();

// Mounted at /api. Every route needs a valid JWT.
router.get("/notes", isAuthorized, getNotes);
router.get("/notes/getnotes", isAuthorized, getNotes); // used by the All Notes page
router.get("/notes/:id", isAuthorized, getNoteById);
router.post("/notes", isAuthorized, createNote);
router.put("/notes/:id", isAuthorized, updateNote);
router.delete("/notes/:id", isAuthorized, deleteNote);

// Lecture-style URLs used by the iNotebook UI
router.put("/update-note/:id", isAuthorized, updateNote);
router.delete("/delete-note/:id", isAuthorized, deleteNote);

module.exports = router;
