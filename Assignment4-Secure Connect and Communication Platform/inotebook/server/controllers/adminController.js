const userSchema = require("../models/user");
const appEvents = require("../events/appEvents");

const getUsers = async (req, res) => {
  res.status(200).json(await userSchema.find().select("-password").sort({ createdAt: 1 }));
};

const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.id)
      return res.status(400).json({ message: "You cannot delete your own account" });
    const user = await userSchema.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User deleted" });
  } catch (err) {
    res.status(404).json({ message: "User not found" });
  }
};

const getActivity = (req, res) => res.status(200).json(appEvents.getActivity());

module.exports = { getUsers, deleteUser, getActivity };
