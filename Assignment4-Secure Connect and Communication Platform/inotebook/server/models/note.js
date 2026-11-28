const mongoose = require("mongoose");

// Lecture fields: title, description, note, link, author, createdOn
// Stored as: title, description, content, link, author, createdOn (+ category, owner)
const noteSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    content: { type: String, default: "" },
    link: { type: String, default: "" },
    author: { type: String, default: "" },
    category: { type: String, default: "General" },
    createdOn: { type: String, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  },
  {
    timestamps: true,
    // Send the same data under the names every client uses:
    // assignment = content, lecture = note, iNotebook UI = notes / referenceLink / authorName
    toJSON: {
      transform: (doc, ret) => {
        ret.note = ret.content;
        ret.notes = ret.content;
        ret.referenceLink = ret.link;
        ret.authorName = ret.author;
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model("note", noteSchema);
