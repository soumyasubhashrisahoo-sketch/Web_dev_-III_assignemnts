const noteSchema = require("../models/note");
const appEvents = require("../events/appEvents");

// Users only ever touch their own notes
const mine = (req) => ({ owner: req.user.id });

// Accept every name the clients use: content / note / notes, link / referenceLink, author / authorName
const pickFields = (b) => {
  const f = {};
  if (b.title !== undefined) f.title = b.title;
  const content = b.content ?? b.note ?? b.notes;
  if (content !== undefined) f.content = content;
  const link = b.link ?? b.referenceLink;
  if (link !== undefined) f.link = link;
  const author = b.author ?? b.authorName;
  if (author !== undefined) f.author = author;
  ["description", "category", "createdOn"].forEach((k) => {
    if (b[k] !== undefined) f[k] = b[k];
  });
  return f;
};

const getNotes = async (req, res) => {
  try {
    res.status(200).json(await noteSchema.find(mine(req)).sort({ createdAt: 1 }));
  } catch (err) {
    console.log(err, "Could not load notes");
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const getNoteById = async (req, res) => {
  try {
    const note = await noteSchema.findOne({ _id: req.params.id, ...mine(req) });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.status(200).json(note);
  } catch (err) {
    if (err.name === "CastError") return res.status(404).json({ message: "Note not found" });
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const createNote = async (req, res) => {
  try {
    const fields = pickFields(req.body);
    if (!fields.title || !String(fields.title).trim())
      return res.status(400).json({ message: "Title is required" });
    const note = await noteSchema.create({ ...fields, owner: req.user.id });
    appEvents.emit("note:created", note);
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const updateNote = async (req, res) => {
  try {
    const note = await noteSchema.findOneAndUpdate({ _id: req.params.id, ...mine(req) }, pickFields(req.body), {
      new: true,
      runValidators: true,
    });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.status(200).json(note);
  } catch (err) {
    if (err.name === "CastError") return res.status(404).json({ message: "Note not found" });
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const deleteNote = async (req, res) => {
  try {
    const note = await noteSchema.findOneAndDelete({ _id: req.params.id, ...mine(req) });
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.status(200).json({ message: "Note deleted" });
  } catch (err) {
    if (err.name === "CastError") return res.status(404).json({ message: "Note not found" });
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { getNotes, getNoteById, createNote, updateNote, deleteNote };
