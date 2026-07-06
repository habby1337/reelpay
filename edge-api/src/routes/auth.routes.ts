import { Router } from "express";
import { getUserProfile, loginUser, registerUser } from "../controllers/auth.controller";
import { authenticateJWT } from "../middleware/authMiddleware";

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', authenticateJWT, getUserProfile);

export default router;