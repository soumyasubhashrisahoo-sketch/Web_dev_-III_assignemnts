// Copies the lecture's sample notes (models/data.js) into a user's account.
// Usage: npm run seed -- you@example.com
require("dotenv").config();
const mongoose = require("mongoose");
const userSchema = require("./models/user");
const noteSchema = require("./models/note");
const { notes } = require("./models/data");

(async () => {
  const email = (process.argv[2] || "").toLowerCase();
  if (!email) return console.log("Usage: npm run seed -- you@example.com") || process.exit(1);

  await mongoose.connect(process.env.MONGO_URI);
  const user = await userSchema.findOne({ email });
  if (!user) {
    console.log(`No user with email ${email}. Sign up first.`);
    return process.exit(1);
  }
  await noteSchema.insertMany(
    notes.map((n) => ({
      title: n.title, description: n.description, content: n.note,
      link: n.link, author: n.author, createdOn: n.createdOn, owner: user._id,
    }))
  );
  console.log(`Added ${notes.length} sample notes for ${user.username}`);
  process.exit(0);
})();
