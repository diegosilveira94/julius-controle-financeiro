import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import UserView from "../views/userView.js";
import User from "../models/userModel.js";

const router = express.Router();

router.post("/auth/login", UserView.login);
router.post("/users", UserView.create);
router.get("/users", authMiddleware, UserView.getAll);
router.get("/users/:id", authMiddleware, UserView.getById);
router.put("/users/:id", authMiddleware, UserView.update);
router.delete("/users/:id", authMiddleware, UserView.delete);

router.get("/users/:id/children",UserView.getChildren);
router.get("/users/:id/parent",UserView.getParent);
router.post("/users/children",UserView.addChild);
router.delete("/users/children/:childId",UserView.removeChild)

export default router;
