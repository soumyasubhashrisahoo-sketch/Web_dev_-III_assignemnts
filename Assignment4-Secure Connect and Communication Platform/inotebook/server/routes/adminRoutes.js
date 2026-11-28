const express = require("express");
const { getUsers, deleteUser, getActivity } = require("../controllers/adminController");
const { isAuthorized, authorize } = require("../middlewares/isAuthorized");

const router = express.Router();
router.use(isAuthorized, authorize("admin")); // RBAC: admins only

router.get("/users", getUsers);
router.delete("/users/:id", deleteUser);
router.get("/activity", getActivity);

module.exports = router;
