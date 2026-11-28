const express = require("express");
const { signup, login, logout, getUser } = require("../controllers/userController");
const { isLoggedIn } = require("../middlewares/isAuthorized");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/getuser", isLoggedIn, getUser);

module.exports = router;
