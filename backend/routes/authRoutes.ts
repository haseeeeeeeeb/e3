import { Router } from "express";
import {
  authRequired,
  login,
  me,
  signup,
  updateProfile,
} from "../controllers/authController";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", authRequired, me);
router.put("/profile", authRequired, updateProfile);

export default router;